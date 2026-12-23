#!/usr/bin/env python3
"""Records the reading of one printed book and puts it online, locked. See README.md.

    python3 listen.py make <folder with read.json> [--voice Mom] [--say "Saoirse=Seer-sha"]
    python3 listen.py publish <folder>      puts the locked file where the code on page 1 looks for it
    python3 listen.py remove <folder>       takes it off (the family asked, or it has to be made again)

read.json is written by tools/print/make-story-book.mjs and make-art-book.mjs: the words that print are the words that are read.
"""
import base64, difflib, hashlib, json, os, re, secrets, struct, subprocess, sys, tempfile
from concurrent.futures import ProcessPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__))
CFG = json.load(open(f'{HERE}/config.json'))
BRANCH = os.environ.get('HH_LISTEN_BRANCH', CFG['branch'])
MODELS = os.environ.get('HH_VOICE_MODELS', os.path.expanduser('~/voice-models'))
REPO = 'jerryjianli-minibuddy/hero-house-books'
SR = 24000


def die(msg):
    print('STOP: ' + msg); sys.exit(2)


# ---------------------------------------------------------------- what to say
def spoken(text):
    """A page's printed words as sentences for the voice: a list of paragraphs."""
    out = []
    for p in re.split(r'\n\s*\n', text):
        p = re.sub(r"(?<=[\w'’”\"])[ ]*\n\s*(?=[A-Z“\"])", '. ', p.strip())  # a title over a line of its own
        p = re.sub(r'\s*\n\s*', ' ', p).replace(' · ', ', ')
        if not re.search(r'[^\W_]', p): continue
        p = p.replace('’', "'").replace('‘', "'")
        p = re.sub(r'[“”"*_]', '', p)
        # a word shouted in capitals would be spelled out letter by letter
        p = re.sub(r"\b[A-Z][A-Z']{2,}\b", lambda m: m[0].capitalize(), p)
        if p[-1] not in '.!?…,;:': p += '.'
        out.append(p)
    return out


def chunks(paras, most=200):
    """Pieces the voice reads in one go, never cut inside a sentence. A very short line ("Oh,") goes with its neighbor: alone, the voice stumbles on it."""
    cur = ''
    for s in (s for p in paras for s in re.findall(r'[^.!?…]+[.!?…]*\s*', p + ' ')):
        if cur and len(cur) + len(s) > most: yield cur.strip(); cur = ''
        cur += s
    if cur.strip(): yield cur.strip()


def swap(text, say):
    for a, b in say.items(): text = re.sub(rf"\b{re.escape(a)}\b", b, text, flags=re.I)
    return text


# "Shh" is a sound, and the listener writes it down differently every time
NUM = 'zero one two three four five six seven eight nine ten eleven twelve'.split()
norm = lambda t: [NUM[int(w)] if w.isdigit() and int(w) < 13 else w for w in re.sub(r"[^\w' ]", ' ', t.lower().replace('-', ' ')).replace("'", '').split() if not re.fullmatch('s+h+|hush', w)]


# ---------------------------------------------------------------- the voice and the listener that checks it
def engine():
    import numpy as np, sherpa_onnx as so
    p = f'{MODELS}/sherpa-onnx-pocket-tts-2026-01-26'; a = f'{MODELS}/sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8'
    tts = so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(num_threads=2, pocket=so.OfflineTtsPocketModelConfig(
        lm_flow=f'{p}/lm_flow.onnx', lm_main=f'{p}/lm_main.onnx', encoder=f'{p}/encoder.onnx', decoder=f'{p}/decoder.onnx',
        text_conditioner=f'{p}/text_conditioner.onnx', vocab_json=f'{p}/vocab.json', token_scores_json=f'{p}/token_scores.json'))))
    asr = so.OfflineRecognizer.from_transducer(f'{a}/encoder.int8.onnx', f'{a}/decoder.int8.onnx', f'{a}/joiner.int8.onnx', f'{a}/tokens.txt',
                                               num_threads=2, model_type='nemo_transducer')
    return np, so, tts, asr


_E = None


def record(job):
    """One piece: read it, listen to it, and read it again (up to 4 times) while a word is missing or wrong."""
    global _E
    if _E is None: _E = engine()
    import soundfile as sf
    np, so, tts, asr = _E
    text, voice = job; ref, rsr = sf.read(f'{HERE}/voices/{voice.lower()}.flac', dtype='float32')
    want, best = norm(text), None
    for _ in range(4):
        g = so.GenerationConfig(); g.reference_audio = ref; g.reference_sample_rate = rsr; g.num_steps = 4
        r = tts.generate(text, g); x = np.array(r.samples, dtype=np.float32)
        if not len(x): continue
        s = asr.create_stream(); s.accept_waveform(r.sample_rate, x); asr.decode_stream(s)
        heard = norm(s.result.text)
        ops = [(want[a:b], heard[c:d]) for t, a, b, c, d in difflib.SequenceMatcher(None, want, heard, autojunk=False).get_opcodes() if t != 'equal']
        # "peek a boo" for "peekaboo" and "color" for "colour" are the listener's spelling, not a misreading
        ops = [o for o in ops if difflib.SequenceMatcher(None, ''.join(o[0]), ''.join(o[1])).ratio() < .75]
        bad = sum(max(len(a), len(b)) for a, b in ops)
        if best is None or bad < best[0]: best = (bad, x, ops)
        if not bad: break
    if best is None: return None, [(want, [])]
    x = best[1]; loud = np.where(np.abs(x) > .01)[0]
    if len(loud): x = x[max(0, loud[0] - SR // 20):loud[-1] + SR // 8]
    return x, best[2]


def paper(np):
    """The sound of a page turning, so a child knows when to turn: soft noise that swells twice."""
    r = np.random.default_rng(5); n = int(SR * .55); t = np.arange(n) / SR
    x = r.standard_normal(n); x = np.convolve(x, np.ones(5) / 5, 'same') - np.convolve(x, np.ones(40) / 40, 'same')
    env = np.exp(-((t - .13) / .07) ** 2) + .7 * np.exp(-((t - .36) / .06) ** 2)
    return (x * env * .11).astype(np.float32)


def voice_for(book):
    """The voice picked for this book in tools/voices/README.md, so the printed book and its sample have the same reader."""
    for who, books in re.findall(r'^- (Mom|Dad|Grandma|Grandpa) \([^)]*\): (.+)$', open(f'{HERE}/../voices/README.md').read(), re.M):
        if book in re.split(r',\s*', books.strip()): return who
    return 'Mom'


def names(key):
    """Where the file sits. It comes from the key by a one-way sum, so the list of files says nothing about any book or key."""
    raw = base64.urlsafe_b64decode(key + '==')
    return raw, base64.urlsafe_b64encode(hashlib.sha256(b'hh-listen' + raw).digest()[:12]).decode()


def cmd_make(d, args):
    r = json.load(open(f'{d}/read.json')); say = dict(r.get('say') or {}); voice = voice_for(r['book'])
    it = iter(args)
    for a in it:
        if a == '--voice': voice = next(it)
        elif a == '--say': k, v = next(it).split('=', 1); say[k] = v
        else: die('not understood: ' + a)
    if r['lang'] != 'en': die('there is no Spanish voice yet, so this book must not print with a code that plays nothing')
    # page 1 is alone; then 2 and 3 lie open together, 4 and 5, and so on
    last = max((p['page'] for p in r['pages'] if p['text']), default=0)
    if not last: die('no words to read in read.json')
    first = min(p['page'] for p in r['pages'] if p['text']); opens = {}
    for p in r['pages']:
        if first // 2 <= p['page'] // 2 <= last // 2: opens.setdefault(p['page'] // 2, []).extend(chunks(spoken(p['text'])))
    # many empty openings in a row are room for more art, not pictures: skip them
    ks = list(opens)
    for i, k in enumerate(ks):
        a = b = i
        while a >= 0 and not opens.get(ks[a]): a -= 1
        while b < len(ks) and not opens.get(ks[b]): b += 1
        if b - a > 3: opens[k] = None
    opens = {k: v for k, v in opens.items() if v is not None}
    jobs = [(swap(c, say), voice) for o in opens.values() for c in o]
    with ProcessPoolExecutor(max(1, (os.cpu_count() or 2) // 2)) as ex: done = iter(list(ex.map(record, jobs)))
    import numpy as np
    quiet = lambda s: np.zeros(int(SR * s), np.float32)
    turn, out, marks, at, checks = paper(np), [], [], 0, []

    def add(x):
        nonlocal at
        out.append(x); at += len(x)
    for k, (o, cs) in enumerate(opens.items()):
        if k: add(quiet(1.1)); add(turn); add(quiet(1.2))  # time to turn, and to look
        marks.append([o * 2, round(at / SR, 2)])
        if not cs: add(quiet(2.6))  # a picture with no words
        for c in cs:
            x, ops = next(done)
            if x is None: die(f'the voice said nothing for "{c}"')
            for a, b in ops: checks.append(f'pages {o * 2}-{o * 2 + 1}: book "{" ".join(a)}", heard "{" ".join(b)}"')
            add(x); add(quiet(.55))
    add(quiet(1.5)); pcm = np.concatenate(out)
    wav = subprocess.run(['ffmpeg', '-hide_banner', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', 'ebur128', '-f', 'null', '-'], input=pcm.tobytes(), capture_output=True).stderr.decode()
    gain = -19 - float(re.findall(r'I:\s+(-?[\d.]+) LUFS', wav)[-1])  # as loud as the recorded samples
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', f'volume={gain}dB,alimiter=limit=0.89:level=0',
                    '-b:a', '64k', f'{d}/reading.mp3'], input=pcm.tobytes(), check=True)
    lock(d, r, marks)
    json.dump({'voice': voice, 'seconds': round(len(pcm) / SR), 'check': checks, 'published': False}, open(f'{d}/reading.json', 'w'), indent=1)
    print(f'READING made: {len(pcm) / SR / 60:.1f} minutes, {voice}, {len(marks)} pairs of pages')
    for c in checks: print(' CHECK ' + c)
    print('Listen to reading.mp3, the names above all. A name said wrong: make it again with --say "Name=how it sounds". Then: listen.py publish ' + d)


def lock(d, r, marks):
    """HHL1 + iv + AES-GCM(length of the header, header, mp3)."""
    from cryptography.hazmat.primitives.ciphers.aead import AESGCM
    key, name = names(r['key']); iv = secrets.token_bytes(12)
    head = json.dumps({'title': r['title'], 'marks': marks}, ensure_ascii=False).encode()
    open(f'{d}/{name}.bin', 'wb').write(b'HHL1' + iv + AESGCM(key).encrypt(iv, struct.pack('>I', len(head)) + head + open(f'{d}/reading.mp3', 'rb').read(), b'HHL1'))


# ---------------------------------------------------------------- online
def api(method, path, body=None):
    with tempfile.NamedTemporaryFile('w', suffix='.json') as f:
        json.dump(body or {}, f); f.flush()
        r = subprocess.run(['gh', 'api', '-X', method, f'repos/{REPO}/contents/{path}' + (f'?ref={BRANCH}' if method == 'GET' else '')] + (['--input', f.name] if body else []), capture_output=True, text=True)
    return json.loads(r.stdout) if r.returncode == 0 and r.stdout else None, r.stderr.strip()


def cmd_publish(d, args):
    r = json.load(open(f'{d}/read.json')); name = names(r['key'])[1]; f = f'{d}/{name}.bin'
    if not os.path.exists(f): die('make the reading first')
    old, _ = api('GET', name + '.bin')
    body = {'message': 'A reading', 'branch': BRANCH, 'content': base64.b64encode(open(f, 'rb').read()).decode()}
    if old: body['sha'] = old['sha']
    ok, err = api('PUT', name + '.bin', body)
    if not ok: die(f'could not put it on the "{BRANCH}" branch: {err[-300:]}')
    j = json.load(open(f'{d}/reading.json')); j['published'] = True; json.dump(j, open(f'{d}/reading.json', 'w'), indent=1)
    print(f'ONLINE. The code on page 1 plays it: {r["url"]}')


def cmd_remove(d, args):
    r = json.load(open(f'{d}/read.json')); name = names(r['key'])[1]; old, _ = api('GET', name + '.bin')
    if not old: print('nothing online for this book'); return
    ok, err = api('DELETE', name + '.bin', {'message': 'Take a reading off', 'branch': BRANCH, 'sha': old['sha']})
    print('taken off' if ok else 'STOP: ' + err[-300:])


if __name__ == '__main__':
    if len(sys.argv) < 3 or 'cmd_' + sys.argv[1] not in globals(): print(__doc__); sys.exit(1)
    globals()['cmd_' + sys.argv[1]](sys.argv[2].rstrip('/'), sys.argv[3:])

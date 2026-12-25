"""Cuts recorded readings of a sample book into one mp3 per open pair of pages. See README.md.

    python3 make.py <book id> <folder with 1.wav, 2.wav ...> <speech model folder>
"""
import difflib, json, os, re, subprocess, sys
import numpy as np, sherpa_onnx, soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__))
book, raw, model = sys.argv[1:4]
plan = json.load(open(f"{HERE}/{book}/pages.json"))
out = f"{HERE}/../../assets/voices/{book}"
norm = lambda w: re.sub(r"[^a-z']", "", w.lower()).strip("'")
words = lambda t: [w for w in map(norm, re.sub(r"<[^>]+>", " ", t).replace("-", " ").split()) if w]
rec = sherpa_onnx.OfflineRecognizer.from_transducer(f"{model}/encoder.int8.onnx", f"{model}/decoder.int8.onnx", f"{model}/joiner.int8.onnx",
                                                    f"{model}/tokens.txt", num_threads=4, model_type="nemo_transducer")

ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "- - twenty thirty forty fifty sixty seventy eighty ninety".split()

def spell(w):
    """1:15 -> one fifteen: the listener writes numbers as digits, the book spells them out"""
    r = []
    for g in re.findall(r"\d+", w):
        for n in ([int(g[:-2]), int(g[-2:])] if len(g) in (3, 4) else [int(g)] if len(g) < 3 else []):
            r += [ONES[n]] if n < 20 else [TENS[n // 10]] + ([ONES[n % 10]] if n % 10 else [])
    return r

def heard(x, sr):
    """what the recording says: [word, when it starts]"""
    s = rec.create_stream(); s.accept_waveform(sr, x); rec.decode_stream(s); W = []
    for t, at in zip(s.result.tokens, s.result.timestamps):
        if t[0] in " \u2581" or not W: W.append([t.strip(" \u2581"), at])
        else: W[-1][0] += t
    return [[n, b] for a, b in W for n in ([norm(a)] if norm(a) else spell(a))]

def level(x, sr):
    h = int(sr * .02); return h, np.sqrt((x[:len(x) // h * h].reshape(-1, h) ** 2).mean(1))

def quiets(q):
    """stretches of quiet: (length, start), longest first"""
    r, k = [], 0
    while k < len(q):
        z = k
        while z < len(q) and q[z]: z += 1
        if z > k: r.append((z - k, k))
        k = max(z, k + 1)
    return sorted(r, reverse=True)

os.makedirs(out, exist_ok=True); first = 0
for take, last in enumerate(plan["takes"], 1):
    ids = [i for i in range(first, last) if plan["pages"][i]]; first = last
    x, sr = sf.read(f"{raw}/{take}.wav", dtype="float32"); W = heard(x, sr)
    ref = [(w, i) for i in ids for w in words(plan["pages"][i])]; m = [None] * len(ref)
    for tag, a0, a1, b0, b1 in difflib.SequenceMatcher(None, [r[0] for r in ref], [w[0] for w in W], autojunk=False).get_opcodes():
        if tag != "equal": print(f"CHECK {book} {take}: book {[r[0] for r in ref[a0:a1]]} heard {[w[0] for w in W[b0:b1]]}")
        for k in range(min(a1 - a0, b1 - b0)): m[a0 + k] = W[b0 + k]
    h, e = level(x, sr); cuts = [0.]
    gaps = {}  # a noise the listener can't spell (Waaah!) shares its gap with the next page
    for i in ids[1:]:
        p = next(k for k, r in enumerate(ref) if r[1] == i)
        a = next(m[k] for k in range(p - 1, -1, -1) if m[k])[1]; b = next(m[k] for k in range(p, len(ref)) if m[k])[1] + .1
        gaps.setdefault((a, b), []).append(i)
    for (a, b), pp in gaps.items():
        lo = int(a / .02)
        for i, (n, k) in zip(pp, sorted(quiets(e[lo:int(b / .02) + 1] < .008)[:len(pp)], key=lambda g: g[1])):
            cuts.append((lo + k + n / 2) * .02)
            if n * .02 < .4 or len(pp) > 1: print(f"CHECK {book} {take}: {n * .02:.2f} s of quiet before pages {i:02d}" + (", listen to this one" if len(pp) > 1 else ""))
    cuts.append(len(x) / sr)
    r = subprocess.run(["ffmpeg", "-hide_banner", "-i", f"{raw}/{take}.wav", "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
    gain = -19 - float(re.findall(r"I:\s+(-?[\d.]+) LUFS", r)[-1])  # every take equally loud
    for i, a, b in zip(ids, cuts, cuts[1:]):
        y = x[int(a * sr):int(b * sr)]; on = np.where(level(y, sr)[1] > .004)[0]
        y = y[max(0, on[0] * h - int(.12 * sr)):(on[-1] + 1) * h + int(.25 * sr)].copy(); f = int(.03 * sr)
        y[:f] *= np.linspace(0, 1, f); y[-2 * f:] *= np.linspace(1, 0, 2 * f)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "f32le", "-ar", str(sr), "-ac", "1", "-i", "-", "-af", f"volume={gain}dB,alimiter=limit=0.89:level=0",
                        "-b:a", "64k", f"{out}/{i:02d}.mp3"], input=y.astype("<f4").tobytes(), check=True)
    print(f"{book} {take}: {len(ids)} files")

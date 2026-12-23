#!/usr/bin/env python3
"""Custom book orders: one child, new pictures, a private preview link, then print files.

Every order lives in its own folder under ORDERS (the project's private shared folder, never the repository):
  order.json   the book, the answers, the child's look, the status and a log
  photos/      the parent's photos, deleted as soon as the child's look is written down
  pictures/    the pictures drawn for this order (PNG, the names the book expects)
  check/       contact sheet and the print tool's report
  preview/     the encrypted preview file
  print/       the printer's PDFs

Steps (python3 tools/custom/hh.py <step> ...):
  new      <book> Kid=Theo Pal=June ... [--photo a.jpg] [--contact who@example.com] [--note "..."]
  look     <order> "description of the child"      writes the look into the brief and deletes the photos
  enlarge  <order> [names]                         free 4x enlarger for pictures too small to print (copies in pictures/big/)
  check    <order>                                 every picture there, right shape, big enough; contact sheet; test print
  preview  <order> [--publish]                     encrypted preview, private link, message to send
  change   <order> "what the parent asked"         logs a change request
  approve  <order>                                 logs the parent's yes
  print    <order>                                 the printer's PDFs (needs approve)
  finish   <order>                                 deletes photos, pictures and the preview once the PDFs exist
  status   [order]                                 where every order stands and its next step
"""
import base64, datetime as dt, glob, json, os, re, secrets, shutil, subprocess, sys, tempfile, time

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, '..', '..'))
ORDERS = os.environ.get('HH_ORDERS', '/mnt/project-files/orders')
PROJECT = os.environ.get('HH_PROJECT', '/mnt/project-files')
SITE = 'https://jerryjianli-minibuddy.github.io/hero-house-books/'
PREVIEW_BRANCH = os.environ.get('HH_PREVIEW_BRANCH', 'previews')
GITHUB_REPO = 'jerryjianli-minibuddy/hero-house-books'
BOOKS = json.load(open(os.path.join(HERE, 'books.json')))
# print needs 150 ppi at 8.75 in (with bleed): 1313 px a page; 200 ppi is the goal
MIN_SQ, GOOD_SQ = 1313, 1750
MIN_COVER = 1450  # the front board is about 9.6 in with its wrap


def now():
    return dt.datetime.now(dt.timezone.utc).strftime('%Y-%m-%d %H:%M UTC')


def die(msg):
    print('STOP: ' + msg)
    sys.exit(2)


def folder(oid):
    d = os.path.join(ORDERS, oid)
    if not os.path.isfile(os.path.join(d, 'order.json')):
        die(f'no order {oid} in {ORDERS}')
    return d


def load(oid):
    return json.load(open(os.path.join(folder(oid), 'order.json')))


def save(o, msg=None):
    if msg:
        o.setdefault('log', []).append([now(), msg])
        o['updated'] = now()
    p = os.path.join(ORDERS, o['id'], 'order.json')
    json.dump(o, open(p + '.tmp', 'w'), indent=1, ensure_ascii=False)
    os.replace(p + '.tmp', p)


def book_info(book):
    r = subprocess.run(['node', os.path.join(HERE, 'pictures.mjs'), book], capture_output=True, text=True)
    if r.returncode:
        die(r.stderr.strip() or f'unknown book {book}')
    return json.loads(r.stdout)


def new_id():
    a = 'ACDEFGHJKMNPQRTUVWXY34679'  # no look-alikes
    while True:
        oid = 'HH-' + ''.join(secrets.choice(a) for _ in range(5))
        if not os.path.exists(os.path.join(ORDERS, oid)):
            return oid


# ---------------------------------------------------------------- new
def cmd_new(args):
    if not args:
        die('usage: new <book> Kid=Theo ... [--photo file] [--contact address] [--note text] [--test]')
    book, answers, photos, contact, note, test = args[0], {}, [], '', '', False
    it = iter(args[1:])
    for a in it:
        if a == '--photo': photos.append(next(it))
        elif a == '--contact': contact = next(it)
        elif a == '--note': note = next(it)
        elif a == '--test': test = True
        elif '=' in a:
            k, v = a.split('=', 1); answers[k] = v
        else: die(f'not understood: {a}')
    info = book_info(book)
    if book not in BOOKS:
        die(f'{book} has no prompt file in tools/custom/books.json yet, so it can\'t be drawn for one child')
    need = [f for f in info['fields'] if not f.get('sibling') or not f.get('min')]
    missing = [f['label'] for f in need if not str(answers.get(f['k'], '')).strip() and f['k'] != 'Skin']
    if missing:
        die('missing answers: ' + '; '.join(missing))
    for f in info['fields']:
        v = answers.get(f['k'])
        if v and f.get('opts') and v not in f['opts']:
            die(f'"{v}" is not a choice for "{f["label"]}": {", ".join(f["opts"])}')
    # the skin choice only picks a color layer for ready-made pictures; drawn pictures don't use it
    if any(f['k'] == 'Skin' for f in info['fields']):
        answers.setdefault('Skin', 'Light')
    oid = new_id()
    d = os.path.join(ORDERS, oid)
    for s in ('photos', 'pictures', 'check', 'preview', 'print'):
        os.makedirs(os.path.join(d, s), exist_ok=True)
    os.chmod(d, 0o700)
    kept = []
    for i, p in enumerate(photos):
        ext = os.path.splitext(p)[1].lower() or '.jpg'
        dst = os.path.join(d, 'photos', f'photo{i + 1}{ext}')
        shutil.copyfile(p, dst); kept.append(os.path.basename(dst))
    o = {'id': oid, 'test': test, 'book': book, 'lang': 'en', 'answers': answers, 'contact': contact, 'note': note,
         'photos': kept, 'look': '', 'status': 'new', 'created': now(), 'started': time.time(),
         'pictures': [p['name'] for p in info['pictures']], 'variable': info['variable'], 'tags': {}, 'previews': [], 'log': []}
    save(o, 'order made' + (' (test)' if test else ''))
    write_brief(o, info)
    print(f'ORDER {oid}  {info["name"]} for {answers.get("Kid", "?")}')
    print(f'folder: {d}')
    print('next: look at the photos, then: hh.py look ' + oid + ' "<how the child looks>"' if kept else
          'next: no photos. Write the child\'s look from the parent\'s words: hh.py look ' + oid + ' "<how the child looks>"')


def write_brief(o, info=None):
    info = info or book_info(o['book'])
    b = BOOKS[o['book']]
    d = os.path.join(ORDERS, o['id'])
    pics = info['pictures']
    lines = [f'# Draw {info["name"]} for {o["answers"].get("Kid", "?")} ({o["id"]})', '',
             f'Made {o["created"]}. Draw these pictures for one child. Everything else about the book stays as it is.', '',
             '## The child', '',
             (o['look'] or '(not written yet: run hh.py look first)'), '',
             '## How', '',
             f'1. Prompts: `{os.path.join(PROJECT, b["prompts"])}`. Use them as written, in their drawing order, with one change: '
             f'wherever they describe {b["hero"]}, describe this child instead, keeping {b["keep"]}.',
             '2. Same tool for the whole book (Higgsfield or one Google account). Character sheet first, then the worst moment, then the cover, then the rest, each made with the sheet attached.',
             '3. The face is the point of this book: the child must look like the description on every page, face open, same hair, skin, eyes and glasses (if any). '
             'Draw this child\'s own skin color (the prompts say light skin only because the ready-made books add other skins later; custom books have no layers). ' + b.get('hair', ''),
             '4. No letters or words in any picture. Keep faces and anything important out of the middle 6% of wide pictures.',
             '5. Save the untouched originals as PNG in `' + os.path.join(d, 'pictures') + '/` with the names below. Square at least 1400 px, wide 2:1 at least 2800 x 1400 (bigger is better: 2600 a side prints best).',
             '6. Time each picture and put the minutes and tries in `pictures/times.json`, like {"sheet":[3,1],"p16":[4,2]}.',
             '7. Then: `python3 tools/custom/hh.py check ' + o['id'] + '`', '',
             f'## Pictures ({len(pics) + 1} with the sheet)', '', '| File | Shape | Note |', '|---|---|---|',
             '| sheet.png | 2:1 | character sheet, not printed |']
    for p in pics:
        note = []
        if p['words']: note.append(f'words print in the {p["words"]} corner: keep it calm')
        if p['tags']: note.append('the ready-made picture has a blank surface for the name: keep one, facing us, nothing in front')
        lines.append(f'| {p["name"]}.png | {"2:1" if p["shape"] == "wide" else "square"} | {"; ".join(note)} |')
    if info['variable']:
        lines += ['', 'Pictures that depend on an answer: draw only the version for this order. `check` names the exact file it needs: '
                  + ', '.join(info['variable'])]
    open(os.path.join(d, 'BRIEF.md'), 'w').write('\n'.join(lines) + '\n')


# ---------------------------------------------------------------- look
def cmd_look(args):
    if len(args) < 2:
        die('usage: look <order> "how the child looks" [--keep-photos]')
    o = load(args[0])
    o['look'] = args[1].strip()
    gone = []
    if '--keep-photos' not in args:
        for p in glob.glob(os.path.join(ORDERS, o['id'], 'photos', '*')):
            os.remove(p); gone.append(os.path.basename(p))
        o['photos'] = []
    o['status'] = 'drawing'
    save(o, 'look written' + (f', photos deleted ({len(gone)})' if gone else ''))
    write_brief(o)
    print(f'look saved. {"Deleted " + str(len(gone)) + " photo(s). " if gone else ""}Brief: {os.path.join(ORDERS, o["id"], "BRIEF.md")}')
    print('next: draw the pictures from the brief, then hh.py check ' + o['id'])


# ---------------------------------------------------------------- check
ENLARGE = os.environ.get('HH_ENLARGE', os.path.join(PROJECT, 'pictures-daily', 'tools', 'enlarge.py'))
MODELS = os.environ.get('HH_MODELS', os.path.expanduser('~/up/model/models'))


def pic(d, n):
    """The file to print for picture n: the enlarged copy when there is one, else the original."""
    big = os.path.join(d, 'pictures', 'big', n + '.png')
    return big if os.path.exists(big) else os.path.join(d, 'pictures', n + '.png')


def cmd_enlarge(args):
    """Free 4x enlarger (Real-ESRGAN on the CPU) for pictures too small to print. Originals stay; copies go to pictures/big/.
    Setup once per machine: pip install ncnn pillow numpy, and the models folder of realesrgan-ncnn-vulkan-20220424-ubuntu.zip
    (github.com/xinntao/Real-ESRGAN/releases/tag/v0.2.5.0) in ~/up/model/models. About 2 to 4 minutes a picture."""
    from PIL import Image
    o = load(args[0]); d = os.path.join(ORDERS, o['id'])
    if not os.path.exists(ENLARGE): die('enlarger not found: ' + ENLARGE)
    if not os.path.isdir(MODELS): die('enlarger models not found in ' + MODELS + ' (see the setup note in this command)')
    os.makedirs(os.path.join(d, 'pictures', 'big'), exist_ok=True)
    only = [a for a in args[1:] if not a.startswith('--')]
    done = []
    for f in sorted(glob.glob(os.path.join(d, 'pictures', '*.png'))):
        n = os.path.splitext(os.path.basename(f))[0]
        if n == 'sheet' or (only and n not in only): continue
        w, h = Image.open(f).size
        wide = w > h * 1.5
        lo = MIN_COVER if n == 'cover' else MIN_SQ
        if (w / (2 if wide else 1)) >= GOOD_SQ and not only: continue
        out = os.path.join(d, 'pictures', 'big', n + '.png')
        if os.path.exists(out) and os.path.getmtime(out) > os.path.getmtime(f) and not only: continue
        t = time.time()
        r = subprocess.run([sys.executable, ENLARGE, f, out, str(4096 if wide else 2048), '--models', MODELS], capture_output=True, text=True)
        if r.returncode:
            if os.path.exists(out): os.remove(out)
            print(f' - {n}: {(r.stdout + r.stderr).strip()[-300:]}  (redraw it bigger instead)'); continue
        done.append(n); print(f' . {n}: {w}x{h} -> {Image.open(out).size[0]} px wide, {time.time() - t:.0f}s')
    save(o, f'enlarged {len(done)} picture(s)')
    print(f'enlarged {len(done)}. Look at a few next to the originals (edges, faces, paper grain), then hh.py check ' + o['id'])


def listen_key(o):
    """The key in the read-aloud code on page 1. Made once and kept in order.json, so a reprint carries the same code."""
    if not (o.get('listen') or {}).get('key'):
        o['listen'] = {'key': b64u(secrets.token_bytes(16))}; save(o)
    return o['listen']['key']


def run_print(o, out, proof=True):
    """Runs tools/print/make-story-book.mjs on the order's pictures. Returns its report."""
    from PIL import Image
    d = os.path.join(ORDERS, o['id'])
    pp = os.path.join(d, 'check' if proof else 'print', 'pictures')
    os.makedirs(pp, exist_ok=True)
    for n in [os.path.splitext(os.path.basename(x))[0] for x in glob.glob(os.path.join(d, 'pictures', '*.png'))]:
        if n == 'sheet': continue
        f = pic(d, n)
        dst = os.path.join(pp, n + '.webp')
        if not os.path.exists(dst) or os.path.getmtime(dst) < os.path.getmtime(f):
            im = Image.open(f).convert('RGB')
            if proof:  # the layout check doesn't need full size
                im.thumbnail((1400, 1400) if im.width <= im.height * 1.2 else (2800, 1400))
            im.save(dst, 'WEBP', quality=94 if not proof else 80, method=4)
    order = {'book': o['book'], 'lang': o.get('lang', 'en'), 'answers': o['answers'], 'img': os.path.relpath(pp, out),
             'custom': True, 'tags': o.get('tags') or {}, 'say': o.get('say') or {}, 'listen': {'key': listen_key(o)}}
    op = os.path.join(out, 'order-print.json')
    json.dump(order, open(op, 'w'), ensure_ascii=False)
    env = dict(os.environ)
    if 'CHROME' not in env:
        for c in ['/opt/pw-browsers/chromium-1243/chrome-linux64/chrome', *glob.glob('/opt/pw-browsers/chromium*/chrome-linux*/chrome')]:
            if os.path.exists(c): env['CHROME'] = c; break
    tool = os.path.join(REPO, 'tools', 'print', 'make-story-book.mjs')
    r = subprocess.run(['node', tool, op, out], capture_output=True, text=True, env=env, cwd=os.path.join(REPO, 'tools', 'print'))
    rp = os.path.join(out, 'report.json')
    if not os.path.exists(rp):
        return {'status': 'needs_you', 'problems': ['the print tool did not run: ' + (r.stderr or r.stdout)[-600:]], 'warnings': []}
    return json.load(open(rp))


def cmd_check(args):
    from PIL import Image, ImageDraw
    o = load(args[0]); d = os.path.join(ORDERS, o['id'])
    probs, notes, sizes = [], [], {}
    if not o.get('look'): probs.append('no look written for the child (hh.py look)')
    info = book_info(o['book'])
    for p in info['pictures']:
        f = pic(d, p['name'])
        if not os.path.exists(f):
            probs.append(f'missing {p["name"]}.png'); continue
        w, h = Image.open(f).size; sizes[p['name']] = [w, h]
        want = 2 if p['shape'] == 'wide' else 1
        if abs(w / h - want) > .04 * want:
            probs.append(f'{p["name"]}.png is {w}x{h}; it must be {"2:1" if want == 2 else "square"} (crop it, keeping faces away from the cut edges)')
        side = w / want
        lo = MIN_COVER if p['name'] == 'cover' else MIN_SQ
        if side < lo: probs.append(f'{p["name"]}.png is too small to print ({w}x{h}); needs {lo * want}x{lo} or more: run hh.py enlarge {o["id"]}')
        elif f.endswith('/big/' + p['name'] + '.png'): notes.append(f'{p["name"]} uses the enlarged copy')
        elif side < GOOD_SQ: notes.append(f'{p["name"]}.png prints at about {round(side / 8.75)} ppi (fine, 200 is better)')
    if not os.path.exists(os.path.join(d, 'pictures', 'sheet.png')): notes.append('no sheet.png kept (keep it for redraws)')
    # contact sheet: every picture small, in book order, so the faces can be compared at a glance
    have = [p for p in info['pictures'] if p['name'] in sizes]
    if os.path.exists(os.path.join(d, 'pictures', 'sheet.png')): have = [{'name': 'sheet', 'shape': 'wide'}] + have
    if have:
        H, pad, cols = 300, 16, 6
        rows, row, x = [], [], 0
        for p in have:
            w = H * (2 if p['shape'] == 'wide' else 1)
            if x + w > cols * H and row: rows.append(row); row, x = [], 0
            row.append(p); x += w + pad
        rows.append(row)
        W = cols * H + (cols + 1) * pad + H
        sheet = Image.new('RGB', (W, len(rows) * (H + 40 + pad) + pad), 'white'); dr = ImageDraw.Draw(sheet)
        y = pad
        for r in rows:
            x = pad
            for p in r:
                im = Image.open(os.path.join(d, 'pictures', p['name'] + '.png')).convert('RGB')
                im.thumbnail((H * 2, H)); sheet.paste(im, (x, y)); dr.text((x, y + H + 6), p['name'], fill='black')
                x += im.width + pad
            y += H + 40 + pad
        cs = os.path.join(d, 'check', 'contact-sheet.jpg'); sheet.save(cs, quality=85)
    rep = run_print(o, os.path.join(d, 'check'), proof=True) if not [p for p in probs if p.startswith('missing') or 'must be' in p] else None
    if rep:
        for p in rep.get('problems', []):
            if 'ppi' in p: continue  # the proof uses small copies on purpose; sizes are checked above
            probs.append('print layout: ' + p)
        notes += ['print layout: ' + w for w in rep.get('warnings', []) if 'ppi' not in w]
    o['check'] = {'at': now(), 'problems': probs, 'notes': notes, 'sizes': sizes}
    times = os.path.join(d, 'pictures', 'times.json')
    if os.path.exists(times): o['times'] = json.load(open(times))
    if not probs and o['status'] in ('new', 'drawing', 'change_requested'): o['status'] = 'checked'
    save(o, 'check: ' + ('passed' if not probs else f'{len(probs)} problem(s)'))
    print('CHECK ' + ('PASSED' if not probs else 'FAILED'))
    for p in probs: print(' - ' + p)
    for n in notes: print(' . ' + n)
    if have: print('contact sheet: ' + os.path.join(d, 'check', 'contact-sheet.jpg'))
    if rep: print('test print: ' + os.path.join(d, 'check'))
    print('next: look at the contact sheet and the test print (same child on every page? any letters, extra fingers, a face in the fold?), then hh.py preview ' + o['id'] if not probs else 'next: fix the pictures above, then check again')
    sys.exit(0 if not probs else 2)


# ---------------------------------------------------------------- preview
def b64u(b):
    return base64.urlsafe_b64encode(b).rstrip(b'=').decode()


def cmd_preview(args):
    from PIL import Image
    import io
    try:
        from cryptography.hazmat.primitives.ciphers.aead import AESGCM
    except ImportError:
        die('pip install cryptography')
    o = load(args[0]); d = os.path.join(ORDERS, o['id'])
    if o['status'] not in ('checked', 'preview_sent') and '--force' not in args:
        die(f'the order is "{o["status"]}": run check first (it must pass)')
    pics = {}
    for f in sorted(glob.glob(os.path.join(d, 'pictures', '*.png'))):
        n = os.path.splitext(os.path.basename(f))[0]
        if n == 'sheet': continue
        im = Image.open(f).convert('RGB')
        im.thumbnail((1800, 900) if im.width > im.height * 1.2 else (900, 900))  # big enough for a phone or a laptop, too small to print
        buf = io.BytesIO(); im.save(buf, 'JPEG', quality=78, optimize=False, progressive=True)
        pics[n] = 'data:image/jpeg;base64,' + base64.b64encode(buf.getvalue()).decode()
    if not pics: die('no pictures')
    cfg = json.load(open(os.path.join(HERE, 'config.json'))) if os.path.exists(os.path.join(HERE, 'config.json')) else {}
    payload = {'v': 1, 'ref': o['id'], 'book': o['book'], 'lang': o.get('lang', 'en'), 'answers': o['answers'], 'tags': o.get('tags') or {},
               'pics': pics, 'made': now(), 'reply': cfg.get('reply_to', ''), 'round': len(o.get('previews', [])) + 1}
    key, pid, iv = secrets.token_bytes(16), secrets.token_bytes(12), secrets.token_bytes(12)
    blob = b'HHP1' + iv + AESGCM(key).encrypt(iv, json.dumps(payload, ensure_ascii=False).encode(), b'HHP1')
    name = b64u(pid)
    out = os.path.join(d, 'preview', name + '.bin'); open(out, 'wb').write(blob)
    link = f'{SITE}p/#{name}.{b64u(key)}'
    for old in o.get('previews', []): old['live'] = old.get('live', False) and False
    o.setdefault('previews', []).append({'file': name + '.bin', 'made': now(), 'live': False, 'bytes': len(blob)})
    published = False
    if '--publish' in args:
        publish([out], [p['file'] for p in o['previews'][:-1]])
        o['previews'][-1]['live'] = True; published = True
    o['link'] = link
    o['status'] = 'preview_sent' if published else o['status']
    save(o, f'preview round {payload["round"]} made ({len(blob) // 1024} KB)' + (', published' if published else ''))
    kid = o['answers'].get('Kid', 'your child')
    title = book_info(o['book'])['name']
    msg = (f'Hi! {kid}\'s book is ready for you to look at: {link}\n\n'
           f'Turn every page. If you love it, tap Approve and we\'ll print it. If anything should change, tap "Ask for a change" '
           f'and tell us what. One round of changes is free.\n\nThe link is private: only people you share it with can open it, and we take it down after printing.')
    open(os.path.join(d, 'preview', 'message.txt'), 'w').write(msg + '\n')
    print(('PUBLISHED' if published else 'MADE (not published: add --publish)') + f' preview {len(blob) // 1024} KB')
    print('link: ' + link)
    print('message to send (also in preview/message.txt):\n' + msg)


def git(*a, cwd=None, check=True):
    r = subprocess.run(['git', *a], cwd=cwd or REPO, capture_output=True, text=True)
    if check and r.returncode:
        die('git ' + ' '.join(a) + ': ' + (r.stderr or r.stdout)[-400:])
    return r.stdout.strip()


def publish(add, remove):
    """Puts preview files on the previews branch (encrypted, so nothing in them can be read without the link's key) and takes old ones off.
    The branch keeps no history: each push replaces it with one commit holding only the live files."""
    wt = tempfile.mkdtemp(prefix='hh-prev-')
    have = git('ls-remote', '--heads', 'origin', PREVIEW_BRANCH, check=False)
    files = {}
    if have:
        for i in range(4):
            r = subprocess.run(['git', 'fetch', '-q', 'origin', PREVIEW_BRANCH], cwd=REPO, capture_output=True, text=True)
            if not r.returncode: break
            time.sleep(2 ** (i + 1))
        tree = git('ls-tree', '--name-only', 'FETCH_HEAD')
        for n in tree.split('\n'):
            if n.endswith('.bin') and n not in remove:
                files[n] = subprocess.run(['git', 'show', f'FETCH_HEAD:{n}'], cwd=REPO, capture_output=True).stdout
    for p in add: files[os.path.basename(p)] = open(p, 'rb').read()
    git('init', '-q', '-b', PREVIEW_BRANCH, cwd=wt)
    for n, b in files.items(): open(os.path.join(wt, n), 'wb').write(b)
    open(os.path.join(wt, 'README.md'), 'w').write('Encrypted book previews. Each file opens only with the key in its private link. Files are removed after printing.\n')
    git('add', '-A', cwd=wt)
    git('-c', 'user.name=Hero House Books', '-c', 'user.email=noreply@anthropic.com', 'commit', '-q', '-m', f'Previews: {len(files)} live', cwd=wt)
    url = git('remote', 'get-url', 'origin')
    for i in range(4):
        r = subprocess.run(['git', 'push', '-q', '--force', url, f'HEAD:refs/heads/{PREVIEW_BRANCH}'], cwd=wt, capture_output=True, text=True)
        if not r.returncode: break
        time.sleep(2 ** (i + 1))
    else:
        die('push failed: ' + r.stderr[-400:])
    shutil.rmtree(wt, ignore_errors=True)
    print(f'previews branch now holds {len(files)} file(s)')


# ---------------------------------------------------------------- change / approve / print / finish
def cmd_change(args):
    o = load(args[0]); o['status'] = 'change_requested'
    o.setdefault('changes', []).append([now(), args[1] if len(args) > 1 else ''])
    save(o, 'change asked: ' + (args[1] if len(args) > 1 else ''))
    n = len(o['changes'])
    print(f'logged change {n}.' + (' This is past the one free round: ask Jian before redrawing.' if n > 1 else ''))
    print('next: redraw only the pages named (same tool, sheet attached), or edit answers in order.json, then check and preview again')


def cmd_approve(args):
    o = load(args[0]); o['status'] = 'approved'; save(o, 'parent approved'); print('approved. next: hh.py print ' + o['id'])


def cmd_print(args):
    o = load(args[0]); d = os.path.join(ORDERS, o['id'])
    if o['status'] not in ('approved', 'printed') and '--force' not in args:
        die(f'the parent has not approved yet (status "{o["status"]}")')
    lc = json.load(open(os.path.join(REPO, 'tools', 'listen', 'config.json')))
    if not lc['base_is_permanent'] and not o.get('test') and '--force' not in args:
        die('the read-aloud code still uses the test address, and a printed code can\'t be changed: set the permanent one in tools/listen/config.json first')
    rep = run_print(o, os.path.join(d, 'print'), proof=False)
    o['print'] = {'at': now(), 'status': rep['status'], 'problems': rep.get('problems', []), 'warnings': rep.get('warnings', []),
                  'files': [p['file'] for p in rep.get('parts', {}).values()]}
    if rep['status'] == 'ready': o['status'] = 'printed'
    save(o, 'print files: ' + rep['status'])
    print('PRINT ' + rep['status'].upper())
    for p in rep.get('problems', []): print(' - ' + p)
    for w in rep.get('warnings', []): print(' . ' + w)
    for f in o['print']['files']: print('file: ' + os.path.join(d, 'print', f))
    if rep['status'] == 'ready': print('next: python3 tools/listen/listen.py make ' + os.path.join(d, 'print') + ', hear the names, publish it, then upload to the printer, then hh.py finish ' + o['id'])
    sys.exit(0 if rep['status'] == 'ready' else 2)


def cmd_finish(args):
    o = load(args[0]); d = os.path.join(ORDERS, o['id'])
    if o['status'] != 'printed' and '--force' not in args:
        die('finish comes after the print files are made')
    rj = os.path.join(d, 'print', 'reading.json')
    if '--force' not in args and not (os.path.exists(rj) and json.load(open(rj)).get('published')):
        die('the code on page 1 plays nothing yet: listen.py make and publish first (tools/listen/README.md)')
    for sub in ('photos', 'pictures', 'check', 'preview'):
        shutil.rmtree(os.path.join(d, sub), ignore_errors=True)
    shutil.rmtree(os.path.join(d, 'print', 'pictures'), ignore_errors=True)
    if os.path.exists(os.path.join(d, 'BRIEF.md')): os.remove(os.path.join(d, 'BRIEF.md'))  # it holds the child's description
    live = [p['file'] for p in o.get('previews', []) if p.get('live')]
    if live and '--no-push' not in args:
        publish([], live)
    for p in o.get('previews', []): p['live'] = False
    o['photos'] = []; o['look'] = '(deleted)' if o.get('look') else ''; o['link'] = ''
    o['status'] = 'done'
    save(o, 'finished: photos, pictures and preview deleted; print PDFs kept for reprints')
    print('done. Kept: order.json and print/ (the PDFs). Delete the folder when a reprint is no longer likely.')


NEXT = {'new': 'write the look (hh.py look)', 'drawing': 'draw the pictures in BRIEF.md, then hh.py check', 'checked': 'look at the contact sheet, then hh.py preview --publish',
        'preview_sent': 'wait for the parent', 'change_requested': 'redraw what they asked, check, preview', 'approved': 'hh.py print',
        'printed': 'listen.py make and publish, upload to the printer, then hh.py finish', 'done': '-'}


def cmd_status(args):
    rows = []
    for f in sorted(glob.glob(os.path.join(ORDERS, 'HH-*', 'order.json'))):
        o = json.load(open(f))
        if args and o['id'] != args[0]: continue
        have = len(glob.glob(os.path.join(os.path.dirname(f), 'pictures', '*.png')))
        rows.append(f'{o["id"]}  {o["book"]:<16} {o["answers"].get("Kid", "?"):<10} {o["status"]:<17} pictures {have}/{len(o["pictures"]) + 1}  next: {NEXT.get(o["status"], "?")}{"  (test)" if o.get("test") else ""}')
    print('\n'.join(rows) or 'no orders')


if __name__ == '__main__':
    if len(sys.argv) < 2 or sys.argv[1] not in [k[4:] for k in globals() if k.startswith('cmd_')]:
        print(__doc__); sys.exit(1)
    os.makedirs(ORDERS, exist_ok=True)
    globals()['cmd_' + sys.argv[1]](sys.argv[2:])

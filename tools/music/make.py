"""Plays the tunes in tunes.py with real sampled instruments and writes assets/music/<tune>.mp3. See README.md.

    python3 make.py [tune ...]        needs: apt install fluidsynth musescore-general-soundfont ffmpeg, pip install numpy soundfile
"""
import json, os, random, re, struct, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
import numpy as np, soundfile as sf
from tunes import T

HERE = os.path.dirname(os.path.abspath(__file__)); OUT = f"{HERE}/../../assets/music"
FONT = "/usr/share/sounds/sf3/MuseScore_General_Full.sf3"; TPQ = 480; OVERLAP = .6
GM = dict(piano=0, epiano=4, harpsichord=6, celesta=8, glock=9, musicbox=10, vibes=11, marimba=12, xylophone=13, accordion=21, harmonica=22,
          nylon=24, steel=25, jazzguitar=26, bass=32, violin=40, cello=42, pizz=45, harp=46, strings=48, trumpet=56, tuba=58, horn=60, oboe=68,
          bassoon=70, clarinet=71, flute=73, recorder=74, whistle=78, banjo=105, steeldrum=114)
LOUD = dict(xylophone=.8, glock=.62, harmonica=.75, accordion=.72, trumpet=.68, violin=.8, steeldrum=.8, whistle=.72, musicbox=1.05, celesta=1.05, piano=.95,
            cello=1, flute=.95, oboe=.8, recorder=.85, horn=.95, bassoon=1.05)
KIND = {"": (0, 4, 7), "m": (0, 3, 7), "7": (0, 4, 7, 10), "maj7": (0, 4, 7, 11), "m7": (0, 3, 7, 10), "6": (0, 4, 7, 9)}
STEP = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)

def melody(text, bar, what):
    """-> [(start in eighths, length, midi note)]"""
    r, t = [], 0
    for k, b in enumerate(text.split("|")):
        n = 0
        for acc, l, o, d in re.findall(r"([\^_]?)([A-Ga-gz])([,']*)(\d*)", b):
            d = int(d or 1)
            if l != "z": r.append((t + n, d, 60 + STEP[l.upper()] + 12 * l.islower() + 12 * (o.count("'") - o.count(",")) + (acc == "^") - (acc == "_")))
            n += d
        assert n == bar, f"{what}: bar {k + 1} has {n} of {bar} eighths: {b}"
        t += n
    return r

def chords(text, bars, bar, what):
    r = text.split(); assert len(r) == bars, f"{what}: {len(r)} chords for {bars} bars"; out = []
    for k, c in enumerate(r):
        p = c.split(",")
        for j, x in enumerate(p):
            m = re.fullmatch(r"([A-G])(.*)", x); out.append((k * bar + j * bar // len(p), bar // len(p), STEP[m[1]], KIND[m[2]]))
    return out

def song(name, S):
    """the whole tune as [start, length, note, loudness 0..1, part], in eighths"""
    bar = S["bar"]; cut = lambda s, z: " | ".join(s.split("|")[:-2]) + " | " + z; cutc = lambda s, z: " ".join(s.split()[:-2]) + " " + z
    A, AZ, B = (S["A"], S["cA"]), (cut(S["A"], S["Z"]), cutc(S["cA"], S["cZ"])), (S["B"], S["cB"])
    form = [(A, "lead"), (AZ, "second"), (B, "lead"), (AZ, "both")]
    if S.get("reps", 1) == 2: form += [(B, "second"), (AZ, "both")]
    ev, at, rnd, prev = [], 0, random.Random(name), None
    for (mel, ch), who in form:
        bars = len(mel.split("|")); M = melody(mel, bar, name); H = chords(ch, bars, bar, name)
        for t, d, n in M:
            strong = t % bar == 0; v = .74 + .1 * strong + rnd.uniform(-.05, .05) + .05 * np.sin(np.pi * (t % (4 * bar)) / (4 * bar))
            for part, o, w in dict(lead=[("lead", 0, 1)], second=[("second", 1, 1)], both=[("lead", 0, 1), ("second", 1, .55)])[who]:
                ev.append([at + t, d * S["hold"], n + 12 * S["oct"][o], v * w, part])
        for t, d, root, kind in H:
            near = [[60 + (root + k) % 12 - (12 if (root + k) % 12 > c else 0) for k in kind] for c in (4, 7, 9)]
            v = min(near, key=lambda x: abs(np.mean(sorted(x)) - (prev or 58))); prev = np.mean(v); v = sorted(v)
            low = 36 + root if root >= 4 else 48 + root
            for e in STYLE[S["style"]](d, v, low, (low + 7 if low + 7 <= 50 else low - 5), bar, t // bar, who): ev.append([at + t + e[0]] + e[1:])
            if S.get("pad"): ev += [[at + t, d * .98, n, .42 if who != "lead" else .3, "pad"] for n in v[:3]]
        at += bars * bar
    return ev, at

# how the band plays one chord: d = its length in eighths, v = chord notes, r = low root, f = low fifth -> [start, length, note, loudness, part]
def arp(d, order, notes, vol, part="chord", ring=2.2): return [[i, ring, notes[order[i % len(order)] % len(notes)] + 12 * (order[i % len(order)] // len(notes)), vol * (1.1 if i == 0 else .9), part] for i in range(d)]
def B(t, l, n, v=.8): return [t, l, n, v, "bass"]
def hit(t, n, v): return [t, .5, n, v, "drums"]
def chop(ts, v, l, vol): return [[t, l, n, vol, "chord"] for t in ts for n in v]
STYLE = {
  "waltz-harp": lambda d, v, r, f, b, k, w: [B(0, d, r, .62)] + arp(d, [0, 1, 2, 3, 2, 1], v[:3], .5),
  "waltz": lambda d, v, r, f, b, k, w: [B(0, 1.6, r if k % 2 == 0 else f)] + chop((2, 4), v[:3], 1, .5),
  "minuet": lambda d, v, r, f, b, k, w: [B(0, 1.7, r, .7), B(2, 1.7, v[0], .5), B(4, 1.7, v[1], .5)] + (chop((0,), v[:3], 1.5, .4) if k % 2 == 0 else []),
  "rock": lambda d, v, r, f, b, k, w: [B(0, 3, r, .62), B(3, 3, f, .5)] + arp(d, [0, 1, 2, 3, 2, 1], v[:3], .5),
  "roll": lambda d, v, r, f, b, k, w: [B(0, d, r, .62)] + arp(d, [0, 2, 1, 2, 3, 2, 1, 2], v[:3], .44),
  "box": lambda d, v, r, f, b, k, w: [B(0, d, r + 12, .45)] + arp(d, [0, 1, 2, 1], [x + 12 for x in v[:3]], .4),
  "pick": lambda d, v, r, f, b, k, w: [B(i, 1.8, r if i % 4 == 0 else f, .62) for i in range(0, d, 4)] + arp(d, [0, 2, 1, 2, 0, 3, 2, 1], v[:3], .52),
  "bossa": lambda d, v, r, f, b, k, w: [B(0, 2.6, r), B(3, 1, f, .6), B(4, 2.6, f), B(7, 1, r, .6)][:4 if d == 8 else 2] + chop([x for x in ((0, 3, 6) if k % 2 == 0 else (2, 5)) if x < d], v, 1.3, .46)
           + [hit(i, 70, .3 + .12 * (i % 2 == 0)) for i in range(d)] + [hit(i, 37, .32) for i in ((0, 3, 6) if k % 2 == 0 else (2, 4)) if i < d],
  "swing": lambda d, v, r, f, b, k, w: [B(i, 1.8, n, .72) for i, n in zip(range(0, d, 2), (r, v[1] - 12, f, r + (2 if k % 2 else -1) + 12 * (r < 40)))] + chop([x for x in ((2, 5) if k % 2 == 0 else (1, 6)) if x < d], v, .8, .42)
           + [hit(i, 51, .34) for i in range(0, d, 2)] + [hit(i, 51, .24) for i in range(3, d, 4)] + [hit(i, 44, .34) for i in range(2, d, 4)],
  "oompah": lambda d, v, r, f, b, k, w: [B(i, 1, r if i % 8 == 0 else f) for i in range(0, d, 4)] + chop(range(2, d, 4), v[:3], .7, .55) + ([hit(i, 76, .3) for i in range(2, d, 4)] if w == "both" else []),
  "tiptoe": lambda d, v, r, f, b, k, w: [B(i, .7, r if i % 8 == 0 else f, .6) for i in range(0, d, 4)] + chop(range(2, d, 4), v[:3], .5, .42) + ([hit(i, 77, .26) for i in range(1, d, 4)] if w != "lead" else []) + [hit(d - 2, 81, .2)] * (k % 4 == 3),
  "island": lambda d, v, r, f, b, k, w: [B(i, l, n, .72) for i, l, n in ((0, 2.5, r), (3, 1, f), (4, 1.6, r), (6, 1.4, f)) if i < d] + chop([x for x in (2, 3, 5, 6) if x < d], [x + 12 for x in v[:3]], .7, .42)
           + [hit(i, 69, .3 if i % 2 else .2) for i in range(d)] + [hit(i, 63, .3) for i in (3, 6) if i < d],
  "jig": lambda d, v, r, f, b, k, w: [B(0, 1.8, r, .7)] + ([B(3, 1.8, f, .6)] if d == 6 else []) + [e for i in range(0, d, 3) for e in chop((i, i + 2), v[:3], .8, .42)] + [hit(i, 54, .3 if i % 3 == 0 else .16) for i in range(d)],
  "march": lambda d, v, r, f, b, k, w: [B(i, 1.2, r if i % 8 == 0 else f) for i in range(0, d, 4)] + chop(range(2, d, 4), v[:3], .7, .5) + [hit(t, 38, x) for t, x in ((0, .3), (2, .3), (3, .18), (4, .3), (6, .3), (6.5, .16), (7, .22)) if t < d] + [hit(i, 36, .4) for i in range(0, d, 4)],
  "banjo": lambda d, v, r, f, b, k, w: [B(i, 1.4, r if i % 8 == 0 else f, .72) for i in range(0, d, 4)] + arp(d, [0, 1, 2, 4, 1, 2, 4, 2], v[:3], .5, ring=1.2) + ([hit(i, 42, .18) for i in range(2, d, 4)] if w != "lead" else []),
  "stride": lambda d, v, r, f, b, k, w: [B(i, 1.2, r if i % 8 == 0 else f, .66) for i in range(0, d, 4)] + chop(range(2, d, 4), v, .8, .46),
  "tick": lambda d, v, r, f, b, k, w: [B(i, .8, r if i % 8 == 0 else f, .62) for i in range(0, d, 4)] + arp(d, [0, 2, 1, 2], v[:3], .42, ring=.7) + [hit(i, 76 if i % 4 == 0 else 77, .24) for i in range(0, d, 2)],
  "gallop": lambda d, v, r, f, b, k, w: [B(i, .9, r if i % 8 < 4 else f, .66) for i in range(0, d, 2)] + [x for i in range(0, d, 4) for x in [[i + 1, .6, n, .38, "chord"] for n in v[:2]] + [[i + 2, .9, n, .48, "chord"] for n in v[:3]] + [[i + 3, .6, n, .34, "chord"] for n in v[:2]]] + [hit(i, 41, .34) for i in range(0, d, 8)] + [hit(i, 54, .16) for i in range(2, d, 4)],
  # clapping along: a bass that skips, strums between the beats, claps on two and four
  "clap": lambda d, v, r, f, b, k, w: [B(i, l, n, .72) for i, l, n in ((0, 1.6, r), (3, .8, r), (4, 1.6, f), (7, .8, f)) if i < d] + chop([x for x in (1, 2, 5, 6) if x < d], v[:3], .8, .48)
           + [hit(i, 39, .34) for i in range(2, d, 4)] + [hit(i, 54, .2 if i % 2 else .13) for i in range(d)] + [hit(i, 36, .34) for i in range(0, d, 4)],
  "tango": lambda d, v, r, f, b, k, w: [B(i, l, n, .72) for i, l, n in ((0, 2.4, r), (3, .8, v[0] - 12), (4, 1.6, f), (6, 1.6, r)) if i < d] + chop([x for x in (2, 6) if x < d], v[:3], .7, .5) + [hit(i, 54, .16) for i in (4,) if i < d],
}
CHORD = {"waltz-harp": "harp", "rock": "harp", "box": "celesta", "minuet": "harpsichord", "pick": "steel", "bossa": "nylon", "swing": "jazzguitar", "tiptoe": "pizz", "island": "nylon", "clap": "steel", "jig": "steel", "banjo": "banjo",
         "stride": "piano", "tick": "pizz", "gallop": "pizz", "tango": "nylon"}
BASS = {"waltz-harp": "harp", "rock": "harp", "box": "harp", "roll": None, "minuet": "cello", "tiptoe": "pizz", "tick": "pizz", "stride": "piano", "gallop": "cello"}

def midi(S, ev, bars_len, times):
    st = S["style"]; chord = S.get("chord") or CHORD[st]; bass = S.get("bass") or BASS.get(st, "bass") or chord
    parts = dict(lead=(0, S["lead"], 64, 92), second=(1, S["second"], 74, 84), chord=(2, chord, 46, 70), bass=(3, bass, 62, 78), pad=(4, "strings", 64, 52), drums=(9, None, 70, 60))
    per8 = TPQ / 3 if S.get("jig") else TPQ / 2; key = S["key"]; rnd = random.Random(1); raw = []
    for c, inst, pan, vol in parts.values():
        if inst: raw.append((0, 0, bytes([0xC0 | c, GM[inst]])))
        w = LOUD.get(inst, 1); raw += [(0, 1, bytes([0xB0 | c, a, x])) for a, x in ((7, int(min(127, vol * w))), (10, pan), (91, 70 if inst in ("strings", "harp", "celesta", "flute") else 46), (93, 0))]
    seen = {}
    for t, l, n, v, part in sorted(ev, key=lambda e: (e[0], e[4])):
        if S.get("swing") and t % 2 == 1: t += .3
        c = parts[part][0]; n = int(n) + (key if part != "drums" else 0); late = rnd.uniform(0, .035) + (.02 * (n % 5) if part == "chord" and st in ("pick", "roll") else 0)
        for rep in range(times):
            a = int((t + late + rep * bars_len) * per8); z = int((t + late + l + rep * bars_len) * per8)
            raw.append((a, 3, bytes([0x90 | c, n, max(1, min(127, int(v * 118)))]))); raw.append((max(z, a + 30), 2, bytes([0x80 | c, n, 0])))
    raw.sort(key=lambda e: (e[0], e[1])); tempo = int(6e7 / S["bpm"]); out, last = b"\0\xff\x51\x03" + struct.pack(">I", tempo)[1:], 0
    for t, _, m in raw:
        d = t - last; last = t; q = [d & 127]
        while d > 127: d >>= 7; q.append(128 | d & 127)
        out += bytes(q[::-1]) + m
    out += b"\x8f\x00\xff\x2f\0"
    return b"MThd" + struct.pack(">IHHH", 6, 0, 1, TPQ) + b"MTrk" + struct.pack(">I", len(out)) + out, bars_len * per8 / TPQ * 60 / S["bpm"]

def loud(path):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-i", path, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", r)[-1])

def make(name):
    S = T[name]; ev, n = song(name, S)
    with tempfile.TemporaryDirectory() as d:
        mix = None
        # the tune, the second instrument and the band are played apart, so the tune always sits the same step above the band
        for k, (parts, level) in enumerate(((("lead",), -20), (("second",), -21), (("chord", "bass", "pad", "drums"), -25.5))):
            # played three times: the middle one is kept, so its end rings into its own beginning
            data, L = midi(S, [e for e in ev if e[4] in parts], n, 3); open(f"{d}/a.mid", "wb").write(data)
            subprocess.run(["fluidsynth", "-ni", "-q", "-r", "44100", "-g", ".5", "-O", "float", "-o", "synth.reverb.room-size=0.62", "-o", "synth.reverb.damp=0.35", "-o", "synth.reverb.width=0.8", "-o", "synth.reverb.level=0.55",
                            "-o", "synth.chorus.active=0", "-F", f"{d}/a.wav", FONT, f"{d}/a.mid"], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            x, sr = sf.read(f"{d}/a.wav"); l, f = round(L * sr), int(.03 * sr); y = x[l:2 * l].copy(); w = np.linspace(0, 1, f)[:, None]
            # the last 0.03 s melt into the 0.03 s that came before this round, then the start follows once more
            y[-f:] = y[-f:] * (1 - w) + x[l - f:l] * w; y = np.concatenate([y, y[:int(OVERLAP * sr)]])
            sf.write(f"{d}/b.wav", y, sr, "FLOAT"); y *= 10 ** ((level - loud(f"{d}/b.wav")) / 20); mix = y if mix is None else mix + y
        sf.write(f"{d}/b.wav", mix, sr, "FLOAT"); gain = -20 - loud(f"{d}/b.wav"); os.makedirs(OUT, exist_ok=True)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", f"{d}/b.wav", "-af", f"volume={gain}dB,alimiter=limit=0.89:level=0", "-ar", "44100", "-b:a", "80k", f"{OUT}/{name}.mp3"], check=True)
    return round(l / sr, 5), np.abs(mix).max() * 10 ** (gain / 20)

if __name__ == "__main__":
    f = f"{HERE}/lengths.json"; long = json.load(open(f)) if os.path.exists(f) else {}; names = sys.argv[1:] or list(T)
    with ThreadPoolExecutor(3) as pool:
        for name, (L, pk) in zip(names, pool.map(make, names)):
            long[name] = L; print(f"{name:18} {L:7.2f} s  peak {pk:.2f}  {os.path.getsize(f'{OUT}/{name}.mp3') // 1024} KB", flush=True)
    json.dump(long, open(f, "w"), indent=0, sort_keys=True)

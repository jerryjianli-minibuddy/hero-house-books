"""The tunes that play behind the sample books. Written for this shop: no borrowed melodies.

Each tune is written in C major or A minor with letters: C D E F G A B is the octave from middle C, c d e the one above,
C, the one below; ^ sharp, _ flat, z rest; the number after a letter is its length in eighth notes. Bars are split by |.
A is eight bars that end open, Z replaces its last two bars so it ends closed, B is the middle part.
Played as A, A with Z, B, A with Z. Chords: one or two (split by a comma) for each bar.
key = semitones up or down, bpm = quarter notes a minute (dotted quarters when jig is set), bar = eighths in a bar,
lead / second = instruments that sing, oct = octaves up or down for each, hold = how much of its length a note sounds."""

T = {}
def tune(name, **k): T[name] = k

# --- sleepy ---
tune("first-star", bar=6, bpm=84, key=5, style="waltz-harp", lead="celesta", second="flute", oct=(0, 0), hold=1, pad=True,
  A="E2 G2 c2 | B4 G2 | A2 c2 A2 | G6 | F2 A2 G2 | E4 C2 | D2 E2 F2 | D6", cA="C Em F C F C Dm G",
  Z="D2 F2 B,2 | C6", cZ="G7 C",
  B="c4 B2 | A4 F2 | G2 A2 G2 | E6 | A4 G2 | F4 D2 | E2 ^F2 A2 | G6", cB="Am F C Am F Dm D7 G")
tune("paper-boat", bar=6, bpm=50, jig=True, key=2, style="rock", lead="flute", second="oboe", oct=(0, 0), hold=1, pad=True,
  A="c3 B2 A | G3 E3 | F2 G A2 c | G6 | c3 B2 A | G3 c3 | d2 c B2 A | G6", cA="Am C F C Am C G G",
  Z="F2 A B2 d | c6", cZ="G7 C",
  B="A3 c3 | B3 G3 | A2 B c2 A | E6 | F3 A3 | G2 A G2 E | D2 E F2 A | G6", cB="F Em F Am F C Dm G")
tune("sleepy-house", bar=8, bpm=74, key=-2, style="roll", chord="epiano", lead="clarinet", second="piano", oct=(0, 1), hold=1,
  A="G4 E2 C2 | D6 E2 | F4 A2 F2 | E8 | G4 E2 C2 | D4 G4 | A2 G2 F2 D2 | G8", cA="C G F C C G Dm G",
  Z="F2 E2 D2 B,2 | C8", cZ="G7 C",
  B="A4 c2 A2 | G6 E2 | F4 A2 F2 | E8 | A4 c2 d2 | c4 A4 | B2 A2 G2 F2 | D8", cB="F C F Am F Am G G")
tune("wave-goodbye", bar=8, bpm=84, key=4, style="box", lead="musicbox", second="glock", oct=(1, 0), hold=1,
  A="c2 G2 A2 G2 | E6 z2 | F2 A2 G2 E2 | D6 z2 | c2 G2 A2 G2 | E4 A4 | G2 F2 E2 D2 | G6 z2", cA="C Am F,C G C Am C,Dm G",
  Z="F2 E2 D2 E2 | C6 z2", cZ="G7 C",
  B="A2 c2 A2 F2 | G6 z2 | A2 c2 B2 A2 | G6 z2 | F2 A2 F2 D2 | E2 G2 c4 | d2 c2 B2 A2 | G6 z2", cB="F C F,G Em Dm C G G")
tune("snow-window", bar=6, bpm=78, key=2, style="waltz-harp", lead="piano", second="cello", oct=(1, -1), hold=1, pad=True,
  A="G6 | E4 B2 | A6 | G4 D2 | E6 | C4 G2 | F4 E2 | D6", cA="Cmaj7 Em7 Fmaj7 G Am7 Am7 Dm7 G",
  Z="F2 E2 D2 | C6", cZ="G7 Cmaj7",
  B="c4 B2 | A4 E2 | F4 A2 | G6 | c4 d2 | e4 c2 | A4 B2 | d6", cB="Am7 Fmaj7 Dm7 Em7 F C F G")

# --- warm ---
tune("old-photographs", bar=8, bpm=72, key=-3, style="roll", chord="piano", lead="cello", second="violin", oct=(-1, 0), hold=1, pad=True,
  A="E3 F G4 | c3 B A4 | F3 G A4 | G8 | E3 F G4 | c3 d e4 | d3 c B2 A2 | G8", cA="C F Dm C C Am G G",
  Z="F3 E D2 B,2 | C8", cZ="Dm,G7 C",
  B="A3 B c4 | B3 A G4 | A3 G F4 | E8 | A3 B c4 | d3 c B4 | c3 B A2 ^F2 | G8", cB="F G,Em Dm Am F G D7 G")
tune("porch-light", bar=8, bpm=94, key=7, style="pick", lead="harmonica", second="violin", oct=(0, 0), hold=.95,
  A="C2 E2 G3 E | A2 G2 E4 | F2 E2 D2 C2 | D8 | C2 E2 G3 A | c2 A2 G4 | A2 G2 E2 C2 | D8", cA="C F,C F G C F,C F,C G",
  Z="F2 E2 D2 D2 | C8", cZ="G7 C",
  B="c4 c2 B2 | A4 F4 | G4 G2 A2 | E8 | c4 c2 d2 | e2 d2 c2 A2 | G2 E2 C2 E2 | D8", cB="Am F C C Am F C G")
tune("kitchen-bossa", bar=8, bpm=122, key=-2, style="bossa", lead="flute", second="vibes", oct=(0, 0), hold=.9, reps=2,
  A="E3 D E2 G2 | B6 z2 | A3 G A2 c2 | G6 z2 | F3 E F2 A2 | c3 B A4 | G3 F E2 D2 | D6 z2", cA="Cmaj7 Em7 Am7 Cmaj7 Dm7 Fmaj7 Cmaj7 G7",
  Z="G3 F D2 B,2 | C6 z2", cZ="G7 Cmaj7",
  B="c3 B c2 e2 | d6 z2 | B3 A B2 d2 | c6 z2 | A3 G A2 c2 | B3 A G4 | F3 E D2 F2 | G6 z2", cB="Fmaj7 Dm7 G7 Cmaj7 Am7 Em7 Dm7 G7")
tune("soft-shoe", bar=8, bpm=116, key=3, style="swing", lead="clarinet", second="vibes", oct=(0, 0), hold=.85, swing=True,
  A="G2 A c2 A G2 | E6 z2 | F2 G A2 c A2 | G6 z2 | G2 A c2 d e2 | d2 c A2 G2 z | A2 d c2 A F2 | D4 G4", cA="C6 Am7 Dm7 C6 C6 Am7 Dm7 G7",
  Z="A2 G E2 D B,2 | C6 z2", cZ="Dm7,G7 C6",
  B="e2 e d2 c A2 | c6 z2 | d2 d c2 A G2 | A6 z2 | e2 e d2 c A2 | G2 A c2 A G2 | ^F2 A c2 B A2 | B4 G4", cB="Am7 F Dm7 F Am7 C6 D7 G7")

# --- funny ---
tune("bouncing-ball", bar=8, bpm=134, key=0, style="oompah", chord="pizz", bass="tuba", lead="xylophone", second="flute", oct=(0, 0), hold=.6,
  A="c2 G2 E2 G2 | c B c d c4 | B2 G2 D2 G2 | B A B c B4 | c2 G2 E2 G2 | A2 c2 f2 e2 | d2 B2 A2 B2 | d4 G4", cA="C C G G C F G G7",
  Z="d2 G2 A2 B2 | c4 z4", cZ="G7 C",
  B="e2 e2 c4 | f2 f2 d4 | e d c B A2 B2 | c2 A2 F4 | A2 c2 e2 c2 | d2 B2 G4 | A2 B2 c2 d2 | B4 G4", cB="C Dm Am F Am G F,D7 G")
tune("tiptoe", bar=8, bpm=104, key=0, style="tiptoe", lead="bassoon", second="clarinet", oct=(0, 0), hold=.6,
  A="A,2 z2 C2 z2 | E z ^D z E4 | F2 z2 D2 z2 | E6 z2 | A,2 z2 C2 z2 | E z ^D z E2 A2 | G2 F2 E2 D2 | E6 z2", cA="Am Am Dm E Am Am Dm E",
  Z="F2 E2 D2 ^G,2 | A,6 z2", cZ="Dm,E7 Am",
  B="c2 z2 A2 z2 | G z ^F z G4 | A2 z2 F2 z2 | E6 z2 | D2 F2 A2 d2 | c2 B2 A4 | B2 ^G2 E2 ^G2 | B6 z2", cB="F C F C Dm Am E7 E7")
tune("island-porch", bar=8, bpm=112, key=5, style="island", lead="marimba", second="steeldrum", oct=(0, 0), hold=.7,
  A="z E G c2 G A2 | G6 z2 | z F A c2 A d2 | c6 z2 | z E G c2 G e2 | d2 c A2 G F2 | z G B d2 c B2 | d6 z2", cA="C C F F C F G G",
  Z="z B A G2 A B2 | c6 z2", cZ="G7 C",
  B="A2 A c2 A F2 | G2 E C4 z | A2 A c2 d e2 | d6 z2 | A2 A c2 A F2 | e2 d c2 G E2 | D2 F A2 c B2 | G6 z2", cB="F C F G F C Dm,G G")
tune("jig-in-boots", bar=6, bpm=104, jig=True, key=2, style="jig", lead="whistle", second="violin", oct=(0, 0), hold=.8, reps=2,
  A="G E G c2 d | e c A G2 E | F A c A F D | E G E D3 | G E G c2 d | e c A G2 E | A c A F E F | G3 d3", cA="C Am,C F,Dm C,G C Am,C F G",
  Z="F A F D B, D | C3 C3", cZ="Dm,G7 C",
  B="c3 c B A | G E C E3 | A3 A G F | D F A G3 | c3 c B A | G c e d2 c | B d B A G F | D3 G3", cB="C,F C F Dm,G C,F C G G")
tune("march-of-socks", bar=8, bpm=118, key=-2, style="march", bass="tuba", chord="horn", lead="bassoon", second="flute", oct=(-1, 1), hold=.65,
  A="C2 C D E2 G2 | A2 F2 G4 | F2 F E D2 F2 | E2 C2 D4 | C2 C D E2 G2 | c2 A2 G4 | A A A G F2 D2 | G4 G4", cA="C F,C Dm C,G C F,C Dm G",
  Z="F F F E D2 B,2 | C4 C4", cZ="Dm,G7 C",
  B="c2 c B A2 F2 | G2 E2 C4 | A2 A G F2 D2 | E2 ^F2 G4 | c2 c B A2 F2 | G2 c2 e4 | d2 B2 A2 B2 | d4 G4", cB="F C Dm Em,G F C G G")
tune("banjo-fence", bar=8, bpm=168, key=7, style="banjo", lead="violin", second="harmonica", oct=(0, 0), hold=.8, reps=2,
  A="E G A c A G E2 | D2 E2 G4 | A c A G E2 C2 | D8 | E G A c A G E2 | G2 A2 c4 | d c A c G2 E2 | D4 G4", cA="C G F,C G C C F,C G",
  Z="G2 E2 D2 E2 | C6 z2", cZ="C,G C",
  B="c2 c A c4 | A2 A G E4 | c2 c d e2 c2 | d8 | c2 c A c4 | A2 A G E4 | D E G A c2 A2 | G8", cB="F Am C G F Am C,F G")
tune("rag-tag", bar=8, bpm=158, key=-4, style="stride", lead="piano", second="clarinet", oct=(0, 0), hold=.75, reps=2,
  A="G A c G2 A c2 | e d c A G4 | A c d A2 c d2 | B A G ^F G4 | G A c G2 A c2 | e2 g2 e4 | d2 e d c2 A2 | B4 d4", cA="C C D7 G C C D7 G",
  Z="d2 B2 A2 B2 | c4 z4", cZ="G7 C",
  B="f2 f e c2 A2 | c2 c B G4 | A2 A G F2 D2 | E G c G E4 | f2 f e c2 A2 | G2 c2 e4 | d2 ^c d A2 c2 | B2 A2 G4", cB="F C Dm C F C D7 G")
tune("kitchen-polka", bar=8, bpm=144, key=0, style="oompah", chord="accordion", bass="bass", lead="clarinet", second="accordion", oct=(0, 0), hold=.65, reps=2,
  A="G ^F G A G2 E2 | c2 c2 c4 | A ^G A B A2 F2 | d2 d2 d4 | B ^A B c B2 G2 | f2 f2 d4 | e2 d2 c2 B2 | A2 B2 G4", cA="C C Dm Dm G7 G7 C G",
  Z="d2 e2 d2 B2 | c2 G2 c4", cZ="G7 C",
  B="e4 c2 e2 | g4 e4 | d4 B2 d2 | f4 d4 | e4 c2 A2 | f2 e2 d2 c2 | B2 G2 A2 B2 | d4 G4", cB="C C G7 G7 Am Dm G G")
tune("bear-in-a-scarf", bar=6, bpm=120, key=-2, style="waltz", chord="pizz", bass="tuba", lead="bassoon", second="oboe", oct=(-1, 0), hold=.8,
  A="C2 E2 G2 | A4 F2 | G2 E2 C2 | D6 | C2 E2 G2 | c4 A2 | G2 ^F2 A2 | G6", cA="C F C G C F D7 G",
  Z="F2 D2 B,2 | C6", cZ="G7 C",
  B="c4 c2 | B4 A2 | G4 E2 | A6 | A4 A2 | G4 F2 | E2 D2 ^C2 | D4 G2", cB="C G C F Dm C A7 G7")
tune("beanstalk", bar=8, bpm=126, key=5, style="tick", lead="oboe", second="glock", oct=(0, 0), hold=.65,
  A="C G E G ^F G E2 | D A ^F A D4 | C G E G c2 B2 | G8 | C G E G ^F G E2 | D A ^F A d4 | c2 B2 A2 ^F2 | G8", cA="C D C G C D D7 G",
  Z="B2 A2 F2 D2 | C4 z4", cZ="G7 C",
  B="e2 z c e4 | d2 z B d4 | c2 z A c2 e2 | d8 | e2 z c e4 | g2 z e g4 | f2 e2 d2 c2 | B4 G4", cB="C G F G C C Dm G")

# --- a team at the end of a good season (Jian, Dec 30, 2026: the coach books' music "can feel happy too") ---
tune("home-run", bar=8, bpm=138, key=0, style="clap", lead="whistle", second="clarinet", oct=(0, 0), hold=.75, reps=2,
  A="G E G c2 c B A | G2 E2 C4 | A A c A G2 E2 | D6 z2 | G E G c2 c B A | G2 c2 e4 | d d c A c2 A2 | B2 d2 G4", cA="C C F G C C D7 G",
  Z="d d B G A2 B2 | c2 G2 c4", cZ="G7 C",
  B="a2 z a g2 e2 | c2 e2 g4 | f2 z f e2 d2 | e6 z2 | a2 z a g2 e2 | c2 d2 e4 | d2 e2 ^f2 d2 | g2 d2 B4", cB="F C G C F C D7 G")
tune("high-fives", bar=8, bpm=126, key=5, style="clap", chord="nylon", lead="marimba", second="flute", oct=(0, 0), hold=.7, reps=2,
  A="c2 z c B A G2 | A2 z A G F E2 | F2 A2 c2 A2 | G6 z2 | c2 z c B A G2 | A2 c2 d4 | e2 d c A2 ^F2 | d4 G4", cA="C F F C C F D7 G",
  Z="e2 d B G2 B2 | c4 z4", cZ="G7 C",
  B="E G c G E G c2 | F A c A F A c2 | G B d B G B d2 | e6 z2 | F A c A F A c2 | E G c G e4 | d2 c2 A2 ^F2 | G4 G4", cB="C F G C F C D7 G")
tune("victory-lap", bar=8, bpm=146, key=-2, style="swing", chord="piano", lead="trumpet", second="clarinet", oct=(0, 0), hold=.75, swing=True, reps=2,
  A="C2 E G2 z c2 | A2 z G E4 | F2 A c2 z d2 | B2 z A G4 | C2 E G2 z c2 | e2 z d c4 | A2 c A ^F2 A2 | G4 z4", cA="C6 C6 F G7 C6 C6 D7 G7",
  Z="A2 c B A2 B2 | c4 z c c2", cZ="Dm7,G7 C6",
  B="e2 e d c2 A2 | c2 z A G4 | f2 f e d2 B2 | d2 z B G4 | e2 e d c2 A2 | c2 e2 g4 | ^f2 e d2 z A2 | B2 c2 d4", cB="F C6 G7 G7 F C6 D7 G7")

# --- a story with a trip or a wolf in it ---
tune("trail", bar=8, bpm=112, key=5, style="gallop", lead="horn", second="violin", oct=(-1, 0), hold=.95, pad=True,
  A="A4 E2 A2 | B2 c2 d4 | c2 B2 A2 G2 | E8 | A4 E2 A2 | B2 c2 e4 | d2 c2 B2 d2 | e8", cA="Am G Am,G Em Am Em,C G E",
  Z="d2 c2 B2 G2 | A8", cZ="G Am",
  B="c4 G2 c2 | d2 e2 d4 | c2 A2 F2 A2 | G8 | c4 G2 c2 | d2 e2 f4 | e2 d2 c2 d2 | e8", cB="C G F C C G,F Am E")
tune("tango-for-a-wolf", bar=8, bpm=114, key=-2, style="tango", lead="violin", second="accordion", oct=(0, 0), hold=.85,
  A="E3 F E2 ^D2 | E2 A2 c4 | B3 c B2 A2 | ^G8 | F3 G F2 E2 | D2 F2 A4 | ^G2 A2 B2 d2 | c4 B4", cA="Am Am E7 E7 Dm Dm E7 Am,E",
  Z="^G2 B2 A2 ^G2 | A4 z4", cZ="E7 Am",
  B="c3 d c2 B2 | c2 e2 g4 | f3 e d2 c2 | B8 | A3 B A2 ^G2 | A2 c2 e4 | d2 c2 B2 A2 | ^G4 B4", cB="C C Dm G F Am Dm E7")
tune("palace-minuet", bar=6, bpm=126, key=2, style="minuet", lead="recorder", second="violin", oct=(0, 0), hold=.8, reps=2,
  A="c2 G2 E2 | F2 A2 c2 | B2 c2 d2 | c4 G2 | c2 G2 E2 | F2 A2 c2 | A2 c2 ^F2 | G6", cA="C F G C C F D7 G",
  Z="B2 d2 B2 | c6", cZ="G7 C",
  B="d2 B2 G2 | e2 c2 G2 | f2 e2 d2 | c4 B2 | A2 c2 e2 | d2 f2 a2 | g2 f2 d2 | G6", cB="G C Dm Am Am Dm G7 G")
tune("carousel", bar=6, bpm=168, key=0, style="waltz", chord="nylon", bass="bass", lead="accordion", second="clarinet", oct=(0, 0), hold=.9, reps=2,
  A="A4 c2 | e4 c2 | d2 c2 B2 | A6 | ^G4 B2 | e4 d2 | c2 B2 ^G2 | B6", cA="Am Am E7 Am E7 E7 E7 E7",
  Z="c2 B2 ^G2 | A6", cZ="E7 Am",
  B="c4 e2 | g4 e2 | f2 e2 d2 | c6 | B4 d2 | f4 d2 | e2 d2 B2 | e6", cB="C C G7 C G7 Dm E7 E7")
tune("city-taxi", bar=8, bpm=138, key=-2, style="swing", lead="trumpet", second="clarinet", oct=(0, 0), hold=.75, swing=True, reps=2,
  A="z2 G2 A2 c2 | e3 d c4 | z2 G2 A2 c2 | d8 | z2 A2 c2 d2 | f3 e d4 | e2 d2 c2 A2 | G6 z2", cA="C6 C6 C6 G7 Dm7 Dm7 Am7 G7",
  Z="d2 c2 A2 B2 | c6 z2", cZ="Dm7,G7 C6",
  B="e2 z e d2 c2 | A8 | d2 z d c2 A2 | G8 | e2 z e d2 c2 | A2 c2 e4 | ^f2 e2 d2 A2 | B4 d4", cB="Am7 F Dm7 C6 Am7 Am7 D7 G7")

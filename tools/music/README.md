# The music behind the sample books

27 tunes, written for this shop in December 2026 (`tunes.py`). No borrowed melodies and no bought tracks, so there's nothing to license or
credit, on the site or in a video. The instruments are samples from the MuseScore General soundfont, which is under the MIT license and allows this.

- `tunes.py`: the tunes as letters, with chords, speed, instruments and band style. The top of the file explains the letters.
- `make.py [tune ...]`: plays them with fluidsynth and writes `assets/music/<tune>.mp3` and `lengths.json`. All 27 take about five minutes.
- `TUNES` in `assets/motion.js`: which book has which tune, and how long each loop is. If a tune's speed or bars change, copy its new number from `lengths.json`.

Adding a book: put its id in the list of the tune that fits its story. A book that is in no list has only the page sound.
The coach books have happy tunes in major with claps or a swinging trumpet (`home-run`, `high-fives`, `victory-lap`; Jian, Dec 30: the old one, `trail`, was "too 悲壮", solemn and tragic).
Try not to give neighbors on the same shelf the same tune.

Loudness: `LOUD` is for turning pages, `UNDER` is under the reading voice (about 17 dB below it).

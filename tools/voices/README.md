# Voices that read the samples

A sample with recordings gets a "Read to me" button. Each book has one voice, picked for its story, and there is nothing to choose (Jian, Dec 23: "every book only needs one voice, half female voice, half male"). The code is `reader()` in `assets/motion.js`; the recordings are `assets/voices/<book>/NN.mp3`, one per open pair of pages. They say the sample's own names.

## Who reads what
Keep it about half and half when a book is added. `tools/listen/listen.py` reads these four lines too, so a printed book has the same kind of reader as its sample: keep their shape.

- Mom (Sulafat): keys-asleep, other-sock, wave, boring-day, one-second-ouch, night-shift, heard-half, eight-oh-one, our-words, oldest-quits, used-to-be-quiet, shh, everybodys-nose, good-dad, nothing-to-see, one-of-each, slowpoke, starts-with-u, two-mints, do-it, true-kid
- Grandma (Gacrux): goes-first, goodnight-goes, old-house, very-old, call-back, cant-find-shoe, doctor-now, except, has-feet, stork, museum, coming-this-way
- Dad (Achird): goodnight, disappear, one-question, just-a-minute, voted-to-keep, loudest-no, nervous-food, not-a-hat, illustrator, you-asleep, clang, socks, all-did-it, carry, found-a-hand, our-bed, same-age, stay-there, you-were-right, youre-welcome, crowd, but-why, who-took-six
- Grandpa (Algenib): goat-reason, never-bremen, best-loser, a-pear, applause, kid-parade, needs-something, step-over, knock-knock

This is the plan; the books that are recorded are the ones in `VOICES`.

## Record a book
1. Write `<book>/pages.json`: `voice`, then `pages`, which has what is read on each pair of pages as the site shows them (00 is the closed front cover, 01 the title page; the name page between them is only shown, not read), `null` for a picture without words. `takes` says where each recording ends, so `[9, 19]` is pages 0 to 8, then 9 to 18. One take is about 1 to 2 minutes; longer ones may drift.
2. Record in Google AI Studio (aistudio.google.com/generate-speech, model gemini-3.8-flash-tts), free without a key. Put `<long pause>` between pages. `studio.js` fills in and runs a take. Save the takes as `1.wav`, `2.wav` and so on. The style box gets:
   - Mom: "A mom reading a bedtime story to her two-year-old. Soft, close, smiling, unhurried, playful on the noises"
   - Dad: "A dad reading a bedtime story to his two-year-old. Low, warm, close, a smile in the voice, unhurried, playful on the noises"
   - Grandma: "A grandmother in her seventies reading a bedtime story to her grandchild. Gentle, tender, slow, amused, playful on the noises"
   - Grandpa: "A grandfather in his seventies reading a bedtime story to his grandchild. Kind, soft, slow, a little gravel, a twinkle, playful on the noises"
   - A book that needs its own tone has a `style` in `pages.json`.
   - Voice Design and the extra voices need billing. Leave them.
   - Free limit (seen Dec 23): about 24 recordings a day, then "Quota limit reached". Nothing is kept on the page or in History, so download each take before the next run. Chrome saves only the first download a script asks for in a tab; press Download with a real click.
3. `pip install sherpa-onnx soundfile numpy`, unpack `sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8` from the asr-models release of k2-fsa/sherpa-onnx, then run `make.py`. It listens to each take, compares it with `pages.json` and prints CHECK for every word that differs. Spelling (Norah, Sh) is fine; a wrong word needs a new take.
4. Add the book to `VOICES` in `assets/motion.js` (`n` = pairs of pages, `quiet` = the `null` ones) and bump the `?v=` tags.

Then add the book to `CUTS` in `split-title.py` and run it: the title page stands alone as page 1 and the giver's message comes after it, so `01.mp3` is cut in two (`01.mp3` the title page, `01-note.mp3` the message). In `VOICES`, `1` in `quiet` means the title page has no recording, `nonote:true` that the message has none.

If the words of a sample change, its recordings have to be made again.

Cut by hand after `make.py`, so running it again undoes these: `disappear/00.mp3` (the voice said "Nora" twice) and `used-to-be-quiet/17.mp3`
(the book stops in the middle of the last sentence, the voice finished it; cut at 10.49 s).
`kid-parade/08.mp3` and `09.mp3` come from a later recording (Dec 30, 2026, `fix-dec30.wav` next to the raw takes), because the book's words changed.
`crowd`: the voice also read the title page in take 1, right before the message. That repeat of the cover was cut away by hand (the title page is quiet).
`do-it/13.mp3`: the voice said "Then Mia did it", so the first sentence comes from `04.mp3` of the same take ("And Mia did it").
`youre-welcome/18.mp3` and `kid-parade/17.mp3` (back covers): "Made for Sam." was cut off on Dec 31, 2026. The parade's was then recorded again.
`youre-welcome/08.mp3`, `09.mp3`, `10.mp3`, `15.mp3` and `kid-parade/17.mp3` come from `fix-dec31.wav` next to the raw takes (Dec 31, 2026): the words had changed. Running `make.py` on the old takes undoes this.

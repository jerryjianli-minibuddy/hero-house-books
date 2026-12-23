# Voices that read the samples

A sample with recordings gets a "Read to me" button and a choice of Mom, Dad, Grandma or Grandpa. The code is `reader()` in `assets/motion.js`; the recordings are `assets/voices/<book>/<voice>/NN.mp3`, one per open pair of pages. They say the sample's own names.

## Record another book
1. Write `<book>/pages.json`: `pages` has what is read on each pair of pages as the site shows them (00 is the cover, 01 the title page), `null` for a picture without words. `takes` says where each recording ends, so `[9, 19]` is pages 0 to 8, then 9 to 18. One take is about 1 to 2 minutes; longer ones may drift.
2. Record in Google AI Studio (aistudio.google.com/generate-speech, model gemini-3.8-flash-tts), free without a key. Put `<long pause>` between pages. One take per voice and part, saved as `mom1.wav`, `mom2.wav`, `dad1.wav` and so on.
   - Mom: Sulafat. "A mom reading a bedtime story to her two-year-old. Soft, close, smiling, unhurried, playful on the noises"
   - Dad: Achird. "A dad reading a bedtime story to his two-year-old. Low, warm, close, a smile in the voice, unhurried, playful on the noises"
   - Grandma: Gacrux. "A grandmother in her seventies reading a bedtime story to her grandchild. Gentle, tender, slow, amused, playful on the noises"
   - Grandpa: Algenib. "A grandfather in his seventies reading a bedtime story to his grandchild. Kind, soft, slow, a little gravel, a twinkle, playful on the noises"
   - Voice Design and the extra voices need billing. Leave them.
3. `pip install sherpa-onnx soundfile numpy`, unpack `sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8` from the asr-models release of k2-fsa/sherpa-onnx, then run `make.py`. It listens to each take, compares it with `pages.json` and prints CHECK for every word that differs. Spelling (Norah, Sh) is fine; a wrong word needs a new take.
4. Add the book to `VOICES` in `assets/motion.js` and bump the `?v=` tags.

If the words of a sample change, its recordings have to be made again.

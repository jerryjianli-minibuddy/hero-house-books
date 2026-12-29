# The read-aloud code in every printed book

The page "This book belongs to" (page 1, or page 3 where the title page comes first) has a code (Jian, Dec 23, 2026: "every book should have a QR code, upon scanning which, someone will read the book out loud"). A phone's camera opens `l/`, which plays that family's own book: their names, their words, and the sound of paper when it's time to turn.

This is not the "Read to me" button on the site's samples (`tools/voices`): those recordings say our sample names.

## One order

1. `make-story-book.mjs` or `make-art-book.mjs` prints the code by itself. It writes a random key into `order.json` (`listen.key`; keep it, a reprint must carry the same code) and saves the words that were printed as `read.json` next to the PDFs. A name that isn't said the way it's spelled goes in the order: `"say":{"Saoirse":"Seer-sha"}`.
2. `python3 tools/listen/listen.py make <that folder>` records it, listens to every sentence, reads a sentence again when a word is wrong, and prints CHECK for what is still different. It takes about as long as the reading, 4 to 5 minutes.
3. Listen to `reading.mp3`, the names above all. Fix a name with `--say "Name=how it sounds"` and make it again.
4. `python3 tools/listen/listen.py publish <that folder>`, then send the PDFs to the printer. The reading can be replaced any time later; the printed code stays the same.

Setup once per machine: `pip install sherpa-onnx soundfile numpy cryptography`, and in `~/voice-models` unpack `sherpa-onnx-pocket-tts-2026-01-26` (tts-models release) and `sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8` (asr-models release), both from github.com/k2-fsa/sherpa-onnx.

## The voice

- Pocket TTS by Kyutai (model CC-BY-4.0, which asks for the credit at the foot of `l/index.html`: keep it), run on our own machine, so no name leaves it. It copies the four short clips in `voices/`, which come from stock voices of Kokoro (Apache 2.0). Never put a clip of a real person there without their written yes.
- Which of the four reads a book is the list in `tools/voices/README.md`; keep the shape of its lines (`- Mom (Sulafat): keys-asleep, ...`), this script reads them.
- English only. `make` stops on a Spanish book.
- The voice on the site's samples (Gemini) is more lifelike. Its free version may use the text to improve Google's products, so it must never get a family's names. The paid version doesn't, for about 5 cents a book in 2026 and 11 cents from January 2027 (4 minutes; aistudio.google.com/docs/pricing, read Dec 23, 2026). Jian chose the free voice on Dec 23, 2026 (Pacific), after being sent a full recording. Don't ask again.

## The address

- The code holds `config.json`'s `base` + `l/#` + the key. **A printed code can't be changed.** `base` is still the test address, so `hh.py print` refuses a real order until `base` is an address we own and `base_is_permanent` is true. That address must play readings for as long as the books exist, also if the shop itself moves (to Shopify, say).
- When the site gets its own domain, keep `l/` working there.

## Privacy

- The file is encrypted (AES-GCM) and sits on the public `listen` branch. The key is only in the printed code, after `#`, which browsers never send. The file's name comes from the key by a one-way sum. Without the book it is random bytes with no name on it.
- Anyone who holds the book, or gets a photo of the code, can listen. That's the same as reading the book.
- `listen.py remove` takes a reading off. The branch's history keeps the locked bytes.
- The `listen` branch is made by the first `publish`. It does not exist yet.

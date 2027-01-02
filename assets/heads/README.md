# The three models that find and cut out a head

Used by `assets/heads.js`, in the browser and on the print page. Photos never leave the visitor's device for this.

| File | What it does | Made from |
|---|---|---|
| `det.onnx` | finds faces | MediaPipe `blaze_face_short_range.tflite` |
| `mesh.onnx` | 478 points on a face: eyes, chin, outline | `face_landmarks_detector.tflite` out of MediaPipe `face_landmarker.task` |
| `seg.onnx` | says for each point: background, hair, neck or hands, face, clothes, other things | MediaPipe `selfie_multiclass_256x256.tflite` |

All three come from `storage.googleapis.com/mediapipe-models` and are under the Apache License 2.0 (Google).
They were turned into ONNX with `tf2onnx`, and `tools/players/int8.py` stored the weights in 8 bits (unpacked again when loaded), so all three together are about 6 MB instead of 23.
The results match the originals on 99.5 to 99.9 percent of points. They run on the ONNX Runtime files in `assets/cutout/`.

## What the cutter does

1. Finds the face, also when the photo lies on its side, or when the faces are small in a big photo.
2. Turns the head upright and measures everything in face sizes.
3. Keeps hair, face, ears, a hat, and a hood or headscarf down to the chin. Neck and shoulders go.
4. Never a round head, in any book (Jian, Jan 1, 2027). What made the cut hard (hand in front, side view, two heads touching, head outside the photo) comes back as `weak`. The photo window (`assets/photos.js`, `WHY`) says what it is and what to do, and "Pick another" becomes the main button; "Use it anyway" stays. When there is no face to cut at all, `egg` says why, the page keeps the blank drawn head, and the photo can't go in.
5. Before the first head photo the parent sees "What photo works" (`guide` in `photos.js`, pictures of made-up people in `assets/photo-guide/`). It comes back when the last photo didn't cut out well.

After a change: `node tools/qc/head-photos.mjs <photos> <pictures dir>`.

Before you change a number in `heads.js`, try it on at least twenty difficult pictures of made-up people. Never put a customer's photo in this repository.

Long hair: loose hair, a lock (`lock`), a pigtail (`pig`, one clean gap between it and the head) and a braid (`braid`, the neck shows beside it) are told apart by how much hair lies on the cheek (`loose`). Loose waves with the wall showing between two curls were once taken for a pigtail and lost a square piece (Jan 1, 2027). Compare before and after a change: `node tools/qc/head-diff.mjs <photos> out.png 0`, then `1` and `sticker`.

Long hair in front of one shoulder only (`twin`): the shorter side gets the long side's hair, mirrored, and the cut runs a second time on that picture. Only from the front, never with a hood, a second head, a pigtail or a side ponytail. Where that isn't possible the cut comes back as `one side long`. The photo window says when a side was filled in.

Caps stay on (Jian, Jan 2, 2027: "for players with caps i think it's better to show their real caps"). `cap shade`: the eyes and upper cheeks are much darker than the cheeks beside the mouth of the same face, so skin color plays no part. Test photos: project files, `coach/players/hard-photos/caps-and-uneven-hair`.

## Cartoon hair, as a choice

Jian, Jan 2, 2027, on a card: "Real hair, cartoon hair as a choice", for all books. The real hair is always the start. The photo window (`.ph-hair` in `assets/photos.js`) has a button for it, and opens the styles by itself when the hair didn't cut out well. Nothing is offered under a cap, hood or headscarf.

- Twelve styles in `heads/hair/`, maps without colors made by `tools/players/hair.py` from the drawn coach-book heads. Seven hair colors (`HUES`), the nearest one is guessed from the photo (`hue`).
- `dress` in `heads.js` keeps the real face (ear to ear, hairline to chin, glasses and beard included) and draws hair, ears and an ink line around it. Everything after that (edge, chin, long hair behind the shoulders) is the same as for a real head.
- The choice is `crop.hair`, like `g5-1` (style, color). It rides on the photo's address as `#hair=g5-1`, so every page, the cart and the print file (`tools/print/order.js`) get it without knowing about it.
- Not in the page where a team's families send their own photo (`plain:true`); the coach can choose it afterward.
- Test: `node tools/qc/cartoon-hair.mjs <photos> <pictures dir>`.

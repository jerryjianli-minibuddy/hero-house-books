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
3. Keeps hair, face, ears and a hat. Neck, shoulders and hoods go.
4. When that can't be done well (hood, side view, hand in front, two heads touching, head outside the photo, no face), the face goes into a plain egg shape instead, and the fitting window (`assets/photos.js`) says why and lets the parent move, zoom and tilt it.

Before you change a number in `heads.js`, try it on at least twenty difficult pictures of made-up people. Never put a customer's photo in this repository.

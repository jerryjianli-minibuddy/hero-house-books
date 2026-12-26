# The cutout tool

Finds the pet in a photo, on the visitor's own device. `assets/cutout.js` loads these files only after somebody picks a photo for a paper-world page; the photo is never uploaded.

- `u2netp.onnx` (4.6 MB): U²-Net, small version, Qin et al. 2020, Apache License 2.0, https://github.com/xuebinqin/U-2-Net. The .onnx file is the one published by https://github.com/danielgatis/rembg (release v0.0.0).
- `ort.wasm.min.js`, `ort-wasm-simd-threaded.mjs`, `ort-wasm-simd-threaded.wasm`: ONNX Runtime Web 1.31.1, MIT License, © Microsoft Corporation, https://github.com/microsoft/onnxruntime. Unchanged, except that the source map line is removed.

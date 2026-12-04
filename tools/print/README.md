# Print files

`print.html` lays a book out at the printer's size with the same page templates as the site preview, so the preview a buyer approves is the book that prints.

- Interior: 8.75 x 8.75 in pages (8.5 x 8.5 in trim plus 0.125 in bleed), text and art kept 0.5 in inside the trim. Page 1 is a "For" page and the last page a short colophon, so every designed spread faces the right way.
- Cover: one sheet, back board, spine, front board. Default 19 x 10.25 in with a 0.25 in spine (24 to 84 pages). Take the exact sheet size from the printer's own template at order time and pass `w`, `h` and `spine`.
- `&check=1` draws the trim line (red) and the 0.5 in safety area (blue).
- Pictures need 300 ppi at print size, so pass `img=` a folder of 3x upscaled PNGs named like the web pictures.
- Use static (non-variable) fonts so the PDF embeds TrueType fonts; `render.mjs` takes a fonts.css URL for that.

`render.mjs` writes the interior, the cover and both check copies with headless Chrome.

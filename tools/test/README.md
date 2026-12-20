# Order and book tests

Walk every book's order pages and try to make every book's print files, with no clicks by hand.

    python3 -m http.server 8765 &                      # from the repo root
    python3 tools/artfix/make-test-photos.py /tmp/hh/art 12 11
    node -e "global.window=global;require('./assets/art.js');require('./assets/gifts.js');require('fs').writeFileSync('/tmp/hh/gifts.json',JSON.stringify(HHGifts.map(g=>({id:g.id}))))"
    mkdir -p /tmp/hh/shots
    OUT=/tmp/hh ART=/tmp/hh/art node tools/test/orders.cjs [id,id]   # order pages, 4 runs per book
    OUT=/tmp/hh node tools/test/gen.cjs                             # print files, English and Spanish

- `orders.cjs`: names, photos, art upload, the book preview, checkout (adds an extra), the payment button and the thank-you page. Runs: default names, typed names on a phone screen, long names in Spanish, names with apostrophes and accents. Results in `orders.json`, screenshots in `shots/`.
- `gen.cjs`: renders `tools/print/print.html` for each book and reports page count, leftover `{codes}`, missing pictures and errors. Results in `gen.json`, PDFs in `pdf/`.
- My First Art Book has its own maker: `node tools/print/make-art-book.mjs order.json out/` (see `tools/print/README.md`).

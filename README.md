# Chimney Books (test site)

A sandbox for trying gift-book ideas. Every person, quote and drawing on it is made up. It takes no orders, stores no uploads and asks search engines not to index it.

- `index.html`: home page and gift finder
- `gifts/`: one page per gift idea, each with a sample book you can page through
- `gallery/maya.html`: a sample kids' art gallery
- `assets/`: styles, sample drawings (`art.js`), gift texts (`gifts.js`; books not on the site yet wait in `gifts-hidden.js`, see the note at the top of each) and page rendering (`site.js`)

## After adding or changing a book

- `python3 tools/covers/make-small.py` makes the small covers the home page loads first.
- `node tools/meta/make-meta.mjs` writes each page's title, description and shared-link picture. It also puts each book's name on its page before any script runs.
- `node tools/meta/make-first-pictures.mjs` lists the cover pictures a phone should fetch first, one line in each book page. Run it after adding a book or changing a cover.

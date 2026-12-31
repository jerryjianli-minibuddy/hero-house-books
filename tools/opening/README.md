# The book that opens as you scroll (test page)

Jian said yes to this trial on Dec 31, 2026. Address: `/tools/opening/`. Nothing links to it, search engines are told to stay out, and the shop build skips the `tools` folder. The home page is not changed.

- `index.html`: the words, the name field and all styles. It loads neither `style.css`, `site.js` nor `gifts.js`, which is why it starts fast.
- `opening.js`: draws the book with WebGL, no library. Time runs from 0 to `LAST` with the scroll; `TURN` says when each leaf turns, `eye()` where the camera stands (one path for wide screens, one for phones, where it follows the page because a whole spread is too small to read).
- The five `.webp` pictures are pages of Knock Knock (age 5) without their words, taken from `tools/print/story-book.html` at trim size, with the sample head. The words are drawn over them in `PAGES`, so any name fits. If the book's pictures or words change, change them here too.
- Without WebGL the page shows the flat cover. With "reduce motion" on, it steps from page to page.
- To put it on the home page: move the folder to `assets/`, and give the script the `?v=` number.

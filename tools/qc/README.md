# Quality check for finished books

    node tools/qc/qc.mjs look <book id> [--img <print-size folder>] [--out <dir>]
    node tools/qc/qc.mjs gate <book id> [<book id> ...]      or  gate --live

`look` draws every spread the way the customer gets it (normal, long and short names), saves every picture whole and in overlapping close-ups, the four skin tones side by side, the cover, and one sheet with all pictures for comparing people and sizes. It also does the checks a computer can do: missing pictures or skin layers, words that don't fit or can't be read on a picture, leftover `{tokens}`, how often the child's name comes up, sharpness for print, the same shot twice, leftover borders. Then it writes a review form to `/mnt/project-files/qc/reviews/<id>.json` (`--reviews <dir>` for another place). Reviews stay out of this repo because the repo is the public site. Running `look` again keeps the answers for pictures that did not change.

    node tools/qc/qc.mjs words <book id> [<book id> ...]      or  words --live   [--shots <dir>]

`words` opens the sample on the website (1300, 575 and 390 pixels wide) and the print pages, with normal, long and short names and, for sibling books, 2 to 5 children. It stops when words are printed over other words, leave their page, or a wide picture isn't on its two pages. It also stops when words lie on something drawn (a face, a door, a frame) or can't be read on the picture, on phone and computer and in print, with normal and long names. `words-on-art.mjs` does that: it hides the words, takes a photo of the page and looks for drawn edges behind each line. If a person has looked at the page and it is fine (grain in a night sky, a word written on a sign), add the line to `words-on-art.json` with the reason. Don't add a line only to get past the check. To fix a page: give its words the printed size on the website, or say how much of the page they may take with `--room` in `assets/style.css`, so a long name makes them smaller instead of longer. `look` runs it, too. Run it before any new or changed book goes live. The print pages alone prove nothing about the website: three sibling books were right in print and broken on the site.

Somebody then looks at every picture and fills in the form. The rules, the questions and the levels (stop, fix, note) are in Jian's skill `book-qc`.

`gate` says READY only if every picture was described, nothing is open, and neither the pictures nor the words changed since. For named books it runs the `words` test too (up to half a minute a book); `--live` only reads the reviews. Exit code 2 means not ready.

A computer can't see a third arm or a missing ladle. "No problems" from `look` never means a book is ready.

The page around the book (layout, buttons, forms, prices) belongs to the weekly check of the whole site, not here.

## The front cover on a book page

A story book's sample opens with its closed front cover. If the first page has no words of its own, the site shows the printed cover (`cover` in `assets/size.js`, styles in `assets/cover.css`), so a change there changes the site and the print file together. `node tools/qc/qc.mjs words --live --covers` checks only these covers: a title is there, clear of the edge and of the drawing. Covers a person has looked at and accepted: "front covers" in `words-on-art.json`.

## The covers on the home page

The big book at the top of the home page sets each title itself (`FACE` in `assets/motion.js`, `COVER` in `assets/inside.js`). After changing the cover of a book that stands there:

    node tools/mockup/home-covers.mjs        (only covers put together from pieces: the coach book, You're Welcome)
    python3 tools/covers/make-small.py
    node tools/qc/covers.mjs --shots /tmp/covers

The last one must say 0 to fix. `--all` saves a picture of every cover, `--fast` looks at one phone only. Don't put labels like "Your photo" on a cover: only what the real book has.

## The short start

Parents are asked for a name and a few taps, then see the finished book (`g.quick`, at the end of `assets/gifts.js`). After adding a story there, or changing its words or fields:

    python3 -m http.server 8123 &
    node tools/qc/short-start.mjs --ids <book id>

It orders the book with only that first screen filled in, and checks that none of our example names is printed, that no page is empty, and that the print file says the same as the preview. Then read `/tmp/short/<book id>.txt` yourself: a sentence without a name has to sound as if it was written that way.

## The photo list of a birthday book

One photo is enough for every birthday book (Jian, Dec 27, 2026); everything else is an extra. `node tools/qc/gather.mjs` checks that only the front photo is asked for, and that the "Have more photos?" list (`HHGather` at the end of assets/gifts.js) names as many as the book has room for. Run it after changing a spot, or for a new birthday book, which needs its own list there.

`node tools/qc/one-photo.mjs <pictures dir> [kids]`: one photo of all the kids in a family book, every head named with a tap. Run it after a change to `assets/team-photo.js`, `assets/heads.js` or `oneForAll` in `assets/site.js`.

`node tools/qc/drop-photo.mjs <pictures dir>`: photos dropped from the computer onto their spots, in every kind of book (`assets/drop.js`). Run it after a change to `assets/drop.js`, `assets/photos.js` or a new kind of photo button.

## Page numbers under a sample: page-numbers.mjs

    node tools/qc/page-numbers.mjs [--ids knock-knock,museum]

The line under a book says "Pages 26 and 27 of 36", with the numbers of the printed book (Jian, January 2, 2027: "Spread 13 of 16" read like a book of 16 pages). This opens every book on sale and compares each numbered page with the print page of the same number. Run it after adding a book or changing its length. About 90 seconds.

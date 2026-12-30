# Print files

`print.html` lays a book out at the printer's size with the same page templates as the site preview, so the preview a buyer approves is the book that prints.

## The printer's size

We print with RPI: hardcover 210 x 210 mm (8.27 in), 100# paper. Every page is still laid out at 8.75 x 8.75 in for an 8.5 in book, and every inch in this file is a layout inch. The last step of `make-story-book.mjs`, `make-art-book.mjs` and `shop/free-pages.mjs` (`size.mjs`) shrinks the finished PDF evenly by 2.3 to 2.7%, so nothing inside a page moves. Something that has to be a true size on paper (the 7 by 5 inch frame in the coach books) is laid out 2.8% larger.

- Interior file: 8.518 x 8.518 in, 0.125 in of it bleed. RPI wants words 0.125 in from the cut and 0.375 in from the fold; ours stay 0.35 layout inches from the cut.
- Cover file: 18.80 x 10.02 in up to 54 pages, with 0.75 in around the edges to fold over. The spine and the width follow the page count; the table is in `size.mjs`. The page count has to be even, 20 at least.
- The wall calendar and the 8.5 x 11 in Heirloom edition aren't in RPI's list.
- `render.mjs` and `print.html` by hand stay at the layout size: run `node size.mjs interior 36 file.pdf` (or `cover`) on the result. A cover has to be laid out with the numbers `laid(pages)` gives.

## Layout

- Interior: 8.75 x 8.75 in pages (8.5 x 8.5 in trim plus 0.125 in bleed), text and art kept 0.5 in inside the trim. Page 1 is a "For" page and the last page a short colophon, so every designed spread faces the right way.
- Cover: one sheet, back board, spine, front board. The make-*.mjs scripts pass `w`, `h` and `spine` from `size.mjs`.
- `&check=1` draws the trim line (red) and the 0.5 in safety area (blue).
- Credits (Jian, Dec 25, 2026): Chimney Books only, never a writer, illustrator or personal name. Every place that names the shop shows our logo, never plain letters (Jian, Dec 27): the foot of the title page (class `imprint`, drawn by the style sheet so the voice and the word checks don't see it), the back cover and the last page (`cb-logo`, `hb-mark`). On the site it is a stencil in the page's ink with the yellow book; in the PDF `logo.js` puts the real vector drawing in the same box. On a yellow page set `--ck:#fff`, or the book disappears. The last page also says who it was made for or by, and "© 2026 Chimney Books". A credit that is part of the gift ("Words and drawings by Leo, age 6") stays.
- Pictures need 300 ppi at print size, so pass `img=` a folder of 3x upscaled PNGs named like the web pictures.
- Use static (non-variable) fonts so the PDF embeds TrueType fonts; `render.mjs` takes a fonts.css URL for that.

`render.mjs` writes the interior, the cover and both check copies with headless Chrome.

## The read-aloud code

Every interior has a code on page 1 that plays the book read aloud. It is added by `listen.js` and `listen.mjs`; the reading has to be made and put online before the PDFs go to the printer. See `tools/listen/README.md`. `make-*.mjs` writes a `listen.key` into `order.json`: keep it for reprints.

## Free pages

The same order fields turn on the free pages: `ac=1` name poem, `pat=<favorites>&pal=<palette>` pattern pages, `lny=1` Lunar New Year cover and lucky wishes page, `rh=1&rhimg=<photo>` the real hero page, `o18=1` the Open when you're 18 letter, `wd=YYYY-MM-DD` the wedding date on the Two Sides cover, `lang=es` Spanish, `np=1&why=<why this name>` what the name means (two facing pages). Ready-made stories take the same fields: print the story with `make-story-book.mjs`, the free pages here with `book=<id>`, then merge.

- `part=extras` renders only the free pages the order picked, and sets `window.__plan`. `__plan.problems` lists what a person must settle first, such as a name whose meaning is not in our list; don't merge until it is empty.
- `merge.mjs` puts them into a finished interior PDF: the pattern name plate becomes page 1 and the full pattern the last page; the name poem and lucky wishes go after page 1; the letter and the real hero page go before the colophon. Blank pages keep every spread facing.
- `part=cover&lny=1` draws the red and gold cover; `part=cover&wd=...` puts the wedding date on the Two Sides cover.
- The page wrapper class is `ppg`. Don't rename it `pp`: the site's style sheet uses `.pp` for the order-page offer box, which once added a teal band and padding to every printed page.

## My First Art Book and its calendar

`make-art-book.mjs` turns one order into the printer's files with no hand layout, and says whether the order can go straight to the printer.

    node make-art-book.mjs order.json <out dir> [fonts.css]

- `order.json`: `{"kid":"Maya","age":5,"lang":"en","style":"crayon","cover":0,"cal":{"start":"2027-01"},"pieces":[{"src":"art/01.jpg","title":"Rainbow Cat","said":"..."}]}`. Piece paths are read from the order's folder; `title`, `said` (the child's words), `note` (the placard's short note) and `medium` (`crayon`, `marker`, `paint`, `pencil` or `mixed`) are optional; together they make the museum placard under each piece. `corners` (optional) is the four corners of the paper in the photo's own pixels, top-left first, when the buyer moved them on the site; without it the corners are found again. `style` is the look the buyer picked (`crayon`, `museum`, `fridge`, `press`, `color`, `classic` or `hold`; crayon if missing), `big:true` is big print, and `cover` is the number of the piece on the cover, from 0. The pages and looks are `assets/artbook.js` and `assets/artbook.css`, shared with the site preview; add a style there and it works in both.
- `"style":"hold"` ("Look what I made", the child's own face in a costume that holds the piece) also needs `"face":{"src":"face.jpg","crop":{"x":0.3,"y":0.2,"w":0.4,"h":0.5,"rot":0}}`: the photo and the crop the buyer made (`HHPhotos.order().photos.face` on the site). Without it the order stops. A piece's `words` (what the parent typed) help pick its costume, and `"b":"dino"` sets one by hand. New costumes are cut with `costumes.py`.
- It renders `art-book.html` three ways: the interior (24 to 40 pages at 8.75 x 8.75 in; one piece a page, two a page past 37, open pages up to the 24-page least, each asking for a different drawing), the cover sheet (19 x 10.25 in, 0.25 in spine, same geometry as `print.html`), and the calendar if ordered (26 pages at 11.25 x 8.75 in: cover, a picture page and a month page for each of 12 months, back).
- Every piece gets the same clean-up as the buyer's preview (`HHPrint.cleanCanvas`), at print resolution, and the site preview uses the same page plan, so the buyer approves the book that prints.
- `report.json` and the exit code: 0 means ready for the printer; 2 means a person is needed, with the reason (a photo under 150 ppi where it prints, a missing name, no art, a page count that doesn't add up). Under 200 ppi is a note, not a stop.
- Check the calendar's page order and size against Lulu's calendar template before the first calendar order.

## Ready-made stories (the bedtime books and the books for one hard thing)

`make-story-book.mjs` turns one order's answers into the interior and cover PDFs with no hand layout, and says whether the order can go straight to the printer.

    node make-story-book.mjs order.json <out dir> [fonts.css]

Pictures for "Somebody Has to Go First" are drawn by code, so make them at print size first and point the order's `img` at that folder:

    node tools/story-art/goes-first.mjs <pictures dir> 1900

- `order.json`: `{"book":"goat-reason","lang":"en","answers":{"Kid":"Nora","Tuck":"Mom"},"img":"print-pictures/goat-reason"}`. `answers` uses the same keys as the form (`fields` in `assets/gifts.js`). Every field needs an answer: a missing one stops the order, so a sample name can never print.
- `story-book.html` draws each page with the site preview's own page function (`HHPrint.storyPage`). Order: title page, the giver's message, name page with the read-aloud code (`sample.titled`, set for every story with a message spot at the end of `assets/gifts.js`; a book with `photoLast` starts with its own title page), the spreads, a page to write on when there is room, colophon. The page count matches the one on the product page. `coverBy:"Starring {Kid}, a bee"` in a book's `sample` puts a small line with the name under the cover title, and `log:["title","column",...]` replaces "Nights we read this" on the page to write on.
- Books with photo and word spots (`spots` in `assets/gifts.js`: The Other Sock, The Goat Who Had a Reason, The Best Loser and others) also take `"photos":{"wall":{"src":"photos/1.jpg","crop":{"x":0,"y":0.1,"w":1,"h":0.6,"rot":0}}}` and `"words":{"ded":"For Nora..."}`, exactly what `HHPhotos.order()` gives on the site. The crop is in fractions of the photo after turning it by `rot`, and it is cut from the original at 300 ppi. An empty photo spot is left out, and empty words stay ours. A photo that is too small or blurry, or words that are too long, stop the order.
- `report.json` and the exit code work as they do for the art book: 0 is ready, 2 needs a person.
- The web pictures (952 px) are about 130 ppi in the book and 102 ppi on the cover, so they stop the order. Pass `img`, a folder of larger pictures with the same names and the same `hero/` folder: 1,500 px or more for the pages and 1,900 px or more for the cover gives about 200 ppi.

## Art clean-up (`assets/artfix.js`)

Each photo of a piece goes through the same steps in the buyer's preview and in the print files: find the sheet of paper (straight edges and the paper's color against the table, scored together), fit its four sides even when a hand or a fold hides a corner, undo the tilt and perspective, take out a hand reaching in from outside the sheet, even out shadows and fold shading, and make the paper white while keeping the crayon colors. When it isn't sure, the buyer sees "Check the corners" and can drag them; the print tool flags the piece for a person.

Test it on made-up messy photos (tilted, folded, hands, shadows, run-off sheets, four kinds of table):

    python3 tools/artfix/make-test-photos.py /tmp/afx 40 11
    npm i jpeg-js && node tools/artfix/run-test.cjs /tmp/afx

## Pictures across both pages, and words on a picture

In a story's `sample.spreads` (gifts.js) a picture page can carry words, and one 2:1 picture can fill a whole spread:

```js
[{img:"b16",wide:"l"},{img:"b16",wide:"r",html:"<p>And {Kid} lost again.</p>",at:"tr",ink:"dark"}]   // one 2:1 file, both pages
[{img:"b9",html:"<p>...</p>",at:"b",ink:"light"},{html:"<p>...</p>"}]                                // words on a square picture
```

`at` is `tl t tr bl b br`, `ink` is `dark` or `light`. Words get at most half the page's height and shrink a little if they need to. Color layers (`lay`) for a wide picture are 2:1 too, and both halves need the same `lay`. Keep faces and words out of the middle 6%. The print page adds the extra strip past the fold and stops an order if the two halves don't face each other.

### The child's name inside a picture

Pictures never contain letters. To put the name on a blank sign, cup or label, add `tags` to the page. The site and the print file set it as real type, so it fits any child:

```js
{img:"cover",tags:[{t:"{Kid}",x:32,y:83,w:12,h:8,r:-4,ink:"#3a3340",f:"hand"}]}
```

`x`,`y` = middle of the blank surface, `w`,`h` = its size, all in % of the picture. On a wide picture x and w run from 0 to 200, and both halves need the same `tags`. `r` tilts it. `f` is `hand` (default), `print`, `caps` or `story` (the book's own text letters). Long names shrink to fit `w`, so try a very long and a very short one. Add `fit:true` (with `f` `hand` or `story`) to size the words by their real letter widths, so a long name fills its card.

## Adding the parent's own photos, words and colors to a ready-made book

Read the story first and put a spot only where it makes the story better: a photo that belongs in the scene, words somebody in the book would really say. Everything is data in the book's entry in `assets/gifts.js` (the Spanish text lives beside it as `...Es`), plus tokens in the page text. The Goat Who Had a Reason uses all of it.

1. `spots:[...]`, in story order. A photo: `{k:"tree",ratio:1,inch:1.6,frame:"frame-tree",win:[l,t,w,h],name,nameEs,note,noteEs}` (`inch` is its printed width, `win` the opening in the frame picture in %; no `frame` means it fills its place to the edges; `round:true` cuts the photo round, for a pot or a plate; `box:"640/800"` is the frame picture's shape if it isn't square). Words: `{k:"night",max:110,stop:true,name,nameEs,note,noteEs,def,defEs}` (`def` is our own line, used until they write theirs; `stop` adds a missing period). Add `over:true` when the photo goes on something already painted in the picture (the torn pieces in Very, Very Old): an empty spot then leaves the painting alone and shows only a small button on the site.
2. Where they go:
   - `k:"ded"` photo and words: page 2, across from "This book belongs to". Nothing else to add; our line always prints there until the family writes its own. With `keep:true` on a `ded` or `end` word spot our words print there when the parent leaves it empty, also without a photo.
   - In a picture: `ph:[{k:"tree",x:40,y:7,w:20,h:20}]` (add `r:4` to tilt it) on that page, in % of the picture (x and w run 0 to 200 on a wide one).
   - In a page's text: `{w:night}` for words, `{ph:id}` for a small photo (put it last in the page; it sits at the top right), and `{if:tree|A photograph. }` for words that appear only with the photo. Add the same tokens in `assets/es.js`.
   - `end:{k:"sleep",title,titleEs}`: a photo that fills the last left page with their words across from it. The book needs two pages to spare before the colophon.
3. Colors: give a field `lay:"j:pj"`, `opts` and `sw`, and put `j` in the `lay` of the pages that have that layer. The first option is the color already in the picture; the others are `hero/pj-<picture>-<color>.webp`. Letters already taken by `storyLays` in `assets/site.js`: s h t b w c n v p x m k.
4. `peek:0` shows that spread's picture beside the questions. Load `assets/photos.js` before `site.js` in `gifts/<id>.html`.
5. Frames are cut from the book's own pictures, never drawn by code.

A book built around the family's photos (You're Welcome, {Kid}) adds a few things to a photo spot: the frame is a whole page with a hole in it that lies on top of the photo, so a drawing can hold on to its edge; `tilt` turns the photo with it; `eg:"eg-bike"` is an example photo for the sample, never shown while ordering and never printed; `as:{frame,win,tilt}` on a page's `ph` shows the same photo a second time in another frame. `mustPics:true` on the book means an order waits for every spot with `must:true`. `drawn:true` shows a hidden book's pictures while it is still a draft. Its pages are made with `youre-welcome.py`; for print, run it with 2625 as the last number on the enlarged stickers.

One photo makes a whole birthday book. The front photo is the only one with `must:true` alone; a spot with `must:true, same:"front"` borrows it until the parent picks another (`borrow` in assets/photos.js cuts it to fit, and `near:true` goes close to the face). `hide:true` keeps a spot out of the photo list: it stands in for another one (`no:["big"]` on its place in the page). Every other spot shows a drawing when it is empty. `{same:face|A~B}` in a text picks A while the photo is borrowed.

The {Kid} Parade puts each spread together from cut-out pieces instead of using a finished picture. `scenes:{f1:{img,on,ph,over}}` in the book's entry describes a wide picture once, and its two pages say `scene:"f1"`. `on` lists the pieces behind the photos and `over` those in front, each as a string: name, left edge, bottom edge and width in units of half a percent of the spread (0 to 200 across, 0 to 100 down), then an optional box height the piece must fit in, `-` to mirror it, and `?f1` or `!f1` for "only with" or "only without" that photo. The words for each thing a family can pick are in `V()` in `assets/site.js`. A field with `many:7` lets them tap that many from the list or type their own; the answers are joined with "; ". `air:true` on a photo spot keeps room above the hair when the cropper finds a face. The pieces are made with `parade.py` (2625 as the last number for print). {Kid} Is Coming This Way works the same way, with `coming.py`; on a photo spot, `side:.72` puts the face that far across a very wide picture.

The site, the order steps, the checkout list and the print file pick all of this up by themselves. Test with every spot full, every spot empty, and very long names and words.

### A book for a whole team (`team:true`)

Thank You, Coach has a page for every player, so its length follows the team size (5 to 24). Its layouts, spots, roster cards, title ideas and team prices are all in `assets/team.js`; the example is in `assets/books/thank-you-coach/book.js`. Every coach book ends with the cartoon team (`teampic`) facing the real team photo (`teamphoto`, spot `team`). With no photo that page prints a frame of 7 by 5 inches to tape one in, never an empty box; the photo stays on one page so nobody lands in the fold. In an order, `answers` holds Coach, Team, Sport, Season, Size and Color, and the `words` for player 3 are `n3` (name), `t3` (title), `y3` (how they earned it) and `q3` (what they tell the coach), with the photo in `f3`. A page nobody filled in is left out and a page to sign closes any gap, so the file always has at least 24 pages. The order can't print without a name and a title for each player, a title for the coach, the cover photo and the team picture.

The other coach books share all of that and differ by `kind` in their book.js (`KINDS` in `assets/team.js`): `rules` (Coach's Rules: `t3` is the rule, `y3` how they learned it, `title` the last rule, no photo needed on the cover), `home` (`t3` is what happens at home, `y3` who tells it, `f3` an 8:5 photo) and `story` (a drawn story that needs only the names; `t3` changes a name's line on the list). In the drawn story each gray picture `s3.webp` has a mask `s3-c.webp`; the masked part prints in the team color.

Three class books for a teacher use the same code, for 5 to 30 children: `here` (Everybody's Here: `t3` finishes "I was here when", `y3` is how they answer the roll, and the page says "Here." without it) and `tell` (Can I Tell You Something?: `t3` is what they'd raise a hand to say, `y3` what comes after "Also,") and `again` (Again, Miss Kate: `t3` is what they worked on, `y3` how many tries, `q3` how it went). In an order the teacher's name is still `Coach`, the class is `Team` and the school year is `Season`. No picture is required. The class picture and up to three photos (`p1` to `p3`) get their pages only when they're there, and the last page prints our words if nobody changes them.

### Several books for one person or moment (`set`, `pick`)

Give the books the same `set` in `gifts.js`, and each a `pick` line that says how it differs. Every book's page then shows the others near the top, with the names already typed carried along. The heading for each set is in `SETS` in `assets/site.js`. `draft:true` keeps a book off the whole site until its pictures are in; `?draft=1` shows it.

### Books made of the customer's own answers (`own:true`)

Two Sides of Us works differently: its questions, example answers and pictures live in `assets/books/two-sides/book.js` (Spanish in `assets/es.js`), and `HHBook.spots` in `assets/book.js` turns every answer, caption, photo page and drawing into a spot. There is no `spots` list to write. To give another answers book the same, add `own:true` in `gifts.js` and load `photos.js` before `site.js` on its page; a page type other than `side`, `pair`, `photo`, `art`, `cover` and `back` first needs a line in `HHBook.spots`.

In Two Sides either partner can answer through a private link (`sideBox`, `sidePage` in `site.js`). Nothing is stored: the link that comes back carries the answers after the `#`. They stay sealed on screen, but `HHPhotos.order()` puts them in the order's `words`, so whoever checks the print file does see them.

In My Words (All About Mom, All About Dad) is a child's book about a grown-up: `kidArt:true` in its book.js sends it to `kidSpots` instead. There the questions can be changed too (`q...` keys), a crayon word can go on each photo, and an empty drawing page or handprint page prints as a frame for the child to draw in, never our sample drawing. `opt` spots are left out when empty, `keep` spots keep our words, `must` stops the order. The cover drawing, the answers and the four photos are needed.

Tell Me When You Were Little (Grandpa's Stories) is `tales:true` in its book.js and in `gifts.js` (`taleSpots`). Each chapter is one long text (`s1` to `s6`, up to 1,700 letters, line breaks kept) that `flow()` lays over the chapter's three pages, cutting only between sentences. `t1` is the chapter's title or question, `l1` the line on its own page (empty = the end of the story), `a1` and `p1` the photos, `c1` the words under the second one. Everything may stay empty: a chapter with no story prints its question and lines to write on, a missing opening photo prints the chapter's number, a missing last photo prints lines. Fewer than 3 stories stops the order for a person. `sampleSpreads` pages are shown on the gift page; the start page shows all of them.

In Loving Memory: `memory:true` in its book.js (and `mem:true` in gifts.js) sends it to `memorySpots`. Up to 20 memories (`m1`..`m20`) with their writers (`n1`..`n20`) are dealt out in order over the pages of type `notes`, about two to a page and never more than three. Empty photo pages print as a place to glue in a print, empty words as lines, and fewer than 3 memories stops the order. The count on the first page and the list of names at the back come from the memories themselves. The playful free pages (patterns, name poem, real hero, Lunar New Year cover) are left out for it (`quiet` in site.js).

Print it with the same command, `node make-story-book.mjs order.json out`. The order's `words` and `photos` use the spots' keys (`HHPhotos.order()` on the site gives them), plus `"style":"sketch"` or `"classic"`. Our example answers never print: an answer, caption or photo page left empty stops the order and is listed by name. A drawing or the cover picture may stay.

A sibling book with a page for every child changes length with the family: `pagesBy:{2:40,3:44,4:46,5:48}` in `gifts.js` gives the printed page count for each number of children. Without it the count comes from `priceNote`.

## Made-for-you stories with the family's own photos and words

All About Our Pet, Big Sister, Big Brother and Welcome to the World have `plot:true` in their book.js. `plotSpots` in book.js then makes the spots from the book's own pages: a photo and caption for every photo page (`p<page>`, `c<page>`), the words of every story page (`w<page>`), the cover, and three notes from guests where the book has them (`m1`, `n1` and so on). Words left empty print as our story. A photo left empty prints as an empty frame that says "A place for a photo", so the pages never shift. Page numbers in the keys are spread and side, so do not reorder `sampleSpreads` once orders exist. A page of ours that states something about a real child (The Year You Were) carries `ask:"the question"` and `hint:`; `asks:[…]` does the same for each row of a `stats` page, and `theirs:"…"` on an `art` page swaps our drawing for the family's photo or a place to draw. Nobody can order while one of those questions is unanswered. Books without a way in (`own` or `plot`) are reported as "empty pages" by story-book.html and are not ready to sell.

### Paper for The Illustrator Ran Away

The child draws in this book, so the inside pages have to be **uncoated**. Pencil and crayon don't hold on glossy or silk-coated paper. Ask the printer for an uncoated sheet of about 80 lb text or heavier, order one copy, and draw in it with a pencil and a crayon before the book goes on sale.

### Books that come in several lengths, and books made of notes

- `plan:{"Preschool":[0,3,…],…}` in book.js (Look How Far You've Come) lists the spreads for each choice of `Stage`. Spots on a page that is left out are neither shown nor needed.
- `t:"snap"` is one year on one page: a photo and a question. `yours:[…]` on a story page is what a real family gets in place of our example lines. `needs:"why"` on the cover means the book can't be ordered without a cover photo.
- `memory:true` with `trim:true` (From All of Us) takes up to `most:` signed `unit:"Note"`s and leaves out the note pages it doesn't need, down to 26 pages. `crowd:true` in gifts.js changes the wording from memories of somebody to notes for somebody.
- If the page breaks while printing, make-story-book.mjs now stops and says why, instead of waiting four minutes.
- `edit:{name,note,max}` on a back cover or `qa` page lets the family swap that one line (The Family Epic). `fixed:true` on a cover means it takes no photo. `linesNote` in gifts.js is the sentence above those lines.

How We Got Coach needs its larger drawings to print: pass `img` = the project folder `coach/print-size/how-we-got-coach` (159 ppi inside, 232 on the cover). The print page lays the team's color into each drawing before the PDF is made.

The cover's look (`assets/cover.css`) and its front (`HHSize.front` in `assets/size.js`) are shared with the "How big it is" picture on every book page, so the site shows the cover that prints. The printed size of the books is `TRIM` in `assets/size.js`.

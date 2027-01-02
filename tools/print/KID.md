# The child in the drawings, with their own head

Jian, Dec 28, 2026: "One cropped head can appear on so many pages, without parents uploading too many photos." One photo (`front`, `aim:"head"`) is cut out on the family's own device (`assets/heads.js`) and sits on a drawn child on every page that has `kid`. Code: `kidLay` and the functions around it in `assets/site.js`; first book: `knock-knock` in `assets/gifts.js`.

## A new page

1. Finished picture first. Then an edit of it that only adds the child: a blank white egg for a head (no ears, no hair), one flat light peach for the skin, clothes any child could wear, nothing crossing the egg, everything else unmoved.
2. `python3 tools/print/kid.py plain.png with-child.png out.png x,y` (x, y = a point in the egg). The egg is gone, the skin is a hole, and it prints `kid:[left, top, right, bottom]`.
3. In `gifts.js`: `{img:"free-chair", kid:[67.45,38.18,81.36,55.18]}`, in hundredths of the page, 0 to 200 across a wide picture. A fifth number makes the head bigger or smaller (1.42 is normal). `kidFor:["FrPic","kid-taller"]` shows the head only while that answer has that value.
4. A page where a family may put a whole photo instead: the photo spot has `over:true`, and its frame covers the page.

## The book

- `spots`: the first is `{k:"front", ratio:1, aim:"head", inch:4, must:true}`.
- `face:{src, r, chin, mid, tall, tone, neck}` is the head in our example, already cut (`assets/books/<id>/eg-head.webp`, numbers from `HHHeads.get`).
- `sample.back:{img:"back", kid:[...]}` is the drawn back cover. It prints, and the sample on the site ends with it. The words are `back`. Keep the outer 7.5% empty: it folds around the board.

## Checks

A drawn child without a head stops the print file. Look at every page in print and on a phone, with a short and a long name, a light and a dark skin, wide hair, and a photo where the head becomes an egg (hood, hand in front).

## Hands, big hair and windows
- A hand that is up beside the head must lie in front of big hair. `hands()` in kid.py cuts those arms out as `<picture>-top.webp` and prints their shape; put that in gifts.js as `kidTop:"M..."` next to `kid`. The example script (kid-pages.py of Knock Knock) does both.
- A head in a window: open the glass in the picture and give the page `kidUnder:"#dbedff"` (the color of the sky). The head then lies behind the picture.
- Look at every page with a short-haired and a big-haired head, and a light and a dark one, before showing it.

## Books made of loose pieces (You're Welcome, Do It!)
- `lay()` in kid.py puts a cut-out pose on a finished page and does everything at once: page with holes, `kid`, `kidTop`. `rim=` gives the body a white sticker edge; the head brings its own. `lines()` prints what goes into gifts.js.
- `kids:{"p3":{kid:[...], kidTop:"..."}}` on the book: by picture name, so a page with a changing picture (`{img:"{NewPic}"}`) finds its own numbers. `p17` also serves `p17-6`.
- `bare:"hat g-lilac"` on a scene: the picture without the drawn child, used once the family's own photo `hat` stands there.
- Rebuild: `python3 tools/print/youre-welcome.py <stickers> <nap and row> <out> <px> <font> <poses>`, `python3 tools/print/do-it.py <pieces> <out> <px> <poses>`; everything is in gifts/birthday-new (stickers/, source/youre-welcome/, source/do-it/pc/, pictures/<book>/child/).

## Books whose pages are layers (The Parade)
- `piece()` in kid.py makes one see-through figure per pose. On a scene: `"kid-wave 63 67 55!f1"` = the middle of the head, the soles, how tall, only without the photo `f1`. The numbers of every pose are `kidp` on the book (`lines(KP, 'kidp')` prints them), the files `kid-<pose>.webp` and, for raised hands, `kid-<pose>-top.webp`.
- `kid-{Q1}` takes the pose from the answer (site.js, K and Q of the parade).
- Another shirt color: `recolor=` in piece() (`red()` in parade.py).

Skin color: the drawn arms and hands follow the photo (`kidTone` in `assets/site.js`) until the family picks one of six (Jian, Dec 31). The pick is the answer spot `skin`, 1 to 6, added to every book with the child's head by itself; it wins over the photo on the pages, the cover, the invitation and in print. To tap under the photo on the first step and in "Change these pages".

Several people with their own heads in one book (Mom, You're in Trouble!): `cast` on the book says who is who, `N:{s:""}`, `S:{s:"b"}`, `M:{s:"m"}`. Each has one photo (`front`, `front-b`, `front-m`), one skin answer (`skin`, `skin-b`, `skin-m`), and can get another head on a single page (`front-m-at-7`). Each pose in `kidp` names its person (`who`); `more` adds people to the same drawing (the family in the fort). In `on`, `@23 item` is only for two or three children, a trailing `-` mirrors a pose. A spread or photo spot for some counts only has `n:[1]` or `nn:["2","3"]`. `maxOf` in a scene is how high each head may reach below the words. Scripts that make the pictures and the entry: project folder gifts/case-against-mom/source (gen.py, export.py, hands.py, entry.py, install.py).

One photo of everybody (Jian, Jan 1, 2027): a book with `cast` gets the button "Use one photo of everybody" above its head spots by itself (`oneForAll` in `assets/site.js`). It lists every spot with `aim:"head"` named `front` or `front-<letter>` that is shown for this family, and opens the coach book's window (`assets/team-photo.js`, `kids:true`). A new person needs nothing but their spot, named like the others ("{K4}'s face"), or `who` for another name. Test: `node tools/qc/one-photo.mjs <pictures dir> [kids]`.

Two people over an older finished picture (Dad Is Six, Too): the base picture has no heads, and each person is a see-through sheet as big as the page (`kid-a3k.webp`, `kid-a3g.webp`; `asp` 1 or 2, `foot` 0, height 100), so nothing has to be placed. A pose with `shade:true` shows only the head, turned into a navy shadow: the shadow on the wall gets the family's real hair. `tilt` on a pose lays a head down. `a8-hat 0 100 100` after a pose is a picture on top of the head. Scripts: project folder gifts/same-age-heads (make.py takes the drawn heads off, export.py writes the pictures, install.py the entry).

Something worn on the real hair (The Best Loser in the World): `hat:"ears-{Fav}"` or `hat:"crown"` on a pose puts that picture on the head, as wide as the hair is at the height of the band (`HATS` and `hatOn` in `assets/site.js`). It moves with the head and is never cut by the hair. Test it with very short hair and with braids.

A second, optional photo of the same person: `U:{s:"u"}` in `cast` and a spot `front-u` with its own note. Pages with `who:"U"` show it, and show `front` when the family gives none. It isn't asked for in "one photo of everybody", and it uses the skin answer of `front`.

Full-page sheets on a spread: in print the paper is a little narrower than two squares, so the base picture and the sheets must be stretched the same way (`object-fit:fill`, see `.bk-best-loser` in `assets/style.css`).

A whole cap over the real hair (Grandma's House Thinks I'm Mom): `hat:"cap-{Cap}"` puts a nightcap on top of the head (`HATS.cap`, `isCap`, the cap part of `hatOn` in `assets/site.js`). Hair above the cap's edge is cut away by `capOn`, so nothing sticks out of the knitting; long hair still hangs out below it. Six colors, one picture each, all the same size. Hands or a blanket in front of the face: `kidOver` with `kid-<page>k-top.webp`.

A story that also stands in a treasury without photos (The Big Bedtime Book): the new book keeps its id, the old drawn pictures move to `assets/books/<id>-drawn/`, and the new entry says `drawn:{id,plain,fields,looks}`, plus `more` = what differs on a page (`more:{g1:{lay:"su"}}`, `"g5-r":{up:true}` = the right page's words go to the left page) and `fix` = what differs in a question. `drawnBook()` in `assets/site.js` builds the old drawn version from that for the treasury, with the words of the new one. Its short start goes to `g.drawnQuick`.

A head in a drawn hood (The Goat Who Had a Reason): `hood` on a pose is the opening of the hood, as a clip polygon in hundredths of the sheet. The head is cut along it, so long or wide hair stays inside. The picture has a dark, empty hood with a neck in it. Draw the page with the opening in one flat color (magenta) and the opening comes out by script. Scripts: project folder gifts/goat-heads/scripts (prep.py finds the openings, build.py makes the layers, polys.py has the hand-drawn outlines of the vest and the cat, install.py writes the entry).

Two people in hoods in one picture (The Most Boring Day in the World): one sheet per person (`kid-p3k`, `kid-p3g`), each pose with its own `hood` and `who`. The opening is found by script: `rim.py` follows the bright edge of the hood from the magenta outward, so ears and hair that the picture tool left in the hood go, too. `front-u` is the optional "I don't want to go" face for the first pages. Example heads for a hooded book have no paper edge (`edge.py`), or a white line shows in the hood. Scripts: project folder gifts/boring-heads/scripts.

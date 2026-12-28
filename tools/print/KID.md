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

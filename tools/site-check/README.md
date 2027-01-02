# Weekly website check

Opens the whole site the way a visitor would and lists what is wrong. The books themselves (pictures, story, sizes, print) are checked by `tools/qc/qc.mjs`; send anything of that kind there.

    bash tools/site-check/run.sh /tmp/this-week /mnt/project-files/site-check/last

About twenty minutes. It reads this checkout, so run it on fresh `main`. Reports: `pages/report.md`, `books/report.md`, `speed/report.md` (`.json` has everything, `shots/` has a picture of every page on phone and computer). `NEW` marks what last week's run did not have.

## What it checks

- **Every page** on a phone and a computer, plus 320, 768, 1024 and 1600 pixels wide: loads, no script errors, no missing pictures or broken links, nothing slides sideways, no lone word on a line, buttons that touch or overlap, text cut off, stretched or blurry pictures, boxes that make an iPhone zoom, readable colors, leftover code, the old shop name, delivery promises, ratings we don't have.
- **Added December 27, 2026**: a message cut off inside its box, a page that says shipping is free when it isn't, leftover `{Kid}` in the order steps, shop prices against our own shop (`shop/src/books.json`), and the age buttons on the home page are really pressed. A hidden book with no page yet is left out.
- **The Start button** (choose.html): every occasion, every age and every filter button is tapped. Each must lead to books, start at the top, and Back must go one step back.
- **Every sample book**, hidden ones too, spread by spread, four times: our names on phone and computer, long names, tricky names. Back, Next and Full screen work, pictures load, words stay on the page, arrows stay off the words, the typed name is there and ours is gone.
- **Words over words and words over pictures** (`words.log`): every live book's sample and print pages, on three widths, with long and short names, sibling books with 2 to 5 children. This is `tools/qc/qc.mjs words`, the same test a book has to pass before it goes live. A `STOP` line is a stop: fix it the same day.
- **The big book at the top of the home page** (`covers.log`): `tools/qc/covers.mjs` opens every cover there on two phones and a computer, with our name, a very short and a very long one. It stops on words over a drawing, a label that isn't allowed, another title or picture than the real book has, and old small copies. GitHub runs it on every pull request, too (`covers`).
- **Ordering every live book** to the payment button, picking as many things as the book asks for: no names means no payment, the lines add up, and the total matches the approved prices in `expected.json`. Then the thank-you page.
- **The number of players** in every coach and class book, every number on phone and computer: the list, the message, the pages and the checkout follow it, and names past a smaller number are kept and mentioned.
- **Speed** on a slow phone connection, and whether pages jump while loading.
- **Files**: titles, descriptions, share pictures, shop prices against site prices, mixed file versions, secret keys, the web address file, the search-engine setting.

`expected.json` holds what Jian approved (prices, shipping, shop name). Change it only when he changes the rule. `accepted.json` holds findings we decided to live with, each with a reason and a date.

## What a script can't see

Look at `shots/` yourself, every page, phone first. Things found only by eye so far: a fold down the middle of a single cover, a checkbox floating far from its words, a cover line running over its frame. When the eye finds something a script could have caught, add the check.

## One part only

    node tools/site-check/site-qc.mjs --only orders --ids keys-asleep,our-pet --out /tmp/x

## Blind and keyboard customers: access.mjs

    node tools/site-check/access.mjs [--ids museum,coach-soccer]

Checks that every page of every book on sale has words for its pictures, and orders a few books with the keyboard only. A new story book needs its own list in `assets/pic-words.js`. Without it a screen reader hears nothing about the pictures. run.sh runs it too.

## Before every merge: guard.mjs

    git fetch origin main && node tools/site-check/guard.mjs

Half a second to a few seconds. It compares your checkout with main and says `STOP` when a file lost more than half of its content or is empty, a merge mark is left, a page shows code as text, loads a script twice or asks for one that doesn't exist, version numbers are mixed, or a changed script, stylesheet or data file can't be read. Run it after merging main and before pushing.

GitHub runs the same check on every pull request (`.github/workflows/guard.yml`, the check is called `guard`). Merge only when it is green. A file that is smaller on purpose: `--smaller <file>` here, and a line `Smaller on purpose: <file>` in the pull request's description.

Why: on December 26, 2026 the live site broke twice in one afternoon, once from merge marks on 145 pages and once from an emptied stylesheet.

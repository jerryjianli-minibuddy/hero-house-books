# Cartoon players for the coach books

`assets/players.js` puts a player together from a body (drawn per sport), a head (drawn once, fits every sport) and the team's name as real type on the chest. The head is the child's real one: `assets/heads.js` cuts it out of the photo on the family's own device (`assets/cutout.js`). Until then a blank head with a camera shows where it goes. A family without a photo picks a drawn head. A blank head never prints: `check()` in `assets/team.js` stops the file and names the child.

Arms, legs and neck have one middle tone until somebody picks another one of the six (see "Skin color" below).

The heads in our example are made-up children (`assets/players/faces/`, sizes in `FACES`). Two players stay open there on purpose.

Heads are bigger than life on purpose (Jian, Dec 26: "small body big head"). `BIG()` in `players.js` is how much, 1.5 now; the whole player shrinks with it, so everybody stays as tall as before. The head is drawn over the body, then the hands beside it are drawn once more on top, so raised hands still show. A body with `behind:1` keeps everything behind the head: use it when a bat or a stick would cross the face. After changing `BIG`, look at every pose of every sport, and raise the `inch` of the face photos in `team.js` with it.

## Adding a sport

For hockey use `--red 240` when cutting, or the wooden sticks turn into skin.

For lacrosse and cheer the sheets were prepared first (project files, `coach/players/tools/prep-three-sports.py`): wooden sticks and yellow pom-poms are too close to the skin color, shaded skin has to be one flat color, and small figures are scaled up so that everybody is about 1300 px tall. The upper quarter of the place must be empty, because the team name stands there. A pose with both arms straight out is too wide for a page.

1. Two sheets of three players each, front view, flat mint background, royal blue shirts with nothing on them, light peach skin, a blank egg where the head goes; and one wide picture of the place, no people. The prompts that worked are in the project files, `coach/players/prompts.md`.
2. Cut each sheet: `python3 tools/players/cut.py sheet.png assets/players bk1,bk2,bk3`. It prints one line per player for `BODIES`. Look at every cut player on a dark and a light color: skin, shirt, and no mint left between arm and body.
3. Save the place as `assets/players/<sport>-<place>.webp`, 2816 px wide.
4. In `assets/players.js` add the lines to `BODIES` (`up` = how far a jumping player's feet are off the ground) and the sport to `SPORTS`, spelled as in the order form.
5. Check a team of 5, 12 and 24 in "Thank You, Coach" and "How We Got Coach", on the page and through `tools/print/print.html`.

A sport that isn't in `SPORTS` keeps the older pages, with photos only. One page a player up to 16, two to a page above that.

## Number, changing a head, team size

- The jersey number is optional: answer spot `j` + player number, one or two digits, `HHPlayers.digits` cleans it. `shirt()` puts it under the team name, which moves up and gets smaller. Families can type it on their own page too (`team-link.js`, `shop/src/teams.js`).
- On the screen (`c.own.live`) every head can be tapped, also one with a photo: `.pl-re` with a small camera, opens the photo window with "Take this photo out". Nothing of that prints.
- Player n has the same body in the team picture and on their own page: number n in `pose`, in every team size. The sixth is the catcher or goalie, because Zoe in our example talks about it.
- Skin color (Jian, Dec 31: "people should be able to choose skin color for their stars/characters"): six to choose from for every player, the coach and the assistant coaches, `TONES` in `players.js`. Optional. Nobody chose = the middle one, which never follows the photo (Jian, Dec 30: "Make the skin color neutral so white, black and Asian can all fit, not too white not too dark"). It colors arms, legs, neck and a cartoon head. Answer spots `s0` (coach), `s1`... (players), `sa1`... (assistants), value 1 to 6. To tap in four places: the short list "Skin colors for the coach and the team", each player's card, "Change these pages", and the families' own page (`team-link.js`, `shop/src/teams.js`). The made-up kids in our example have theirs in `FACES` (`skin`).
- Very wide hair makes the head a little smaller (`WIDE`), and the head stands in the middle of its place, off the words and off the trimmed edge (`off` in `album()`). After a new pose, print a team of all wide heads (`g2`) and look.
- The number of players stands under the open book (`HHTeam.count`) and on top of the players' cards (`HHTeam.many`). Both change the same answer, `Size`.

## One book for each sport

Every sport is its own book with its own page in the shop (Jian, Dec 26, 2026: "we should just have one book for each sport"). They all are "Thank You, Coach": `assets/gifts.js` makes them from `thank-you-coach` (look for `like:"thank-you-coach"`), and `assets/books/coach-<sport>/book.js` holds only the words of that sport and calls `HHTeam.sportBook()`. `thank-you-coach` itself is the baseball one. The sport is never asked (`fixed:true`).

A new sport: draw and cut it as above, add its line in `gifts.js`, its `book.js`, its `gifts/<id>.html`, the script tag in `start.html`, `join.html` and `team.html`, the style in `tools/print/print.html`, the id in `shop/src/teams.js` (`BOOKS`), its place on the `coach` shelf and in `assets/advisor.js`. Then `node tools/mockup/sport-cards.mjs <id>` makes its shop picture. Take `draft:true` away when all of that is looked at.

Sports we don't have: the "Request a sport" form on the coach shelf, sent like every other message.

Softball uses the baseball bodies; only those that hold a ball have their own file (`bb7` = `bb6`, `bb11` = `bb9`, `sw` = the coach `cw`, all with yellow balls).

The third sheet (bodies 7 to 9, baseball 8 to 10) was prepared with `coach/players/tools/prep-third-sheets.py` before `cut.py`. Its heads were drawn smaller and its bodies bigger than on the first two sheets, so `px` and `head` in `BODIES` are computed to match them (`post-third-sheets.py`): a `head` that starts above 0 is right.

## Covers, and one face on many pages (Dec 28, 2026)

- The cover is always the drawn one. There is no photo spot for the cover alone any more; a photo saved there earlier becomes the coach's head (`was:"cover"` on `f0`, `use` in `assets/photos.js`; Jian, Dec 30).
- Front: the coach alone with a trophy (`em`, `ew`), a cloth banner with the title, confetti. No players (Jian, Dec 27). A tap there adds the coach's face ("Coach’s photo"). Back: the whole team under a second banner with the coach's own words. Both halves stand on one picture of the sport's place (`front`, `squad` with `half`).
- The title page has the coach with open arms (`fm`, `fw`). Banner and confetti (`banner`, `confetti`, `confetti2` = only the upper pieces, for the back) take the team's color through a mask, like the shirts.
- In print one place picture runs over the whole sheet. Printing needs it larger: `<place>-cover.webp`, 4200 px wide (enlarger in the project files, `pictures-daily/tools/enlarge.py`). A new sport needs one.
- Faces from the same photos are on the note, numbers, team, sign, ride, last and thank-you pages (`album0` in `assets/team.js`). Families give one photo per person.
- The sample shows the book as it is printed: closed front cover, white inside of the cover, every page, white inside of the back, back cover (`mount` in `assets/book.js`).
- The sheets were cut with `coach/players/tools/covers/` in the project files. Look at 5, 12 and 24 players after a change: `squad` with `top` and `low` makes everybody as big as fits between the banner and the ground.

## One team photo for every head

- `assets/team-photo.js` (Jian, Dec 30): the button "Use one team photo" in the roster opens "Who's who?". `HHHeads.team` finds every face, the parent taps a name or types a new one, and each head becomes its own small photo in the player's spot. A head can be replaced later like any photo. Nothing leaves the browser.
- Sharpness: a face needs about 145 photo points to print acceptably (`low:[75,125]` on the spot). An original phone photo of 12 kids has that, one sent through a chat often doesn't; the window says so.
- No round heads in team books (Jian, Dec 30: "the heads, with some cropped, some round, look very disorganized"). `heads.js` always cuts along the outline there (`cutAll`), and what made it hard comes back as `weak`. The parent gets a list of those heads with the reason (`softList` in `team.js`, `WHY` in `photos.js`) and is asked for a clearer photo, cap and all. The order file lists them as warnings. Birthday books follow the same rule since Jan 1, 2027.
- A coach who ended up among the players: "This is a coach, not a player" on the player's card or in "Change these pages" moves photo and words to an assistant coach's place, and the players after them move up (`HHPhotos.move`). A name that begins with "Coach" makes the head a coach in "Who's who?".
- On the book's own page "See your own team in it" (`HHTeam.tryIt`, `HHTeamPhoto.quick`) deals the heads out to players 1, 2, 3 before anybody is named, and one tap says who the coach is. Those heads carry the file name `team-try-N.jpg`: "Who's who?" takes the unnamed ones out again and puts every head where its name is.
- Every head is a player or a coach (Jian, Dec 30): the switch in the window. Up to three more coaches (`AIDES` in `assets/team.js`: `a1` to `a3` = photo, `an#` = name, `ha#` = cartoon head) stand in the back of the team picture, are named with the team and get a line to sign. Without a team photo they are added under "Assistant coaches?" in the roster. After the players they share one page of thanks (`P.aides`, `at#` = what to thank them for; it takes the place of the empty bench page when there is one, else the book grows by two pages). They are never on the covers (Jian, Dec 30: "inside the book, not on covers").
- With more than one coach, `squad` spaces each row by itself: coaches and some kids in the back, the next row in the gaps. Books with one coach keep the old line-up. Look at 5, 10, 14 and 24 players after a change.
- A head that is too small or blurry gets a red "!", and "Not clear? Use a better photo" swaps it right there. The spelling panel lists it again before checkout.

## Change these pages (all books)

- `pageEdit` in `assets/site.js`: the one small "Change" button (`.hb-chg`) in the row with Back and Next lists the headshot, every photo and every word on the open pages. On the order page it also leads back to the earlier steps; on a book's own page it hides where nothing can be changed. Nothing else goes under the book: in full screen every extra line makes the book smaller (Jian, Dec 30). The steps at the top can be tapped too. Nothing is lost, and the book opens again where it was. A new way to mount a book there needs `edit` (`HHBook.mount(..,{edit})` or `bk.edit(edit)`).

The trophy in the coach's hand (`em`, `ew`): the first drawings had the fist only touching the cup (Jian, Dec 30: "The coach is holding the trophy, just the fist touching it"). `coach/players/tools/covers/grip.py` in the project folder took the trophy off and hung it by its handle inside the fist; the old layers are in `coach/players/before-grip/`. After a change to these two: `sport-cards.mjs`, `home-covers.mjs`, `make-small.py`, then `node tools/qc/covers.mjs` must say 0.

## The page with everybody (`note`)

Trading cards on the team's color (`card` in `players.js`, `.tm-deck` in `style.css`); a tall cap looks out over its card. The number of columns is chosen so that no card stands alone in the last row: look at 5, 9, 12, 18 and 24 players after a change.

A player page shows "how they earned it" only when somebody wrote it. A player who tells the coach nothing gets one of 30 different ready lines (`READY` in `team.js`), so no two in a team of 24 are the same.

## Full screen reading

- `openFull` in `assets/motion.js` fills the page and never calls `requestFullscreen`: Chrome would lay its own "exit full screen" message over the book, and a page can't switch that off (Jian, Dec 30). The phone's Back button closes the book.

## Help with a title

`titleHelp` in `team.js` stands under "Their title" on the order page, in "Change these pages", on team.html and on join.html (Jian, Jan 1: "Maybe we need to provide more guidance"). Ideas: `BY` = six for each sport, `KNOWN` = by what the kid is known for; a third part `1` = only outdoors. Kind ones only, never about being bad at the sport. A title another player already has isn't offered. A book can't go to print while a player has no title (`check`).

## Lines for "What they want to tell Coach"

`sayHelp` in `team.js` stands under that box in the same four places (Jian, Jan 2: "let people choose ideas too, this one you need lots, funny ones, emotional ones, etc"). About 210 lines: `LINES` by kind, `SPORTLY` for each sport, `[line,1]` = only outdoors. Rules for new lines are in the comment above `LINES` (a kid's own voice, 130 letters with the coach's name, never one that is in `READY`). A line another player has isn't offered; families can't see each other's, so the check before print warns when two players say the same words. Typed words are kept: "Put my own words back".

## The coach's head under words

`solo(..., up)` in `players.js`: on a page with words above the coach, `up` says how high the figure may stand (hundredths of the page), and a tall head gets a little smaller (Jian, Jan 2: the head covered "There was one left."). `tools/qc/covers.mjs` tries a very tall head on the title page, "always said" and the page before the coach's title. "Draw {Coach}" speaks to the artist on the team (Jian, Jan 2: "ask artist on the team to draw").

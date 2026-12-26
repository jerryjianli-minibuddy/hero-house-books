# Cartoon players for the coach books

`assets/players.js` puts a player together from a body (drawn per sport), a head (drawn once, fits every sport) and the team's name as real type on the chest. When a family adds a photo, `assets/heads.js` cuts the real head out on their own device (`assets/cutout.js`) and it takes the cartoon head's place.

## Adding a sport

1. Two sheets of three players each, front view, flat mint background, royal blue shirts with nothing on them, light peach skin, a blank egg where the head goes; and one wide picture of the place, no people. The prompts that worked are in the project files, `coach/players/prompts.md`.
2. Cut each sheet: `python3 tools/players/cut.py sheet.png assets/players bk1,bk2,bk3`. It prints one line per player for `BODIES`. Look at every cut player on a dark and a light color: skin, shirt, and no mint left between arm and body.
3. Save the place as `assets/players/<sport>-<place>.webp`, 2816 px wide.
4. In `assets/players.js` add the lines to `BODIES` (`up` = how far a jumping player's feet are off the ground) and the sport to `SPORTS`, spelled as in the order form.
5. Check a team of 5, 12 and 24 in "Thank You, Coach" and "How We Got Coach", on the page and through `tools/print/print.html`.

A sport that isn't in `SPORTS` keeps the older pages, with photos only. One page a player up to 16, two to a page above that.

# A few words, made funnier (My First Art Book)

In the art step (`start.html?gift=fridge-gallery`) a parent types a few words about a piece and taps "Make it funnier". `HHCaps.funnier()` in `assets/captions.js` offers their own words first, then three versions at a time. They pick one and can change every letter.

**There is no AI behind it.** The lines are ours, built around the parent's words, which stay word for word. The page never says AI. Words that sound sad or tender (`SOFT`) get gentle lines and no jokes.

Rules for a new line (`FUN` in `captions.js`): the joke is on museums, critics and grown-ups, never on the child or the drawing; no invented facts about the family; English and Spanish; `{Kid}` is the name, `{w}` their words inside a sentence, `{q}` their sentence in quotes. An empty title means their words become the title.

## Turning on real AI later

Jian decided on Dec 23, 2026 to wait with paid AI until the shop takes orders. It then needs a small server that holds the API key (a key in the page could be copied by anyone), a monthly spending cap, a limit per visitor, and a changed privacy line, because the words would leave the device. Send the parent's words with `{Kid}` in place of the name, never the photos. Keep our own lines as the fallback when the server doesn't answer. `versions()` in `assets/site.js` is the one place that asks for them.

Prompt to start from:

> You write captions for a hardcover book of one child's art. A parent gives a few words about a piece. Write three versions, each a title (at most 6 words) and a note (at most 25 words). Dry, warm museum humor. The joke is on critics, museums and grown-ups, never on the child, the drawing or the family. Use only what the parent said: no new facts, names, dates or places. Write {Kid} where the child's name goes. If the words are sad or tender, write no jokes, only something gentle. Answer in the parent's language, as JSON: [{"title":"","note":""}].

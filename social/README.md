# Social pipeline

Makes, checks, schedules and learns from Hero House Books posts each week with no hand work. Jian's only job is a yes on the week (and, once trusted, not even that).

## The weekly loop (run every Sunday by a scheduled Claude task)

1. **Learn.** Pull last week's numbers from Metricool analytics into `results.json` (one row per post per network: reach, likes, comments, saves, shares, link clicks), then `node social/learn.mjs`. That rewrites `scores.json` (weights) and `learnings.md` (what's working, in plain English).
2. **Refill ideas.** Read `learnings.md` and add 4 to 6 new ideas to the bottom of `bank.json`: more of what scores high, one or two brand-new hooks or formats to test, and anything seasonal coming up in the next 6 weeks. Same shape as the existing ideas.
3. **Plan.** `node social/plan.mjs <next Monday>` picks 4 posts. Most slots go to the best-scoring kind of post; one in four goes to the least-tested kind, so the pipeline keeps finding better ideas instead of repeating one winner.
4. **Draw.** `node social/render.mjs social/weeks/<Monday>` draws every slide (1080 x 1350 for Instagram and Facebook) and a Pinterest pin (1000 x 1500), and writes `review.html`.
5. **Check.** `node social/qc.mjs social/weeks/<Monday>` blocks delivery dates, reviews and ratings, talk of the tech, the turned-down reprint promise, giveaways, subscriptions and fake urgency. Then look at every picture: text readable, nothing cut off, sample kids labelled as made up.
6. **Schedule.** Commit and push the week (the pictures then have public URLs on raw.githubusercontent.com), and put each post into Metricool at its slot time: Instagram and Facebook get the carousel, Pinterest gets the pin with its title and description. Add each post to `log.json` with id, date, pillar, hook, format and gift.
7. **Report.** One short message to Jian: the week's posts (link to `review.html`), the top learning, and anything that needs his yes.

Until Jian says the weekly posts can go out on their own, step 6 sends posts for his review instead of scheduling them live.

## Files

| File | What it is |
| --- | --- |
| `config.json` | Handle, link, Metricool brand, networks, days and time, sizes, and the banned-phrase rules |
| `bank.json` | Post ideas waiting to be used, with captions, Pinterest text, hashtags and slides |
| `card.html` | The card designer: brand colors, Fraunces headings, 6 layouts (quote, hero, photo, image, tips, before and after) |
| `plan.mjs` | Picks the week's posts |
| `render.mjs` | Draws them; `spread:<gift>:<n>` screenshots sample spread n from the live gift page, so posts always match the site |
| `qc.mjs` | Rule checks before anything goes out |
| `learn.mjs` | Turns results into weights and `learnings.md` |
| `log.json`, `results.json` | What went out, and how it did |
| `weeks/<Monday>/` | That week's plan, pictures and review sheet |

## Slide layouts

- `quote`: big headline on a color (`bg`: cream, green, night, red, sun, paper), optional handwritten line (`hand`)
- `hero`: product photo on top, words below
- `photo`: full-bleed photo with words over it
- `image`: headline above a picture, usually a sample spread
- `tips`: numbered list
- `ba`: before and after of the art clean-up, run live on a messy photo with the site's own `artfix.js`

## Pillars and hooks

Pillars: **show** (inside the books), **feel** (relatable parent moments), **help** (tips worth saving), **moment** (holidays and milestones), **craft** (how we make them, why to trust us).
Hooks being tested: relatable, how-to, show-inside, funny, story, before-after, seasonal, trust, gift-idea, intro. Add new ones freely; `plan.mjs` gives untested ones a turn.

## Rules that never bend

- No delivery or arrive-by dates, no "in time for". For holidays, the free reveal card is given on the day and the book follows.
- No reviews, ratings, review counts or invented customers. Sample kids are labelled as made up.
- Sell the feeling, not the tech.
- No giveaways, free books for creators, paid ads or boosts without Jian's yes.
- Run `npm i playwright` (or have it installed globally) before `render.mjs`.

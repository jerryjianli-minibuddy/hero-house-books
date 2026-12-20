# Site health check

`node tools/check/site-check.mjs` serves the repo at `/hero-house-books/`, opens every page on a desktop and a phone screen, and lists:

- script errors and pages that fail to load
- missing files, broken images and broken links between pages
- pages that scroll sideways on a phone
- words the shop's rules forbid: delivery or arrive-by dates, review counts and star ratings, denied promises

Exit code 1 means it found something. `--json out.json` saves the list; `--shots dir` saves a screenshot of every page.

The daily improvement loop runs it before building anything. It needs Node and Playwright with Chromium.

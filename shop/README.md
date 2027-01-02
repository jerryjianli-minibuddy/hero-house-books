# The shop that takes orders

The site stays the plain files in this repository. This folder adds the part that takes an order: Cloudflare serves the files and runs a small service at `/api/`, Stripe takes the payment on its own page. No monthly fee for either to start.

**GitHub Pages is untouched by all of this.** `assets/site.js` only behaves like a shop when `window.HHShop` is set, and only `build.mjs` sets it, in `dist/`.

## How an order goes

1. The customer makes a book as today. Photos stay in their browser, also for books waiting in the cart.
2. "Continue to payment" sends the names, words and photos to us, then opens Stripe. The service works out the price itself; the browser's number is never charged. Photos are redrawn as plain JPEGs first, so the place and time they were taken are gone.
3. Stripe tells us it's paid. If that message gets lost, the customer's page and the daily job ask Stripe themselves. The order shows on `orders.html`.
4. Claude runs `orders.mjs pull`, `make`, looks at every page, then `proof`. The customer gets their page with the real print pages, and the print files go into the private storage with them.
5. The customer says yes or asks for a change. **Nothing can be marked as printing without a yes to exactly those pages.** There is no timer.
6. Jian opens the order on `orders.html`, sees the printer's price and approves. The shop sends one print order for each box to RPI, which fetches the files at private addresses that can't be guessed, open one file each, and end after 7 days or when the order ships.
7. RPI's news moves the order on to shipped, with the tracking links. Without RPI's key, `orders.mjs links`, `printing` and `shipped` do steps 6 and 7 by hand.

| | |
|---|---|
| `config.json` | the books on sale, which extras, shipping and the extra-book discount. The build stops if they differ from the site's. |
| `build.mjs demo` / `live` | makes `dist/` and `src/books.json` (prices, from `assets/gifts.js`). `live` refuses to build while any page still talks about a test site. |
| `seo.mjs` | what search engines and AI assistants read: the words of every book in the page itself, and in the live shop the sitemap, product data and product list. Only books in `sell` and pages in `find` (config.json) can be found; everything else stays hidden. Check: `node test/seo.mjs`. |
| `src/` | the service. `price.js`, `tax.js`, `money.js`, `desk.js`, `stripe.js`, `rpi.js`, `owner.js`, `mail.js`, `worker.js` |
| `pages/` | the cart, the customer's order page and `orders.html` |
| `orders.mjs` | Claude's side of an order. Needs `SHOP_URL` and `SHOP_KEY` in the environment |

## The orders page and the printer

`orders.html` is for Jian: every order with its next step, addresses, the price at the printer, emails to send, messages. The password is the secret `OWNER_KEY` (12 letters or more, made up by Jian). It stays signed in for 30 days on that device; changing the secret signs every device out. `ADMIN_KEY` is for `orders.mjs`. It opens the same data, but **only the password can approve or cancel a print**, because RPI's terms ask for a person's approval of every order a machine sends.

- `src/rpi.js` sends only an order whose customer said yes, with the files that came with exactly those pages, at the price Jian saw. Each box and try has its own number (`CB-XXXXXXXX-box-try`, with a `t` in the demo shop) that RPI takes once, so two taps print once.
- RPI has one address for tests and real printing; the credential decides. It is made in RPI's dashboard (Developer Tools > API Keys, switch on Sandbox or Production, permissions Orders read and write) and has two parts. The demo shop reads only `RPI_TEST_ID` and `RPI_TEST_SECRET`, the live shop only `RPI_ID` and `RPI_SECRET`. The names keep a real print out of the demo shop, so never put the Production credential under the test names. `orders.mjs keys` checks it.
- RPI's messages are not believed: they only make the shop ask RPI. The daily job asks too.
- RPI gets our own email address, and the order number instead of the title, which has the child's name.
- An address can be changed there until the order is at the printer.
- Stripe: the demo shop uses its sandbox once `STRIPE_KEY` starts with `sk_test_`; until then the payment is pretend. `orders.mjs stripe` checks the key and tells Stripe where to report. In the demo shop `STRIPE_HOOK` isn't needed.

Tests: `node test/printer.mjs`, and `node test/whole.mjs` for one order through every step in a browser (its first lines say how).

## Sales tax, refunds, and what needs a person

The buyer's address is asked in the cart, not on Stripe's page, because the tax depends on it. `src/tax.js` works out the tax of each box from where that box goes and hands Stripe one rate for each line, so Stripe Tax (0.5% of every sale) isn't used.

- On when `TAX` is `on`. Only states in `tax.states` of `config.json` are charged: California, 7.25%. Below $500,000 a year a California seller adds district tax only in the districts where the business sits: put the city and county with their full rates in `tax.home` or the variable `TAX_HOME`, like `{"city":"Fresno","city_rate":0.0835,"county":"Fresno","county_rate":0.07975}`. A live shop with `TAX` on and no home takes no orders. `"districts":"all"` charges the full rate of every address. A tax adviser should confirm this once.
- The rate comes from the state's own lookup (CDTFA), which gets street, city and ZIP, no name. If it is down, the state rate is charged and the sale goes on.
- Shipping isn't taxed as long as it is its own line and not above what the printer charges for it. What is above shows in the report. Never call it "handling".
- `src/money.js`: refunds (only the owner's sign-in, the button shows the exact amount first; refunds made in Stripe are picked up too) and the report by month, quarter or year with the lines of the California return, and a spreadsheet file. The tax of each box stays with the order after the family's things are deleted.
- `src/desk.js`: the "Needs you" list: alerts (a dispute with its deadline, a failed print, a server error), orders that wait too long, emails to send by hand with reminders, photo storage, and the pause switch.
- A disputed payment, or one Stripe warns about, puts the order on hold: nothing prints until the owner releases it.
- "Send this box again" on a shipped order makes a new print of that box for free, after the price is approved like any other.
- `order.html` without a link asks for the order number and email (`POST /api/find`, ten tries an hour). An order whose parents add the photo can't be opened that way.

Tests: `node test/money.mjs`.

## The account

Behind the icon in the header is `account.html`: sign in with Google, past orders, log out, delete the account (`src/account.js`, `migrations/0004_accounts.sql`, `node test/account.mjs`). Nobody needs one to buy. It holds Google's number for the person, their email and first name; books that aren't ordered stay on the device, and nothing about a child is copied into it. An order belongs to an account when it was made while signed in, was paid with the same email, or was added from the device it was made on. Unused accounts go after two years.

It is on once the Worker has two secrets, `GOOGLE_ID` and `GOOGLE_SECRET`. Until then the demo shop shows a pretend sign-in. In Google's console (Google Auth Platform > Clients > Web application) the redirect address is `<shop address>/api/account/back`, one line for the test shop and one for chimneybooks.com. The app asks only for `openid email profile`, which needs no review by Google. Google shows the support email to everybody who signs in, so it has to be hi@chimneybooks.com, never a private address. **Set both before `build.mjs live`**, or the icon leads to a page that says signing in isn't ready.

## The email list and $10 off a first order

Joining the email list takes `first_off` (config.json) off a first order: `src/first.js`, `pages/assets/first.js`, `migrations/0007_list.sql`. The box is on the home page (`build.mjs` puts it where the plain test site has its reminder box) and in the cart. Nobody types a code: the cart keeps one that is worked out from the email address, so joining works before the shop can send emails.

- The order is paid under the address that joined: Stripe's page shows it and can't change it. An address that has paid for an order before is refused, also when it is written with dots or a +. Refunded orders don't count.
- It comes off the dearest book, after the $5 for extra books. Free shipping goes by the price before it. Stripe's own code field is off for such an order.
- `orders.html` > Email list has everybody who joined and a file with each person's own unsubscribe link (`leave.html`). By law every email to the list needs that link and the shop's postal address. Whoever unsubscribes is off the list at once and deleted after 30 days.

## Extra books, and the coach and teacher bundle

Every book after the first is `extra_off` less. Coach, class and farewell books have `bundle` instead once there are 5 in one order: $6 off each, from 10 books $7 off each, the first one too (Jian, Jan 1, 2027). Both stand in `assets/gifts.js` (`EXTRA_OFF`, `BUNDLE`) and in `config.json`, and the build stops if they differ. `families` says whether family copies count as books of the bundle; while it is false they keep their own prices (`bulk` in gifts.js).

## Sales and birthday codes

The sales are `sales` in `config.json`, with first and last day, Pacific time. They start and end by themselves; to drop or move one, change its line. `sale_from` is the lowest price a sale touches. Coach, class and farewell books stay out (`team` or `crowd` in gifts.js). Next year's sales need new lines.

- One offer for each order, the one that takes off the most: the sale of the day, $10 off a first order, or a birthday code (`src/offers.js`, the same in `HHFirst.offers`). A code that wasn't used stays good. The $5 off extra books and the coach and teacher bundle always count.
- Free shipping goes by the regular price. An order keeps the offer it was started with.
- `pages/assets/sale.js` lowers the prices in `HHGifts` once, and `was` keeps the regular one, so every page shows the sale. No crossed-out prices.
- See a sale early, in the demo shop only: `index.html?day=2027-04-13`. It stays until the tab closes or `?day=off`.
- Birthday codes: who joins the list can name up to four birthday months. The daily job makes a code for this month and the next, `birthday_off` percent, once, until that month ends. They wait under `orders.html` > Email list, with a link that puts the code in the cart, until somebody says they were sent. Nothing is emailed by itself yet.
- Keep sale days few: California (B&P 17501) wants the regular price to be the usual one in the last three months. `test/sales.mjs` stops at more than 15 sale days in any 90.

Tests: `node test/sales.mjs`, and `CODE=<a code> node test/sales-browser.mjs /tmp/s` while dev runs.

Tests for the email list: `node test/first.mjs`, and `node test/first-browser.mjs /tmp/f` while dev runs.

## A copy for another address

With two or more copies of a book, the customer can send some of them to other addresses (`send` on the book, checked in `src/send.js`). Each address is one more box and one more shipping (`ship` in `config.json`), also when the order ships free; two books for the same address count once. The address is typed in our own cart, because Stripe's page asks for only one. It shows on the customer's order page and on `orders.html`, and `orders.mjs pull` writes `boxes.txt`: which copies go in which box. Order one shipment per box, and give `shipped` one tracking link for each. Extra addresses are deleted with the photos. Stripe Tax works out the tax from the buyer's address only: ask whoever does the taxes before `TAX` goes on.

## A gift for somebody else's child

A birthday book can be ordered without a photo (`start.html?gift=<id>&ask=1`, `assets/gift-link.js`). Such a book carries `ask:{from}`. After paying, the order's page shows a link for the parents (`gift.html`), and `src/gifts.js` takes in what they send.

- The link's key is made from the order number and the place of the book in the order. It opens that one book, and shows no price, address or other book.
- The parents can change names, words and photos. The book, the copies and the addresses stay as the giver paid for them.
- They send once. After that, changes go through the giver's look at the pages.
- Until the photo is in, `orders.mjs pull`, the page pictures and every status change stop, and the order list says it is waiting.

A baby shower gift (`unborn:true` on the book, First Everything) goes one step further: the giver types only their own name, the order carries an empty `Kid`, and an empty name is how the order page and the first email know to offer the card for the shower (`card.html`, `assets/shower-card.js`) instead of a photo request. The parents type the name with the photo; without it the book can't be sent in.

## One link for the whole team

The coach and class books can be filled in by many families. `src/teams.js` keeps the pages until the book is ordered; the pages people see are `join.html` and `team.html` in the site's own files (`assets/team-link.js`). On the plain test site `assets/team-demo.js` answers the same calls inside one browser.

- Three keys, none of them stored: the join link, the team parent's own, and one per family page. Families see first names and who is in, nothing else.
- "Put them in the book" copies names, words and photos into the order on the team parent's device, so an order is sent, checked and printed like any other. Continuing to payment stops if a family changed something since, and closes the link.
- A daily job deletes a team 60 days after its last change. The number is also written in `join.html`'s texts.
- The books that can be shared, and the most pages each holds, are at the top of `src/teams.js`.

## Photos and privacy

Private storage, readable only through the service: the customer's own link opens their pages, the shop key opens photos. The link's secret sits after `#`. A daily job deletes unpaid orders with their photos after a day (later only while a payment page is still open), and photos, words and pages 60 days after shipping (30 after a refund). Print files go 30 days after shipping, or 7 when more than half of the free storage is used. The addresses of extra copies stay until 180 days after the payment, to answer a dispute. The sale itself (name, address, amount, tax) stays for the books. New orders with photos are refused before the free 10 GB are full. `orders.html` can delete a family's photos at once when they ask. Copies pulled to `/mnt/project-files/orders/` are not covered by that job: `orders.mjs list` deletes the folders of shipped and refunded orders, so run it after each order ships.

These numbers are also written in `help.html` by `build.mjs` and in the privacy policy, `pages/privacy.html` (approved by Jian, Jan 1, 2027). Change all of them together, with the date at the top of the policy. The policy also names everybody who gets customers' data: a new service goes in there first. `build.mjs live` needs the legal name and address of the business in `legal` (config.json).

It says photos are used for nothing but the book. Claude opens them while laying out the pages, so "Help improve our AI models" has to be off in the privacy settings of the Claude account that does it.

## Try it

    npm install
    printf 'ORDER_KEY=any-long-text\nADMIN_KEY=test-admin-key\n' > .dev.vars
    npx wrangler d1 migrations apply chimney-orders --local
    npm run dev                       # http://localhost:8787
    npm test                          # the service, with a pretend Stripe
    node test/browser.mjs /tmp/t      # a whole order on a phone, while dev runs
    node test/left.mjs /tmp/l         # what is still missing is listed above the button, and every line leads to its spot
    node test/next.mjs /tmp/n         # "Who's next?": after a birthday book, the next child's by age, $5 off
    node test/address.mjs /tmp/a      # a copy for another address, phone and computer
    SHOP=https://chimney-books.chimneybooks.workers.dev node test/browser.mjs /tmp/t   # the same on the test shop
    node test/browser3.mjs /tmp/g knock-knock   # a gift without a photo, the giver and the parents; add `desktop` for a computer
    node test/books.mjs /tmp/b knock-knock coach-soccer   # any book on sale, every question and photo filled in, up to paid; then orders.mjs pull and make. PLAYERS=24 for a big team, LINK=1 for the families' shared link

## Opening for real (each line needs Jian's yes)

1. Done Dec 27, 2026, in demo mode: Cloudflare account, database `chimney-orders`, private storage `chimney-order-files`, and the test shop at https://chimney-books.chimneybooks.workers.dev. Cloudflare builds it from this repository when something in `shop/` changes; start a build by hand after other changes (folder `shop`, build `node build.mjs demo`, deploy `npx wrangler deploy`). New files in `migrations/` are not applied by that build: run them on the database first.
2. Secrets with `wrangler secret put`: `ORDER_KEY` and `ADMIN_KEY` (long and random), `OWNER_KEY`, `RPI_ID`, `RPI_SECRET`, `STRIPE_KEY`, `STRIPE_HOOK`, `TURNSTILE_KEY`, `OWNER_MAIL`. Never in a file. Changing `ORDER_KEY` breaks every customer's link.
3. Stripe in test mode first, with `MODE` still pointing at a test address. The webhook goes to `/api/stripe/hook` for `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `charge.refunded`, `charge.dispute.created`, `charge.dispute.closed` and `radar.early_fraud_warning.created`.
4. `TAX` to `on` and the home address in `tax.home` once there is a seller's permit. Not before: tax may only be collected with a permit.
5. Emails: `EMAIL` binding (`send_email` in `wrangler.jsonc`), `MAIL_FROM` (an address at chimneybooks.com), and the secret `OWNER_MAIL`, verified in Cloudflare as a destination address. `CUSTOMER_MAIL` to `on` needs Cloudflare's $5 plan; without it `orders.html` shows each email to send by hand.
6. "Message us" (`contact.html`, `src/messages.js`): needs step 5, or the live shop refuses messages. Make a free Turnstile widget for the check that a person is writing, with `TURNSTILE_SITE` in `vars` and `TURNSTILE_KEY` as a secret. Messages also show at the end of `orders.html`; unsent ones are emailed again daily and all are deleted after 90 days (the number is also in `contact.html`).
7. `MODE` to `live`, `SITE` to `https://chimneybooks.com`, `node build.mjs live`, deploy, then move the address.
8. Being found: in Cloudflare's AI Crawl Control nothing may be blocked for Search. In Google Search Console and Bing Webmaster Tools, prove the address (a DNS record) and hand in `https://chimneybooks.com/sitemap.xml`. In Google Merchant Center, add `https://chimneybooks.com/products.xml` as a daily product file. OpenAI has a form for shops at chatgpt.com/merchants. The accounts are Jian's to open.

The refund rules customers see are in `help.html#changes` (approved by Jian, Dec 25, 2026). By hand for now: cancel and refund an order whose pages nobody has answered for 30 days, and send store credit as a Stripe code for $5 or $10.

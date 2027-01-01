# Chimney Books on Shopify

Everything the real store needs lives here and on the `shopify-theme` branch, so moving into a new Shopify store is a theme upload and one product import. Nothing here needs a Shopify account until move day.

## What's here

| Where | What |
|---|---|
| branch `shopify-theme` | The full store theme (built on Shopify's free Dawn theme). My First Art Book is the lead on the homepage. Product pages use taps for every choice; only names are typed. |
| `shopify/hero-house-theme.zip` | The same theme as one file, for Online Store > Themes > Add theme > Upload zip file. Rebuild it with `shopify/make-theme-zip.sh`. |
| `shopify/products.csv` | All 14 products (13 books and the art calendar) with prices, editions, photos, SEO text and the Books and Calendars collections. Rebuild it with `python3 shopify/make-csv.py`. |
| `shopify/products.json` | The same products in Shopify's API format (source for the CSV). |
| `shopify/images/` | Product photos the import pulls in (public links to this repo). |
| `shopify/policies/` | Refund and shipping policies, plus a privacy note. No delivery dates anywhere. |

## Move day, in order

1. **Make the Shopify account** (free trial: 3 days free, then $1 a month for 3 months, then Basic at $39 a month, or $29 a month billed yearly, per shopify.com/pricing on Dec 20, 2026). Use the free myshopify address. No domain yet.
2. **Theme:** Online Store > Themes > Add theme > Upload zip file > `hero-house-theme.zip` > Publish. (Or Connect from GitHub, repo `hero-house-books`, branch `shopify-theme`, which keeps the store in sync with GitHub. That branch still says "Second book half off" in three places, in `sections/header-group.json` and `templates/index.json`; the zip is already corrected.)
3. **Products:** Products > Import > `products.csv`. This also makes the Books and Calendars collections.
4. **Menus:** Main menu: Home, Books (`/collections/books`), Art Calendar (`/products/art-calendar`), Contact. Footer menu: Refund policy, Shipping policy, Privacy policy, Contact.
5. **Policies:** Settings > Policies: paste `refund-policy.md` and `shipping-policy.md`; let Shopify make privacy and terms, then add `privacy-note.md` to privacy. The same words are on `help.html`; change both together.
6. **Shipping:** Settings > Shipping: US only; free shipping on orders $69 and up; a flat $6.90 rate below that (Jian, Dec 26).
7. **$10 off every extra book:** three automatic discounts of the type Amount off products, on Books, a fixed amount taken once per order: $10 off with at least 2 books, $20 off with at least 3, $30 off with at least 4. Don't let them combine with each other, so only the biggest one counts. Check it with a cart of 1, 2, 3 and 4 books: at $47.99 a book that is $47.99, $85.98, $123.97 and $161.96 before shipping. Leave the coach books and the three class books for a teacher (Thank You, Coach, Coach's Rules, How We Got Coach, Coach, You Should See Them at Home, Everybody's Here, Can I Tell You Something? and Again, Miss Kate) out of this one, or their team price is taken off twice. Each gets its own automatic discounts on the "Family copy" variant: $29.99 each for 1 to 4, $27.99 each for 5 to 9, $24.99 each for 10 or more (How We Got Coach: $29.50, $27 and $25).
8. **Payments:** Settings > Payments > Shopify Payments (needs the owner's bank account and tax details).
9. **Before opening:** place one test order with Shopify's test payment mode and check the names and taps show on the order.

## How ordering works

- Every product page shows the choices from `snippets/hh-fields.liquid` (made from the test site's `assets/gifts.js`). Short lists and small number ranges are tap buttons; names are short text boxes. All of them ride along on the order as line item properties, so each order already says who the book is for.
- Photos come after checkout: the order email links to the upload and preview page. Nothing prints until the buyer approves every page.
- To change a product's choices, edit `snippets/hh-fields.liquid` on the theme branch.

## Not built yet (needs the live store or an app)

Voice add-on, bilingual edition, +8 pages, wall print, gift reveal card, class book family copies, and the post-purchase offer. These are on the test site and come over once the store has accounts and apps.

**Chipping in:** the site works out each share and writes the message, and the organizer collects the money and places one order. For a link where each person pays their own share, the store has to be open with payments on, plus a group-payment app or a small page of ours that holds a running total for one order, and a rule for what happens if the total isn't reached (the organizer pays the rest, or everyone is refunded). Pick that app and its fees before promising the link on the site.

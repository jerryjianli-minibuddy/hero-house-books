# Custom book orders

A custom order is one of our story books with every picture drawn again for one child. At launch there is no image API: the pictures are made with Jian's own Gemini accounts or Higgsfield, the parent sees a private preview link before anything prints, and the print files come from the same page code as the site.

## What Jian does

1. **Start it.** In the Hero House project, write: `Custom order: <book>, <the answers>, <how the child looks or attach the photos>`. That is the only step that starts a book.
2. **Look it over.** Claude posts the contact sheet (every picture on one page) and the preview link. Say yes, or say what to redraw.
3. **Send the link.** Claude writes the message (`preview/message.txt`). Jian sends it from his own email or phone. Claude never contacts a customer.
4. **Pass on the answer.** When the parent replies "Approve HH-…" or "Change HH-…: …", paste the reply into the project. Claude makes the print files, or redraws and sends a new link.

## What Claude does (the runbook)

All commands are `python3 tools/custom/hh.py <step>` from the repository. Orders live in `/mnt/project-files/orders/<id>/`, never in the repository.

| Step | Command | Notes |
|---|---|---|
| 1. Order | `new <book> Kid=Theo Pal=June ... [--photo f] [--contact x]` | Checks every answer against the book's form. Prints the order id. |
| 2. Look | `look <id> "<description>"` | Look at the photos and write the child: age, skin, face shape, hair (color, texture, length), eyes, eyebrows, glasses, anything a parent would check first. **The photos are deleted right after.** They never go to Gemini or Higgsfield (see Privacy). |
| 3. Draw | message the thread "Make book pictures every day" with the order id | It follows `BRIEF.md`: the book's own prompts, this child instead of the stock hero, same tool for the whole book, sheet first, then the worst moment and the cover. Pictures land in `pictures/` as PNG. |
| 3b. Enlarge | `enlarge <id>` | Only when check says a picture is too small to print (Gemini's screen copies are 1024 to 1408 px). Free 4x enlarger (Real-ESRGAN on the CPU, `pictures-daily/tools/enlarge.py`): copies go to `pictures/big/`, originals stay, and check and print use the copies. About 4 minutes a picture, so start it and come back. Setup once per machine: `pip install ncnn`, and the `models` folder of `realesrgan-ncnn-vulkan-20220424-ubuntu.zip` from github.com/xinntao/Real-ESRGAN/releases/tag/v0.2.5.0 in `~/up/model/models`. |
| 4. Check | `check <id>` | Every picture there, right shape, big enough to print; a contact sheet; a test print with the real layout. Then **look** at `check/contact-sheet.jpg`: same child on every page, same glasses and hair, no letters, no extra fingers, no face in the fold. Redraw anything that fails, then check again. |
| 5. Jian | post the contact sheet to Jian | Wait for his yes. |
| 6. Preview | `preview <id> --publish` | Encrypts the book and puts it online; prints the link and the message for Jian to send. |
| 7. Answer | `approve <id>` or `change <id> "<what they asked>"` | One round of changes is free; a second needs Jian. After a change: redraw only those pages, check, preview again (the old link stops working). |
| 8. Print | `print <id>` | The printer's PDFs in `print/`. Stops if anything would print badly. |
| 8b. Reading | `python3 tools/listen/listen.py make <order>/print`, then `publish` | The voice that plays when a family scans the code on page 1. Hear the names before publishing. See `tools/listen/README.md`. |
| 9. Finish | `finish <id>` | After the PDFs go to the printer: deletes the pictures, the brief, and the preview (online too). Keeps `order.json` and the PDFs for a reprint. |

`status` lists every order and its next step. A run that skips a step is refused (`preview` before a passed check, `print` before approve).

Books that can be ordered this way are in `books.json` (the book's prompt file, who the hero is in it, what clothes stay, how the hair shows). Add a book there once its prompts have passed review.

## The private link

- The preview is the real book (same page code as the site and the print files), with the page turns, at screen size only.
- The file is encrypted with AES-GCM and a new random key for every preview. It sits on the repository's `previews` branch, which is public, but the key is only in the link after `#`. Browsers never send that part to any server, and the page removes it from the address bar as soon as it opens. Without the link the file is random bytes.
- The file name is random too (96 bits), so a link can't be guessed. The page is `noindex`.
- The `previews` branch keeps no history: every publish replaces it with one commit that holds only the live previews. `finish` takes a book's preview off, and GitHub's cache lets go of it within 5 minutes.
- The parent answers by email or text. Set `reply_to` in `config.json` to the shop's email address (or phone number) once there is one; until then the page shows the message to copy into a reply.

## Privacy

- Parents' photos stay in the project's private folder for minutes: Claude writes the look, then `look` deletes them.
- Only the written description goes to the picture tools. Gemini (personal accounts) may use chats to train its models unless chat activity is off, and human reviewers can keep chats for up to 3 years. Higgsfield's terms let it train on uploads until they're deleted. A child's photo should go to neither.
- So the pictures are drawn from words, not traced from a photo. They will look like the child (skin, hair, glasses, face shape), not like a portrait. Say so on the order page.
- Both tools allow commercial use of what they make (Higgsfield terms 4.4; Google doesn't claim ownership of outputs). Both require consent for real people's likeness, which the order page's guardian consent covers.

## Time and pictures per book

Measured Dec 22, 2026 on The Best Loser (18 printed pictures plus the character sheet = 19, before retries):

| Step | Time |
|---|---|
| new + look | under a minute (plus Claude reading the photos) |
| drawing | 1 to 2 minutes a picture in Gemini, first try for the sheet and p16, 3 tries for the cover when Google was busy (test order HH-4H4JA): about 30 to 45 minutes for 19 pictures plus redraws. Gemini's daily limit allows about 2 books per Google account a day. |
| enlarge (if the copies are small) | about 4 minutes a picture on a cloud machine, so about 75 minutes for a book, unattended |
| check (with test print) | about 25 seconds |
| preview | a few seconds; 3.5 MB for the parent to load |
| print | about 25 seconds; 70 MB interior PDF |

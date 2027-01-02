#!/bin/bash
# The whole weekly check: two halves side by side, then the words test, then speed on its own so the numbers are fair.
# Usage: bash tools/site-check/run.sh OUTFOLDER [LAST_WEEK_FOLDER]
cd "$(dirname "$0")/../.." || exit 1
OUT="${1:-/tmp/qc}"
LAST="${2:-/tmp/no-earlier-run}"
DEPS="${QC_DEPS:-/tmp/qc-deps}"
mkdir -p "$OUT" "$DEPS"
test -f "$DEPS/node_modules/axe-core/axe.min.js" || npm install --silent --prefix "$DEPS" axe-core@4
export NODE_PATH="$(npm root -g)"
AXE="$DEPS/node_modules/axe-core/axe.min.js"
node tools/site-check/site-qc.mjs --only files,pages,pick --workers 3 --axe "$AXE" --out "$OUT/pages" --previous "$LAST/pages/report.json" > "$OUT/pages.log" 2>&1 &
A=$!
node tools/site-check/site-qc.mjs --only books,orders --workers 4 --out "$OUT/books" --previous "$LAST/books/report.json" > "$OUT/books.log" 2>&1 &
B=$!
wait $A
wait $B
# every live book, website and print pages: words over words, with 2 to 5 children and long and short names
node tools/qc/qc.mjs words --live --shots "$OUT/words" > "$OUT/words.log" 2>&1
# the big book at the top of the home page: words over a drawing, leftover labels, covers that no longer match the book
node tools/qc/covers.mjs --shots "$OUT/covers" > "$OUT/covers.log" 2>&1
node tools/site-check/site-qc.mjs --only speed --out "$OUT/speed" --previous "$LAST/speed/report.json" > "$OUT/speed.log" 2>&1
# words for the pictures, and orders with the keyboard only
node tools/site-check/access.mjs > "$OUT/access.log" 2>&1
cat "$OUT/pages.log" "$OUT/access.log" "$OUT/books.log" "$OUT/words.log" "$OUT/covers.log" "$OUT/speed.log"

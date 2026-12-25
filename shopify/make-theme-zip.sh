#!/bin/sh
# Builds shopify/hero-house-theme.zip from the shopify-theme branch, theme folders at the zip's root.
set -e
cd "$(dirname "$0")/.."
rm -f shopify/hero-house-theme.zip
T=$(mktemp -d)
git archive shopify-theme | tar -x -C "$T"
# The offer changed on Dec 24. Drop these lines once the branch itself says it.
sed -i -e 's/Second book half off/$10 off every extra book/' -e 's/Extra books in the same order are half off\./Every extra book in the same order is $10 off./' "$T/sections/header-group.json" "$T/templates/index.json"
# The branch was made under the old shop name, so the new name goes in here.
grep -rlI "Hero House" "$T" | xargs sed -i -e "s/Hero House Books/Chimney Books/g" -e "s/Hero House/Chimney Books/g"
(cd "$T" && zip -qr - .) > shopify/hero-house-theme.zip
rm -rf "$T"
echo "made shopify/hero-house-theme.zip"

#!/bin/sh
# Builds shopify/hero-house-theme.zip from the shopify-theme branch, theme folders at the zip's root.
set -e
cd "$(dirname "$0")/.."
rm -f shopify/hero-house-theme.zip
git archive --format=zip -o shopify/hero-house-theme.zip shopify-theme
echo "made shopify/hero-house-theme.zip"

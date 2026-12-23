#!/bin/sh
# Joins src/*.js in order, bundles three.js, inlines the fonts → dist/stillwater.html
set -e
cd "$(dirname "$0")"
mkdir -p build dist
cat src/*.js > build/game.js
npx esbuild build/game.js --bundle --minify-syntax --minify-whitespace --format=iife --target=es2020 --legal-comments=none --log-level=warning --outfile=build/bundle.js
node tools/inline.js

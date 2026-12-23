#!/bin/sh
# Puts the current game online: builds it, then replaces the gh-pages branch with the page and its preview picture.
set -e
cd "$(dirname "$0")"
[ -z "$(git status --porcelain)" ] || { echo "Commit your changes first."; exit 1; }
./build.sh
[ -z "$(git status --porcelain)" ] || { echo "The build changed dist. Commit it first."; exit 1; }
from=$(git rev-parse --short HEAD)
dir=$(mktemp -d)
trap 'git worktree remove --force "$dir" 2>/dev/null; rm -rf "$dir"' EXIT
git fetch -q origin gh-pages:refs/remotes/origin/gh-pages 2>/dev/null || true
if git rev-parse -q --verify origin/gh-pages >/dev/null; then
  git worktree add -q --detach "$dir" origin/gh-pages
else
  git worktree add -q --detach --no-checkout "$dir" HEAD
  git -C "$dir" checkout -q --orphan gh-pages-new
  git -C "$dir" rm -rfq --cached . 2>/dev/null || true
fi
cp dist/stillwater.html "$dir/index.html"
cp site/preview.jpg "$dir/preview.jpg"
touch "$dir/.nojekyll"
git -C "$dir" add index.html preview.jpg .nojekyll
git -C "$dir" diff --cached --quiet && { echo "Already online."; exit 0; }
git -C "$dir" commit -qm "Publish $from"
git -C "$dir" push -q origin HEAD:refs/heads/gh-pages
git branch -qD gh-pages-new 2>/dev/null || true
echo "Published $from to https://hustlinngl.github.io/stillwater/"

#!/bin/sh
# Arma la app y sube dist/ a la rama gh-pages, que es la que publica GitHub Pages
set -e
cd "$(dirname "$0")"
python3 build.py
touch dist/.nojekyll
git fetch -q origin gh-pages 2>/dev/null && P="-p $(git rev-parse FETCH_HEAD)" || P=""
export GIT_INDEX_FILE="$(mktemp -u)"
git --work-tree=dist add -A -f .
C=$(git commit-tree "$(git write-tree)" $P -m "Publicar $(git rev-parse --short HEAD)")
rm -f "$GIT_INDEX_FILE"; unset GIT_INDEX_FILE
git push origin "$C:refs/heads/gh-pages"

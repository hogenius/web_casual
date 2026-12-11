#!/usr/bin/env bash
# tools/og_src/*.html -> og/*.png (1200x630), Chrome headless
cd "$(dirname "$0")/.."
CHROME="/c/Program Files/Google/Chrome/Application/chrome.exe"
for f in tools/og_src/*.html; do
  v=$(basename "$f" .html)
  "$CHROME" --headless=new --disable-gpu --hide-scrollbars --virtual-time-budget=5000 --window-size=1200,630 \
    --screenshot="$(pwd -W)/og/$v.png" "file:///$(pwd -W)/$f" >/dev/null 2>&1
  echo "$v"
done

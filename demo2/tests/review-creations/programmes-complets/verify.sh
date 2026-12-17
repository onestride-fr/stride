#!/usr/bin/env bash
# Run only from the development checkout, with a disposable browser profile.
set -euo pipefail
cd "$(dirname "$0")/../../.."
export CHROME_BIN="${CHROME_BIN:-/usr/bin/chromium}"
old=$(mktemp -d)
git show a1317de5:demo2/index.html > "$old/index.html"
git show a1317de5:demo2/sw.js > "$old/sw.js"
node --check onestride-creations.js
node --check sw.js
for t in coach-recovery-advisory coach-reset-options coach-end-bonus-advisory coach-shared-preview quality-profile-restore quality-restore-cache local-sharing-smoke creations-browser creations-library creations-offline
do
 echo "$t"
 if [[ "$t" == quality-restore-cache ]]; then
  node tests/quality-restore-cache.cjs . "$old" "$CHROME_BIN"
 else
  node "tests/$t.cjs"
 fi
 echo 'exit 0'
done
node tests/creations-offline.cjs --programmes

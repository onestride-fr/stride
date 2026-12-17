#!/usr/bin/env bash
# Chromium local, profils de test créés en mémoire par les bancs.
set -euo pipefail
cd "$(dirname "$0")/../../.."
export CHROME_BIN="${CHROME_BIN:-/usr/bin/chromium}"
for rev in f2beffa a1317de5 ecb4e52 b4fd79ef2191c9304ab13336d4a409980a84f8b2; do
  git cat-file -e "$rev:demo2/sw.js"
done
node --check tests/bibliotheque-scenario.cjs
bash tests/review-creations/programmes-complets/verify.sh
node tests/creations-offline.cjs --bibliotheque

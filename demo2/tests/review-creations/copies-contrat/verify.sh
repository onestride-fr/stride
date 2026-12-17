#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../../.."
export CHROME_BIN="${CHROME_BIN:-/usr/bin/chromium}"
node --check tests/copies-contrat.cjs
bash tests/review-creations/bibliotheque-complete/verify.sh
node tests/creations-library.cjs --contrat

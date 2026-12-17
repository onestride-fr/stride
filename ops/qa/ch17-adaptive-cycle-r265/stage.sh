#!/usr/bin/env bash
set -euo pipefail
stage=3e04ae9c5a0d9bee89266bf9aff35eede7b9dd64
previous=7899eda52ce50b4180da84c8d38ca6e0650dc203
slot=97228692362edec627bafc95d313e4c98c1ab8a3
git fetch --no-tags --depth=1 origin "$stage" "$previous" "$slot"
git show "$stage:ops/qa/ch17-unified-r265/stage.sh" > /tmp/ch17-scope.sh
bash /tmp/ch17-scope.sh
git diff "$previous" "$slot" -- demo2/index.html > /tmp/ch17-slot.patch
mkdir /tmp/ch17-unified/final
cp -a /tmp/ch17-unified/full/demo2 /tmp/ch17-unified/final/
patch --dry-run --directory=/tmp/ch17-unified/final --fuzz=0 --batch --forward -p1 < /tmp/ch17-slot.patch
patch --directory=/tmp/ch17-unified/final --fuzz=0 --batch --forward -p1 < /tmp/ch17-slot.patch
final=/tmp/ch17-unified/final/demo2
test "$(sha256sum "$final/index.html" | cut -d' ' -f1)" = edb4d427c6a1c9eda8165fc4d2c055f400be94d0b78351f02f9ae9bb0a6c74d5
printf 'FINAL_HTML_BLOB %s\n' "$(git hash-object "$final/index.html")"
sha256sum "$final"/{index.html,stride-coach-force.js,sw.js}
for s in coach-safety coach-recovery-advisory coach-reset-options coach-end-bonus-advisory; do node "$final/tests/$s.cjs"; done
git show "$stage:ops/qa/ch17-unified-r265/rollback.py" > /tmp/ch17-rollback.py

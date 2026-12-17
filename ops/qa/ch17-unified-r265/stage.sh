#!/usr/bin/env bash
set -euo pipefail

root="${1:-/tmp/ch17-unified}"
base=aa755d1f867e1552e5397082cbdd9b6f91a4ae11
review=d0f4d997580efefc77729410f699080b1b9c9299
compose=324532867a2129a8effe4cc44809b05ba8344403
rebased=e76d4533ca806d7fdaacc3364d28265b2763bab0
accessory=2525995c1156eb01bb3dd270da04ec17baf685b0
kb=0d8a85c0437bdb528a00cd4f743c6c11928799ee
force=4f909e09ea1443bec80d32051fbeed1764dd75c6
guarded=7899eda52ce50b4180da84c8d38ca6e0650dc203
force_online=48e42bb501dedc3bf978ca3b08373b29d2c6652b
force_offline=147873ea3879f3fa999652a868c9d54202c1c1f7
consolidation_qa=c41568978beb3b7db1a0ddbd31d5f72115c4fc5a
cycle_qa=e33f0fa1d4351b1fc1246da0a3f19ae26b183a81

git fetch --no-tags --depth=1 origin "$base" "$review" "$compose" "$rebased" "$accessory" "$kb" "$force" "$guarded" "$force_online" "$force_offline" "$consolidation_qa" "$cycle_qa"
git diff --exit-code "$base" HEAD -- demo2 animation-lab ops/stride-official-source.txt ops/stride-official-version.txt
test "$(git diff --name-only "$base" "$force")" = demo2/stride-coach-force.js
test "$(git diff --name-only "$base" "$guarded")" = demo2/index.html
test "$(git rev-parse "$guarded:demo2/index.html")" = 048b55a05de7f45fbe534acf9bc0c6deafcb9a78

mkdir -p "$root"/{stock,legacy,full,no-kb,no-accessories,banks}
git archive "$base" demo2 | tar -xf - -C "$root/stock"
test "$(git hash-object "$root/stock/demo2/index.html")" = c0946665f3904760cc4aaa23e335083954ecc64b
cp -a "$root/stock/demo2" "$root/legacy/"
git show "$compose:ops/qa/salle-r265-compose-cache/composed-exact.patch" |
  patch --directory="$root/legacy" --fuzz=0 --batch --forward -p1
test "$(git hash-object "$root/legacy/demo2/index.html")" = bc978e36258ada016afa4a46495558edc1ded88e
git show "$review:demo2/coach-salle-exercise-variation.js" > "$root/legacy/demo2/coach-salle-exercise-variation.js"
git show "$review:demo2/sw.js" > "$root/legacy/demo2/sw.js"
test "$(git hash-object "$root/legacy/demo2/coach-salle-exercise-variation.js")" = 81c080b893d45f59c0559feb9769d03e8d36cd29
test "$(git hash-object "$root/legacy/demo2/sw.js")" = 31b473f99b972630106fe17ba60e441f1f041047
cp "$root/legacy/demo2/index.html" "$root/exact-index.html"
cp "$root/legacy/demo2/sw.js" "$root/exact-sw.js"
python3 ops/build-stride-demo-catalogue.py "$root/legacy/demo2"
mv "$root/exact-index.html" "$root/legacy/demo2/index.html"
mv "$root/exact-sw.js" "$root/legacy/demo2/sw.js"
cp -a "$root/legacy/demo2" "$root/no-kb/"
git show "$rebased:ops/qa/salle-r265-compose-cache/kettlebell-rebased.patch" |
  patch --directory="$root/legacy" --fuzz=0 --batch --forward -p1
test "$(git hash-object "$root/legacy/demo2/index.html")" = f16bf7c6aeb6fd07dd034cb9d4f65b60598ab18c
cp -a "$root/legacy/demo2" "$root/full/"
git diff --no-ext-diff "$base" "$guarded" -- demo2/index.html > "$root/banks/guard.patch"
git show "$force:demo2/stride-coach-force.js" > "$root/banks/force.js"
test "$(git hash-object "$root/banks/force.js")" = 5c90c7b970297ac4badd9e16da2446dc6607af32
for edition in full no-kb; do
  patch --dry-run --directory="$root/$edition" --fuzz=0 --batch --forward -p1 < "$root/banks/guard.patch"
  patch --directory="$root/$edition" --fuzz=0 --batch --forward -p1 < "$root/banks/guard.patch"
  cp "$root/banks/force.js" "$root/$edition/demo2/stride-coach-force.js"
done
cp -a "$root/full/demo2" "$root/no-accessories/"
python3 - "$root/no-accessories/demo2/index.html" <<'PY'
from pathlib import Path
import sys
p=Path(sys.argv[1])
b=p.read_bytes()
needle=b"const strideCycleFixedAccessoryStations=new Set(['curl','rear']);"
assert b.count(needle)==1
p.write_bytes(b.replace(needle,b"const strideCycleFixedAccessoryStations=new Set();"))
PY
for edition in stock legacy full no-kb no-accessories; do
  printf '%s %s\n' "$edition" "$(git hash-object "$root/$edition/demo2/index.html")"
  sha256sum "$root/$edition/demo2/index.html" "$root/$edition/demo2/stride-coach-force.js" "$root/$edition/demo2/sw.js"
done
git show "$accessory:ops/qa/coach-ch17-fixed-accessories-r265/native.py" > "$root/banks/accessories.py"
git show "$kb:ops/qa/salle-ch17-weighted-variants-r265/trajectory.py" > "$root/banks/kb.py"
git show "$cycle_qa:ops/qa/salle-r265-ch17-combined-native/compare.py" > "$root/banks/compare.py"
git show "$force_online:ops/qa/ch17-force-r265/playwright.cjs" > "$root/banks/force-online.cjs"
git show "$force_offline:ops/qa/force-cycle-evidence-r265/offline.cjs" > "$root/banks/force-offline.cjs"
git show "$force_offline:ops/qa/force-cycle-evidence-r265/rolling.cjs" > "$root/banks/force-rolling.cjs"
git show "$consolidation_qa:ops/qa/ch17-cycle-consolidate-r265/final.cjs" > "$root/banks/consolidation.cjs"

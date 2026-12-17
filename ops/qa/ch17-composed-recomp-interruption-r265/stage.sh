#!/usr/bin/env bash
set -euo pipefail
bash ops/qa/ch17-adaptive-cycle-r265/stage.sh
base=/tmp/ch17-unified/final/demo2
target=/tmp/ch17-compose-q
recomp=5c0302719c71effd8543909380b8ef3bb45c1c10
interrupt=ea1346a32a23561c1b79ad7b163587815b823734
git fetch --depth=1 --no-tags origin "$recomp" "$interrupt"
mkdir -p "$target"
cp -a "$base" "$target/mixed"
git show "$recomp:ops/qa/ch17-composition-only/recomposition.py" > "$target/recomposition.py"
python3 "$target/recomposition.py" "$target/mixed/index.html"
cp -a "$base" "$target/interrupted"
git show "$interrupt:ops/qa/ch17-composition-only/fatigue-after-proof.py" > "$target/fatigue.py"
python3 "$target/fatigue.py" "$target/interrupted/index.html"
cp -a "$target/mixed" "$target/joint"
python3 ops/qa/ch17-composed-recomp-interruption-r265/compose.py "$target/joint/index.html" "$target/interrupted/index.html"
for f in sw.js stride-coach-force.js; do cmp "$base/$f" "$target/joint/$f"; done

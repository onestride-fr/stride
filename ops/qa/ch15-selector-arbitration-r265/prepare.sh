set -euo pipefail
bash ops/qa/ch15-chapter-close-r265/prepare.sh
Q=/tmp/ch15-compose-final/demo2
G=d0f4d997580efefc77729410f699080b1b9c9299
X=3832a0bc546e40354cf478196093e9367c2b3e88
git fetch --no-tags --depth=1 origin "$X"
git show "$G:demo2/index.html" >/tmp/ch15-d0.html
git show "$G:demo2/coach-salle-exercise-variation.js" >"$Q/coach-salle-exercise-variation.js"
test "$(git hash-object "$Q/coach-salle-exercise-variation.js")" = 81c080b893d45f59c0559feb9769d03e8d36cd29
sed -i 's|coach-salle-exercise-variation.js?v=1|coach-salle-exercise-variation.js?v=2|g' "$Q/sw.js"
git archive "$X" demo2/tests/experiments/salle-variation-ch15 | tar -xf -
python3 ops/qa/ch15-selector-arbitration-r265/compose.py "$Q/index.html" /tmp/ch15-d0.html
git hash-object "$Q/index.html"
sha256sum "$Q/index.html" "$Q/coach-salle-exercise-variation.js"
R=/tmp/ch15-pre-forecast/demo2
mkdir -p "$R"; cp -a "$Q/." "$R/"
git show "$G:ops/qa/gpt-salle-review-r265-next/control.py" >/tmp/ch15-d0-control.py
python3 /tmp/ch15-d0-control.py "$R" preview
for s in coach-safety coach-recovery-advisory coach-reset-options coach-end-bonus-advisory; do node "$Q/tests/$s.cjs"; done

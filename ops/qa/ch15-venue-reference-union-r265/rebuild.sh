set -euo pipefail
bash ops/qa/ch15-venue-selector-composition-r265/prepare.sh
S=/tmp/ch15-compose-final/demo2
C=/tmp/ch15-reference-union
mkdir "$C"; cp -a "$S/." "$C/"
CH14=07f20b442cd0199826f1216afee8308084d848e6
git fetch --depth=1 --no-tags origin "$CH14"
git show "$CH14:demo2/index.html" >/tmp/ch14-source.html
python3 ops/qa/ch15-venue-selector-composition-r265/cable-push-delta.py "$C/index.html" /tmp/ch14-source.html
python3 ops/qa/ch15-retained-station-r265/candidate.py "$C/index.html"
node ops/qa/ch15-venue-selector-composition-r265/ch14-evidence.cjs "$C/index.html"
test "$(git hash-object "$C/index.html")" = 826f94021d600cd7dea43852286c2f4840e9e8a6
test "$(git hash-object "$C/coach-salle-exercise-variation.js")" = 81c080b893d45f59c0559feb9769d03e8d36cd29
git hash-object "$C/index.html" "$C/coach-salle-exercise-variation.js"
sha256sum "$C/index.html" "$C/coach-salle-exercise-variation.js"
for s in coach-safety coach-recovery-advisory coach-reset-options coach-end-bonus-advisory; do node "$C/tests/$s.cjs"; done

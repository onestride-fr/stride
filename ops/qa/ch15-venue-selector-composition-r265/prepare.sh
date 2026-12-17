set -euo pipefail
bash ops/qa/ch15-selector-arbitration-r265/prepare.sh
D=ops/qa/ch15-venue-selector-composition-r265
C=/tmp/ch15-compose-final/demo2
S=/tmp/ch15-previous-lower/demo2
R=/tmp/ch15-selector-before-venue/demo2
V=/tmp/ch15-venue-only/demo2
G=97ce52c00e420839a0f0a8a248e38146623659a2
M=7845c9f89ac9632dec34890079d312ef290b9d1c
git fetch --depth=1 --no-tags origin "$G" "$M"
mkdir -p "$R" "$V"
cp -a "$C/." "$R/"
cp -a /tmp/ch15-compose-stock/demo2/. "$V/"
git show "$G:demo2/index.html" >"$V/index.html"
test "$(git hash-object "$V/index.html")" = e9eacaf383ddce0285209c348ba431aff04d614b
test "$(git hash-object "$C/index.html")" = f31ac40d259c59adaf71df5a7d245b07e846a19a
python3 "$D/compose.py" "$C/index.html" "$V/index.html"
git hash-object "$C/index.html"
sha256sum "$C/index.html" "$C/coach-salle-exercise-variation.js"
test "$(git hash-object "$C/index.html")" = 01c1ca6dcfd0caa2a5fe2635a7d2be44b30a5eb0
git show "$M:ops/qa/ch15-fundamental-venue-r265/matrix.py" >/tmp/ch15-venue-native.py
git show "$M:ops/qa/ch15-fundamental-venue-r265/compare.py" >/tmp/ch15-venue-compare.py
for s in coach-safety coach-recovery-advisory coach-reset-options coach-end-bonus-advisory; do node "$C/tests/$s.cjs"; done
cp "$C/index.html" /tmp/ch15-pinned.html
python3 - "$C/index.html" /tmp/ch15-pre-forecast/demo2/index.html <<'PY'
import sys,re
from pathlib import Path
q,r=map(Path,sys.argv[1:])
s,n=re.subn(r' const referenceForecast=opts.futurePreview[^\n]+',' const referenceForecast=false;',q.read_text())
assert n==1
r.write_text(s)
PY

set -euo pipefail
D=ops/qa/ch15-release-index-r265
bash ops/qa/ch15-venue-reference-union-r265/rebuild.sh
B=/tmp/ch15-reference-union
C=/tmp/ch15-release
V=1bce7e26ba52946dafed8be1fac23b55e66fe6e1
git fetch --depth=1 --no-tags origin "$V" 8937855d41ac1dbf49ff2f7272882d416e399a86
test "$(git rev-parse HEAD:ops/qa/ch15-posterior-hinge-family-r265/delta.py)" = "$(git rev-parse 8937855d41ac1dbf49ff2f7272882d416e399a86:ops/qa/ch15-posterior-hinge-family-r265/delta.py)"
mkdir /tmp/ch15-vertical-src
for f in delta.py native.py compare.py; do
 git show "$V:ops/qa/ch15-vertical-push-family-r265/$f" >/tmp/ch15-vertical-src/$f
done
cp "$B/index.html" /tmp/ch15-vertical-only.html
python3 /tmp/ch15-vertical-src/delta.py /tmp/ch15-vertical-only.html
test "$(git hash-object /tmp/ch15-vertical-only.html)" = d73d007511a8f5cf62d0e536a636f4f8d6b8f76d
cp -a "$B" "$C"
python3 ops/qa/ch15-posterior-hinge-family-r265/delta.py "$C/index.html"
test "$(git hash-object "$C/index.html")" = 98586031cafd701e6c87ffb4d530ede85203756a
python3 "$D/compose.py" /tmp/ch15-vertical-src/delta.py "$C/index.html"
git hash-object "$C/index.html" "$C/coach-salle-exercise-variation.js"
sha256sum "$C/index.html" "$C/coach-salle-exercise-variation.js"
test "$(git hash-object "$C/coach-salle-exercise-variation.js")" = 81c080b893d45f59c0559feb9769d03e8d36cd29
for s in coach-safety coach-recovery-advisory coach-reset-options coach-end-bonus-advisory; do node "$C/tests/$s.cjs"; done

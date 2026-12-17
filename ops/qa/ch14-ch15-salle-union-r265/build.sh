set -euo pipefail
D=ops/qa/ch14-ch15-salle-union-r265
BASE=aa755d1f867e1552e5397082cbdd9b6f91a4ae11
CH14=49dc28c4e9b811fbd557eb7d883ac704f14285a3
FORCE=c83a36d98af0bde19994e879c662de9feaa679c0
git fetch --depth=1 --no-tags origin "$BASE" "$CH14" "$FORCE"
git diff --exit-code "$BASE" HEAD -- demo2 animation-lab
bash ops/qa/ch15-release-index-r265/prepare.sh
cp -a /tmp/ch15-release /tmp/ch15-alone
test "$(git hash-object /tmp/ch15-alone/index.html)" = 6192f148f4a65776516cc2a5c566c8ebf9f20591
git show "$BASE:demo2/index.html" >/tmp/stock265.html
git show "$CH14:demo2/index.html" >/tmp/ch14.html
echo '0b6ce96babe1cbc9ff5ec34bcdaa5329e75fdd76c170343b3eab6f3469e2b9ec  /tmp/ch14.html' | sha256sum -c
python3 "$D/compose.py" /tmp/ch15-alone/index.html /tmp/stock265.html /tmp/ch14.html /tmp/ch15-release/index.html
cp -a /tmp/ch15-release /tmp/ch14-ch15-before-force
mkdir -p /tmp/ch14-force
for spec in "ch14-salle-force-level-matrix-r265 delta.py" "ch14-force-three-series-pwa-r265 retain.py" "ch14-force-proven-stock-fallback-r265 fallback.py" "ch14-force-proven-stock-fallback-r265 pwa-fallback.py"; do
 read -r path file <<<"$spec"
 git show "$FORCE:ops/qa/$path/$file" >"/tmp/ch14-force/$file"
done
cp /tmp/ch14.html /tmp/ch14-force-alone.html
for f in delta.py retain.py fallback.py; do
 python3 "/tmp/ch14-force/$f" /tmp/ch14-force-alone.html
 python3 "/tmp/ch14-force/$f" /tmp/ch15-release/index.html
done
test "$(git hash-object /tmp/ch14-force-alone.html)" = 87e91525c71bf35c901ce646f2dd048c8d3fe4c3
git hash-object /tmp/ch14-ch15-before-force/index.html /tmp/ch15-release/index.html /tmp/ch15-release/coach-salle-exercise-variation.js
sha256sum /tmp/ch14-ch15-before-force/index.html /tmp/ch15-release/index.html /tmp/ch15-release/coach-salle-exercise-variation.js
test "$(git hash-object /tmp/ch15-release/coach-salle-exercise-variation.js)" = 81c080b893d45f59c0559feb9769d03e8d36cd29
for s in coach-safety coach-recovery-advisory coach-reset-options coach-end-bonus-advisory; do node "/tmp/ch15-release/tests/$s.cjs"; done

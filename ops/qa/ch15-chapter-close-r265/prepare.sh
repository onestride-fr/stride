set -euo pipefail
bash ops/qa/ch15-lower-compose-r265/prepare.sh
D=ops/qa/ch15-chapter-close-r265
S=/tmp/ch15-compose-stock/demo2
C=/tmp/ch15-compose-final/demo2
R=/tmp/ch15-previous-lower/demo2
BASE=aa755d1f867e1552e5397082cbdd9b6f91a4ae11
RANK=c0c65047fa143ab14bcbac98a6a414642e897b1b
TRUNK=821ce29d99a8a7e4c068e341c4491e43cedbc276
GPT=d0f4d997580efefc77729410f699080b1b9c9299
git fetch --depth=1 --no-tags origin "$RANK" "$TRUNK" "$GPT" 99862893cd1d2ab706cff8234ffcca1d01af9211 940f259fefd76270602e125726d8d5864f0a95af
test "$(git hash-object "$C/index.html")" = 91dc6584fa07f6dfd8e7624beafe6416d97006ef
mkdir -p "$R"
cp -a "$C/." "$R/"
git show "$RANK:demo2/index.html" >/tmp/ch15-rank.html
git show "$TRUNK:demo2/index.html" >/tmp/ch15-trunk.html
test "$(git hash-object /tmp/ch15-rank.html)" = 366f151b1a1a61a4e89c4e8f341aed1916c5049d
test "$(git hash-object /tmp/ch15-trunk.html)" = 8afe9b604d0a7c1a68682b761ba2094c88058d6a
python3 "$D/compose.py" "$S/index.html" "$C/index.html" /tmp/ch15-rank.html /tmp/ch15-trunk.html
git hash-object "$C/index.html"
sha256sum "$C/index.html"
test "$(git hash-object "$C/index.html")" = bd40c0c12a5899f5b3aa63d58238ab3ef16df3ce
printf '%s  %s\n' 5edaea997b4057842f3e74ff248edef304a7407c7105842ee47ecc147d12b026 "$C/index.html" | sha256sum -c -
diff -u "$R/index.html" "$C/index.html" >/tmp/ch15-final-layer.diff || test "$?" = 1
# Write the conflict to logs; do not change the externally-reviewed source.
mkdir -p /tmp/ch15-gpt/demo2
git show "$GPT:demo2/index.html" >/tmp/ch15-gpt/demo2/index.html
test "$(git hash-object /tmp/ch15-gpt/demo2/index.html)" = 1d4ac46cedb9380abdd557c6fd2ac46c7b086900
git diff "$BASE" "$RANK" -- demo2/index.html >/tmp/ch15-ranking.patch
if patch --directory=/tmp/ch15-gpt --dry-run --fuzz=0 -p1 < /tmp/ch15-ranking.patch; then
 echo "unexpected: GPT accessory block compatibility changed"; exit 1
else echo "GPT overlap preserved: no write to d0f4d997; adjudication out of this package"; fi
for s in coach-safety coach-recovery-advisory coach-reset-options coach-end-bonus-advisory; do node "$C/tests/$s.cjs"; done
git show "99862893cd1d2ab706cff8234ffcca1d01af9211:ops/qa/ch15-fundamental-reachability-r265/matrix.py" >/tmp/ch15-rank.py
git show "99862893cd1d2ab706cff8234ffcca1d01af9211:ops/qa/ch15-fundamental-reachability-r265/compare.py" >/tmp/ch15-rank-compare.py
git show "940f259fefd76270602e125726d8d5864f0a95af:ops/qa/ch15-trunk-families-r265/matrix.py" >/tmp/ch15-trunk.py
git show "940f259fefd76270602e125726d8d5864f0a95af:ops/qa/ch15-trunk-families-r265/compare.py" >/tmp/ch15-trunk-compare.py

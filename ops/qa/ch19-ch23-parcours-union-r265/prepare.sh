set -euo pipefail
D=ops/qa/ch19-ch23-parcours-union-r265
(cd qa15 && bash ops/qa/ch15-release-index-r265/prepare.sh)
C=/tmp/ch15-release; S=/tmp/ch15-compose-stock/demo2
python3 ops/qa/ch23-equipment-preview-r265/delta.py "$C/index.html"
test "$(git hash-object "$C/index.html")" = 45ab93124b78b6093424e603d959bbf0e77e71a8
python3 ops/qa/ch23-lateral-venue-r265/delta.py "$C/index.html"
test "$(git hash-object "$C/index.html")" = fcaf67ed8f2487ce1b739991bc76ea63c35c5644
python3 ops/qa/ch23-direct-target-coverage-r265/delta.py "$C/index.html"
test "$(git hash-object "$C/index.html")" = b6b994cbf3aa3913bcc304b3c15698add2a31bbd
C19=cce0763368f272a3ee916d36ecb37e4d13f70c49
P19=c9edab1b480d75e64b467f2b3e79e0bd5622ca88
git fetch --depth=1 --no-tags origin "$C19" "$P19" a59e77fd6cfc67ae88b2ca0dfc81a312fc6bf8bf 6b4053cf8b34c0a3e26070493fa054bda711d8de
mkdir -p /tmp/ch19-donors /tmp/ch23-backup /tmp/ch19-naive/demo2 /tmp/ch19-c9-solo
cp -a "$C/." /tmp/ch23-backup/
git show "$C19:demo2/index.html" >/tmp/ch19-donors/cce.html
echo "14f1f3ed1672325e6fa268a61b3050e7c39e635de2bcd58b82a457ca90fa8cfa  /tmp/ch19-donors/cce.html" | sha256sum -c
git show "$P19:demo2/index.html" >/tmp/ch19-donors/c9.html
echo "e658041b5ec604f6f476c4c81567632dcc2e38557a0ce4058d002f2cd0733c9c  /tmp/ch19-donors/c9.html" | sha256sum -c
git diff "$P19" "$C19" -- demo2/index.html >/tmp/ch19-direct.patch
cp "$C/index.html" /tmp/ch19-naive/demo2/index.html
if (cd /tmp/ch19-naive && git apply --check /tmp/ch19-direct.patch); then
 echo 'direct application unexpectedly accepted; inspect overwritten layout' >&2; exit 1
fi
cp -a "$S/." /tmp/ch19-c9-solo/
cp /tmp/ch19-donors/c9.html /tmp/ch19-c9-solo/index.html
git show a59e77fd6cfc67ae88b2ca0dfc81a312fc6bf8bf:demo2/tests/experiments/ch19-parcours-context/native.py >/tmp/ch19-donors/context.py
git show 6b4053cf8b34c0a3e26070493fa054bda711d8de:demo2/tests/experiments/ch19-rec-fatigue/native.py >/tmp/ch19-donors/recovery.py
python3 "$D/compose.py" "$C/index.html" /tmp/ch19-donors/cce.html
git hash-object "$C/index.html" "$C/coach-salle-exercise-variation.js"
sha256sum "$C/index.html" "$C/coach-salle-exercise-variation.js"
for s in coach-safety coach-reset-options coach-end-bonus-advisory; do node "$C/tests/$s.cjs"; done
python3 "$D/rec-fixture.py" "$C/tests/coach-recovery-advisory.cjs" /tmp/ch19-precise-rec.cjs
node /tmp/ch19-precise-rec.cjs "$C"

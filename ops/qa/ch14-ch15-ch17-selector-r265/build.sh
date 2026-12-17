set -euo pipefail
U=ops/qa/ch14-ch15-salle-union-r265
D=ops/qa/ch14-ch15-ch17-selector-r265
SOURCE=1a1c96fbc5aad026ec23237b2c221aa6a94aa544
BASE=aa755d1f867e1552e5397082cbdd9b6f91a4ae11
bash "$U/build.sh"
python3 "$U/back-only.py" /tmp/ch15-release/index.html
python3 "$U/cable-only.py" /tmp/ch15-release/index.html
test "$(git hash-object /tmp/ch15-release/index.html)" = df603688867db8970bd4835ceefdc6e23a49c80c
git fetch --depth=1 --no-tags origin "$SOURCE" "$BASE"
git show "$BASE:demo2/index.html" >/tmp/ch-join-r265.html
git worktree add --detach /tmp/ch-join-ch17 "$SOURCE"
(
 cd /tmp/ch-join-ch17
 bash ops/qa/ch17-composed-recomp-interruption-r265/stage.sh
 root=/tmp/ch17-compose-q/joint
 cp "$root/index.html" /tmp/ch17-precontract.html
 python3 ops/qa/ch17-cycle-reviewed-plateau-r265/stage-plateau.py "$root/index.html"
 python3 ops/qa/ch17-force-alternance-renewal-r265/force-return.py "$root/index.html"
 python3 ops/qa/ch17-force-feedback/adapter.py "$root/stride-coach-force.js"
 python3 ops/qa/ch17-force-prescription-contract/pathway.py "$root/index.html"
)
R=/tmp/ch17-compose-q/joint
echo "c38c0df64d134f1eddd29cbe94308b1314ff06daf81ad44c2b0b7b933aae75ce  $R/index.html" | sha256sum -c
echo "cf91dc3dfa9a2dff823593b944a61f212a91494c60a807134c408941059204ac  $R/stride-coach-force.js" | sha256sum -c

C=/tmp/ch15-release
F=/tmp/ch17-compose-q/joint
S=/tmp/ch15-compose-stock/demo2
diff -qr "$S" "$F" | grep -E 'Only in|Files' | head -c 4500 || true
python3 "$D/compose.py" "$C/index.html" /tmp/ch-join-r265.html "$F/index.html" /tmp/ch-join.html
cp "$S/stride-coach-force.js" /tmp/ch-join-stock-force.js
if ! cmp "$S/coach-salle-exercise-variation.js" "$F/coach-salle-exercise-variation.js"; then
 diff -u "$S/coach-salle-exercise-variation.js" "$F/coach-salle-exercise-variation.js" | head -n 160 || true
 exit 26
fi
cmp "$S/sw.js" "$F/sw.js"
cp "$F/stride-coach-force.js" "$C/stride-coach-force.js"
cp /tmp/ch-join.html "$C/index.html"
sha256sum "$C/index.html" "$C/stride-coach-force.js" "$C/coach-salle-exercise-variation.js"
git hash-object "$C/index.html"
for s in coach-safety coach-recovery-advisory coach-reset-options coach-end-bonus-advisory; do node "$C/tests/$s.cjs"; done

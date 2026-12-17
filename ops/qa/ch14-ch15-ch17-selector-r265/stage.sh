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

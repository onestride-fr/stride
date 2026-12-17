set -euo pipefail
BASE=aa755d1f867e1552e5397082cbdd9b6f91a4ae11
WALL=fd2eabc01222f2e23d6c354853bf8438a0d46f5c
PULL=80c5ef600d199549fba22c099918e8e6783593d3
git fetch --no-tags --depth=1 origin "$BASE" "$WALL" "$PULL"
test -z "$(git diff --name-only "$BASE" HEAD -- demo2 animation-lab)"
mkdir -p /tmp/ch15-compose-stock /tmp/ch15-compose-final
git archive "$BASE" demo2 | tar -xf - -C /tmp/ch15-compose-stock
git archive "$BASE" demo2 | tar -xf - -C /tmp/ch15-compose-final
T=/tmp/ch15-compose-final/demo2
test "$(git hash-object "$T/index.html")" = c0946665f3904760cc4aaa23e335083954ecc64b
patch --directory=/tmp/ch15-compose-final --fuzz=0 -p1 < ops/qa/salle-r265-ch15-combined-native/composed.patch
test "$(git hash-object "$T/index.html")" = 9af2f6c7478ddb8a9291bcac324874b202ab7495
for SHA in "$WALL" "$PULL"; do
 git diff --binary "$BASE" "$SHA" -- demo2/index.html | patch --directory=/tmp/ch15-compose-final --fuzz=0 -p1
done
git hash-object "$T/index.html"
sha256sum "$T/index.html"
for root in /tmp/ch15-compose-stock/demo2 "$T"; do
 cp "$root/index.html" /tmp/ch15-exact.html
 cp "$root/sw.js" /tmp/ch15-exact-sw.js
 python3 ops/build-stride-demo-catalogue.py "$root"
 mv /tmp/ch15-exact.html "$root/index.html"
 mv /tmp/ch15-exact-sw.js "$root/sw.js"
 for s in coach-safety coach-recovery-advisory coach-reset-options coach-end-bonus-advisory; do node "$root/tests/$s.cjs"; done
done

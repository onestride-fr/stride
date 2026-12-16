set -euo pipefail
BASE=aa755d1f867e1552e5397082cbdd9b6f91a4ae11
PRODS='194a83c6031860d8a90a6389c7b7d154ed3b6521 ed4637dfce4286d7e3d17720b496de5af235dc86 9996f86d350f72709d3649e6baf8e92f5b899c1b a3605addc4ac999c18e5a6ca9e7388758f2d257a'
git fetch --no-tags --depth=1 origin "$BASE" $PRODS
test "$(git hash-object demo2/index.html)" = c0946665f3904760cc4aaa23e335083954ecc64b
mkdir -p /tmp/ch15-compose-stock
git archive "$BASE" demo2 | tar -xf - -C /tmp/ch15-compose-stock
# Merge disjoint line changes even when surrounding context was changed by another delta.
for sha in $PRODS; do
  git diff --binary "$BASE" "$sha" -- demo2/index.html | git apply --3way
done
test "$(git diff --name-only --cached)" = demo2/index.html
git diff --cached --binary > /tmp/ch15-exact.patch
git diff --check --cached
git hash-object demo2/index.html
sha256sum demo2/index.html
for root in demo2 /tmp/ch15-compose-stock/demo2; do
 cp "$root/index.html" /tmp/exact.html
 cp "$root/sw.js" /tmp/exact-sw.js
 python3 ops/build-stride-demo-catalogue.py "$root"
 mv /tmp/exact.html "$root/index.html"
 mv /tmp/exact-sw.js "$root/sw.js"
 for s in coach-safety coach-recovery-advisory coach-reset-options coach-end-bonus-advisory; do node "$root/tests/$s.cjs"; done
done

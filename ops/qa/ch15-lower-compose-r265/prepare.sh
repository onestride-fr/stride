set -euo pipefail
bash ops/qa/coach-ch15-chapter-review-r265/prepare.sh
T=/tmp/ch15-compose-final/demo2
test "$(git hash-object "$T/index.html")" = a6112d54717a5653c293c0b36b17b9247735a654
cp -a /tmp/ch15-compose-final /tmp/ch15-no-squat
K=76743e93d2644cbaa46006eba8f49e0d45549d92
git fetch --depth=1 --no-tags origin "$K"
git show "$K:demo2/index.html" >/tmp/isolated-squat.html
test "$(git hash-object /tmp/isolated-squat.html)" = 1a0ea1accce12e6649cc57da183ff8e373c0c773
python3 ops/qa/ch15-lower-compose-r265/compose.py "$T/index.html" /tmp/isolated-squat.html
git hash-object "$T/index.html"
sha256sum "$T/index.html"
for s in coach-safety coach-recovery-advisory coach-reset-options coach-end-bonus-advisory; do node "$T/tests/$s.cjs"; done

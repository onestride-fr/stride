set -euo pipefail
D=ops/qa/ch15-venue-reference-union-r265
S=/tmp/ch15-compose-final/demo2
B=/tmp/ch15-compose-stock/demo2
C=/tmp/ch15-reference-union
python3 -m venv .venv
.venv/bin/pip -q install playwright==1.51.0
P=.venv/bin/python
export STRIDE_CHROMIUM="$(command -v google-chrome)"
case "$CASE" in
pwa)
 sed -i 's/coach-demo2-v1.0.212-r265/coach-demo2-qa-stock-r265/' "$B/sw.js"
 sed -i 's/coach-demo2-v1.0.212-r265/coach-demo2-qa-ch15-reference-union-r265/' "$C/sw.js"
 "$P" ops/qa/ch15-chapter-close-r265/offline-home.py "$B" "$C"
 ;;
union)
 "$P" "$D/union-native.py" "$B" pulley-push-knee-union 4 | tee /tmp/a.jsonl
 "$P" "$D/union-native.py" "$S" pulley-push-knee-union 4 | tee /tmp/b.jsonl
 "$P" "$D/union-native.py" "$C" pulley-push-knee-union 4 | tee /tmp/c.jsonl
 "$P" "$D/union-compare.py"
 ;;
control-three)
 "$P" ops/qa/ch15-retained-station-r265/native.py "$S" pulley-push 4 | tee /tmp/retain-before.jsonl
 "$P" ops/qa/ch15-retained-station-r265/native.py "$C" pulley-push 4 | tee /tmp/retain-after.jsonl
 "$P" ops/qa/ch15-retained-station-r265/compare.py pulley-push
 ;;
home-floor)
 "$P" ops/qa/ch15-retained-station-r265/native.py "$S" home-floor 4 | tee /tmp/b.jsonl
 "$P" ops/qa/ch15-retained-station-r265/native.py "$C" home-floor 4 | tee /tmp/c.jsonl
 "$P" "$D/unchanged.py"
 ;;
*)
 find ops/qa/ch15-selector-arbitration-r265 -maxdepth 1 -type f -print
 sed 's@Q=/tmp/ch15-compose-final/demo2@Q=/tmp/ch15-reference-union@' ops/qa/ch15-selector-arbitration-r265/run.sh >/tmp/run-family.sh
 bash /tmp/run-family.sh
 ;;
esac

set -euo pipefail
D=ops/qa/ch15-venue-selector-composition-r265
C=/tmp/ch15-compose-final/demo2
S=/tmp/ch15-compose-stock/demo2
R=/tmp/ch15-selector-before-venue/demo2
V=/tmp/ch15-venue-only/demo2
case "$CASE" in
  press-*|rank-*|dos|upper-*|lower-*|both-confirmed) bash ops/qa/ch15-selector-arbitration-r265/run.sh; exit;;
  squat-both|hinge-combined)
   python3 -m venv .venv
   .venv/bin/pip -q install playwright==1.51.0
   P=.venv/bin/python
   export STRIDE_CHROMIUM="$(command -v google-chrome)"
   Z=ops/qa/ch15-lower-compose-r265
   if test "$CASE" = hinge-combined; then
    "$P" "$Z/hinge.py" /tmp/ch15-no-squat/demo2 balanced 1 8 hinge-known 60 4 "" advanced | tee /tmp/l-before.jsonl
    "$P" "$Z/hinge.py" "$C" balanced 1 8 hinge-known 60 4 "" advanced | tee /tmp/l-after.jsonl
   else
    "$P" "$Z/matrix.py" "$S" "$CASE" 0 | tee /tmp/l-before.jsonl
    "$P" "$Z/matrix.py" "$C" "$CASE" 0 | tee /tmp/l-after.jsonl
   fi
   "$P" "$D/lower-union.py" "$CASE"
   exit;;
  pwa)
   python3 -m venv .venv
   .venv/bin/pip -q install playwright==1.51.0
   export STRIDE_CHROMIUM="$(command -v google-chrome)"
   sed -i "s/coach-demo2-v1.0.212-r265/coach-demo2-qa-stock-r265/" "$S/sw.js"
   sed -i "s/coach-demo2-v1.0.212-r265/coach-demo2-qa-ch15-venue-r265/" "$C/sw.js"
   .venv/bin/python ops/qa/ch15-chapter-close-r265/offline-home.py "$S" "$C"
   exit;;
esac
python3 -m venv .venv
.venv/bin/pip -q install playwright==1.51.0
P=.venv/bin/python
export STRIDE_CHROMIUM="$(command -v google-chrome)"
"$P" /tmp/ch15-venue-native.py "$S" "$CASE" 3 | tee /tmp/before.jsonl
"$P" /tmp/ch15-venue-native.py "$V" "$CASE" 3 | tee /tmp/after.jsonl
"$P" /tmp/ch15-venue-compare.py "$CASE"
cp /tmp/after.jsonl /tmp/isolated.jsonl
"$P" /tmp/ch15-venue-native.py "$R" "$CASE" 3 | tee /tmp/before.jsonl
"$P" /tmp/ch15-venue-native.py "$C" "$CASE" 3 | tee /tmp/after.jsonl
"$P" /tmp/ch15-venue-compare.py "$CASE"
python3 "$D/four-arms.py" "$CASE"

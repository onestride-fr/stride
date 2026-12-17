set -euo pipefail
D=ops/qa/ch15-lower-compose-r265
F=ops/qa/salle-r265-ch15-combined-native
Q=ops/qa/coach-ch15-chapter-review-r265
S=/tmp/ch15-compose-stock/demo2
C=/tmp/ch15-compose-final/demo2
O=/tmp/ch15-no-squat/demo2
if test "$CASE" = regress; then
 for CASE in dos box trx-salle muur pull-vertical-cable; do
  CASE="$CASE" bash "$Q/native.sh"
 done
 exit 0
fi
if test "$CASE" = pwa; then
 CASE=offline bash "$Q/native.sh"
 exit 0
fi
python3 -m venv .venv
.venv/bin/pip -q install playwright==1.51.0
P=.venv/bin/python
export STRIDE_CHROMIUM="$(command -v google-chrome)"
if test "$CASE" = hinge-with-room; then
 "$P" "$D/hinge-sparse.py" "$O" balanced 1 4 hinge-known 60 4 "" advanced | tee /tmp/l-before.jsonl
 "$P" "$D/hinge-sparse.py" "$C" balanced 1 4 hinge-known 60 4 "" advanced | tee /tmp/l-after.jsonl
elif test "$CASE" = hinge-combined; then
 "$P" "$D/hinge.py" "$O" balanced 1 8 hinge-known 60 4 "" advanced | tee /tmp/l-before.jsonl
 "$P" "$D/hinge.py" "$C" balanced 1 8 hinge-known 60 4 "" advanced | tee /tmp/l-after.jsonl
else
 W=4
 if test "$CASE" = squat-both; then W=0; fi
 if test "$CASE" = squat-legacy; then W=2; fi
 "$P" "$D/matrix.py" "$S" "$CASE" "$W" | tee /tmp/l-before.jsonl
 if test "$CASE" = squat-legacy; then
  STRIDE_CH15_SQUAT_NEXT_ROOT="$C" "$P" "$D/matrix.py" "$S" "$CASE" "$W" | tee /tmp/l-after.jsonl
 else
  "$P" "$D/matrix.py" "$C" "$CASE" "$W" | tee /tmp/l-after.jsonl
 fi
fi
"$P" "$D/compare.py" "$CASE"

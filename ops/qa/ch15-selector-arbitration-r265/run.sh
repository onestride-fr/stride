set -euo pipefail
Q=/tmp/ch15-compose-final/demo2
R=/tmp/ch15-pre-forecast/demo2
S=/tmp/ch15-previous-lower/demo2
D=demo2/tests/experiments/salle-variation-ch15
export STRIDE_CHROMIUM="$(command -v google-chrome)"
python3 -m venv .venv
.venv/bin/pip -q install playwright==1.51.0
P=.venv/bin/python
case "$CASE" in
 upper-*|lower-*)
  part="${CASE%%-*}"; E="${CASE#*-}"
  cp "$S/coach-salle-exercise-variation.js" "$R/coach-salle-exercise-variation.js"
  F=arms; N=3
  if test "$part" = lower; then F=glutes; N=4; fi
  "$P" "$D/$part-native.py" "$R" "$F" 0 2 "$E" 90 "$N" | tee /tmp/u-stock
  "$P" "$D/$part-native.py" "$Q" "$F" 1 2 "$E" 90 "$N" | tee /tmp/u-candidate
  "$P" "$D/$part-compare.py" /tmp/u-stock /tmp/u-candidate "$E"
  ;;
 both-confirmed)
  export CH15_COEXIST=1
  "$P" ops/qa/ch15-selector-arbitration-r265/press-coexist.py /tmp/ch15-no-confirmed-accessory/demo2 chest 1 2 confirmed 90 3 after | tee /tmp/both-before
  "$P" ops/qa/ch15-selector-arbitration-r265/press-coexist.py /tmp/ch15-before-arbitrage/demo2 chest 1 2 confirmed 90 3 after | tee /tmp/both-risk
  "$P" ops/qa/ch15-selector-arbitration-r265/press-coexist.py "$Q" chest 1 2 confirmed 90 3 after | tee /tmp/both-after
  "$P" ops/qa/ch15-selector-arbitration-r265/compare-both.py
  ;;
 press-*)
  E="${CASE#press-}"
  "$P" "$D/confirm-press-preview.py" "$R" chest 0 2 "$E" 90 3 before | tee /tmp/p-stock
  "$P" "$D/confirm-press-preview.py" "$Q" chest 1 2 "$E" 90 3 after | tee /tmp/p-candidate
  "$P" "$D/confirm-press-preview-compare.py" /tmp/p-stock /tmp/p-candidate "$E"
  ;;
 rank-*)
  W=2; case "$CASE" in rank-fly|rank-lateral) W=0;; esac
  "$P" /tmp/ch15-rank.py "$S" "$CASE" "$W" | tee /tmp/t-before.jsonl
  "$P" /tmp/ch15-rank.py "$Q" "$CASE" "$W" | tee /tmp/t-after.jsonl
  "$P" /tmp/ch15-rank-compare.py "$CASE"
  ;;
 dos)
  CASE=dos bash ops/qa/coach-ch15-chapter-review-r265/native.sh ;;
esac

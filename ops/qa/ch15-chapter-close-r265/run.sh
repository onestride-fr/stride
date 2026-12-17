set -euo pipefail
S=/tmp/ch15-compose-stock/demo2
R=/tmp/ch15-previous-lower/demo2
C=/tmp/ch15-compose-final/demo2
case "$CASE" in
 pwa|squat-both|hinge-combined) bash ops/qa/ch15-lower-compose-r265/run.sh; exit;;
 dos|trx-salle|muur|box|pull-vertical-cable|pull-five|pull-six)
  bash ops/qa/coach-ch15-chapter-review-r265/native.sh; exit;;
esac
python3 -m venv .venv
.venv/bin/pip -q install playwright==1.51.0
P=.venv/bin/python
export STRIDE_CHROMIUM="$(command -v google-chrome)"
case "$CASE" in
 rank-*)
  W=0
  case "$CASE" in rank-restricted|rank-target-present|rank-unknown) W=2;; esac
  "$P" /tmp/ch15-rank.py "$R" "$CASE" "$W" | tee /tmp/t-before.jsonl
  "$P" /tmp/ch15-rank.py "$C" "$CASE" "$W" | tee /tmp/t-after.jsonl
  "$P" /tmp/ch15-rank-compare.py "$CASE"
  ;;
 *)
  W=2
  case "$CASE" in home-floor|trunk-advanced) W=4;; esac
  "$P" /tmp/ch15-trunk.py "$R" "$CASE" "$W" | tee /tmp/before.jsonl
  Q="$C"
  if test "$CASE" = trunk-legacy; then Q="$R"; export STRIDE_CH15_TRUNK_NEXT_ROOT="$C"; fi
  "$P" /tmp/ch15-trunk.py "$Q" "$CASE" "$W" | tee /tmp/after.jsonl
  "$P" /tmp/ch15-trunk-compare.py "$CASE"
  ;;
esac

set -euo pipefail
D=ops/qa/coach-ch15-chapter-review-r265
F=ops/qa/salle-r265-ch15-combined-native
S=/tmp/ch15-compose-stock/demo2
C=/tmp/ch15-compose-final/demo2
python3 -m venv .venv
.venv/bin/pip -q install playwright==1.51.0
P=.venv/bin/python
export STRIDE_CHROMIUM="$(command -v google-chrome)"
if test "$CASE" = offline; then
 sed -i "s/coach-demo2-v1.0.212-r265/coach-demo2-qa-stock-r265/" "$S/sw.js"
 sed -i "s/coach-demo2-v1.0.212-r265/coach-demo2-qa-ch15-all-r265/" "$C/sw.js"
 "$P" "$D/offline.py" "$S" "$C"
 "$P" "$D/offline.py" "$S" "$C" --legacy-four
 exit 0
fi
function pair() {
 local f="$1" v="$2" w="$3"
 "$P" "$f" "$S" "$v" "$w" | tee "/tmp/$v-before.jsonl"
 "$P" "$f" "$C" "$v" "$w" | tee "/tmp/$v-after.jsonl"
}
case "$CASE" in
 legacy-anchors)
  for pair in "push gym-press-presumed" "pull back3" "knee box-press-presumed"; do
   read -r script fixture <<<"$pair"
   "$P" "$F/$script.py" "$S" "$fixture" 2 | tee "/tmp/$fixture-before.jsonl"
   STRIDE_CH15_NEXT_ROOT="$C" STRIDE_CH15_BOX_NEXT_ROOT="$C" "$P" "$F/$script.py" "$S" "$fixture" 2 | tee "/tmp/$fixture-after.jsonl"
  done
  "$P" "$F/compare.py" old gym-press-presumed back3 box-press-presumed
  ;;
 legacy-pull-venue)
  "$P" "$D/pull-matrix.py" "$S" pull-old 2 | tee /tmp/p-stock.jsonl
  STRIDE_CH15_NEXT_ROOT="$C" "$P" "$D/pull-matrix.py" "$S" pull-old 2 | tee /tmp/p-cand.jsonl
  grep -q '"previousVersionKept": true' /tmp/p-cand.jsonl
  "$P" "$D/pull-compare.py" pull-old ;;
 trx-salle)
  pair "$F/push.py" gym-press-presumed 0
  "$P" "$F/push-compare.py" gym-press-presumed ;;
 muur)
  for f in home-transition-beginner home-transition-known home-transition-partial; do
   pair "$D/wall-matrix.py" "$f" 0
   cp "/tmp/$f-before.jsonl" /tmp/stock.jsonl; cp "/tmp/$f-after.jsonl" /tmp/candidate.jsonl
   "$P" "$D/wall-compare.py" "$f"
  done ;;
 box)
  pair "$F/knee.py" box-press-presumed 0
  "$P" "$F/compare.py" knee box-press-presumed ;;
 dos)
  pair "$F/pull.py" back3 0
  "$P" "$F/pull-compare.py" back3 ;;
 pull-vertical-cable)
  pair "$D/pull-matrix.py" "$CASE" 0
  cp "/tmp/$CASE-before.jsonl" /tmp/p-stock.jsonl; cp "/tmp/$CASE-after.jsonl" /tmp/p-cand.jsonl
  "$P" "$D/pull-compare.py" "$CASE" ;;
 hinge)
  "$P" "$F/hinge.py" "$S" balanced 0 8 hinge-known 60 4 "" regular | tee /tmp/hinge-known-stock.jsonl
  "$P" "$F/hinge.py" "$C" balanced 1 8 hinge-known 60 4 "" regular | tee /tmp/hinge-known-candidate.jsonl
  "$P" "$F/hinge-compare.py" hinge-known ;;
 pull-four|pull-five|pull-six|pull-empty)
  pair "$D/pull-matrix.py" "$CASE" 2
  "$P" "$D/wide.py" "$CASE" ;;
esac

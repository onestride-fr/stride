set -euo pipefail
d=ops/qa/salle-r265-ch15-combined-native
S=/tmp/ch15-compose-stock/demo2
C=demo2
python3 -m venv .venv
.venv/bin/pip -q install playwright==1.51.0
P=.venv/bin/python
export STRIDE_CHROMIUM="$(command -v google-chrome)"
function pair() {
 local runner="$1" case="$2" waves="$3"
 "$P" "$d/$runner.py" "$S" "$case" "$waves" | tee "/tmp/$case-before.jsonl"
 "$P" "$d/$runner.py" "$C" "$case" "$waves" | tee "/tmp/$case-after.jsonl"
}
case "$GROUP" in
 push-cycle)
  pair push gym-press-presumed 0
  "$P" "$d/push-compare.py" gym-press-presumed ;;
 pull-cycle)
  pair pull back3 0
  "$P" "$d/pull-compare.py" back3 ;;
 knee-cycle)
  pair knee box-press-presumed 0
  "$P" "$d/compare.py" knee box-press-presumed ;;
 hinge-cycle)
  for arm in stock candidate; do
   path="$S"; flag=0
   if [ "$arm" = candidate ]; then path="$C"; flag=1; fi
   # Runner originally creates a 4-week programme; this variant creates a real 8-week programme.
   "$P" "$d/hinge.py" "$path" balanced "$flag" 8 hinge-known 60 4 "" regular | tee "/tmp/hinge-known-$arm.jsonl"
  done
  "$P" "$d/hinge-compare.py" hinge-known ;;
 controls)
  for f in box-short box-presumed box-knee-restricted push3; do pair knee "$f" 1; done
  "$P" "$d/compare.py" exact box-short box-presumed box-knee-restricted push3
  for f in gym-confirmed-press gym-trx-presumed gym-push-restricted home-trx; do pair push "$f" 1; done
  "$P" "$d/push-compare.py" gym-confirmed-press gym-trx-presumed gym-push-restricted home-trx
  for f in back3-restricted back3-unavailable shoulder3; do pair pull "$f" 1; done
  "$P" "$d/pull-compare.py" back3-restricted back3-unavailable shoulder3
  for f in hinge-other-gym hinge-partial restricted; do
   "$P" "$d/hinge.py" "$S" balanced 0 1 "$f" 60 4 "" regular | tee "/tmp/$f-stock.jsonl"
   "$P" "$d/hinge.py" "$C" balanced 1 1 "$f" 60 4 "" regular | tee "/tmp/$f-candidate.jsonl"
  done
  "$P" "$d/compare.py" hinge-guards hinge-other-gym hinge-partial restricted ;;
 old-plans)
  for pair in "push gym-press-presumed" "pull back3" "knee box-press-presumed"; do
   read -r script fixture <<<"$pair"
   "$P" "$d/$script.py" "$S" "$fixture" 2 | tee "/tmp/$fixture-before.jsonl"
   STRIDE_CH15_NEXT_ROOT="$C" STRIDE_CH15_BOX_NEXT_ROOT="$C" "$P" "$d/$script.py" "$S" "$fixture" 2 | tee "/tmp/$fixture-after.jsonl"
  done
  "$P" "$d/compare.py" old gym-press-presumed back3 box-press-presumed ;;
 positive-overlap)
  pair overlap box-press-presumed 0
  "$P" "$d/compare.py" overlap box-press-presumed ;;
esac

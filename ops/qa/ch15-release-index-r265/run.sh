set -euo pipefail
D=ops/qa/ch15-release-index-r265
T=/tmp/ch15-release
B=/tmp/ch15-reference-union
R=ops/qa/ch15-retained-station-r265
H=ops/qa/ch15-posterior-hinge-family-r265
V=/tmp/ch15-vertical-src
export STRIDE_CHROMIUM="$(command -v google-chrome)"
case "$CASE" in
 union|pwa|home-floor)
  sed 's@C=/tmp/ch15-reference-union@C=/tmp/ch15-release@' ops/qa/ch15-venue-reference-union-r265/run.sh >/tmp/ch15-union-tests.sh
  bash /tmp/ch15-union-tests.sh; exit;;
 pull-*)
  sed 's@C=/tmp/ch15-compose-final/demo2@C=/tmp/ch15-release@' ops/qa/coach-ch15-chapter-review-r265/native.sh >/tmp/ch15-pull-tests.sh
  bash /tmp/ch15-pull-tests.sh; exit;;
esac
python3 -m venv .venv
.venv/bin/pip -q install playwright==1.51.0
P=.venv/bin/python
case "$CASE" in
 pulley-*)
  "$P" "$R/native.py" /tmp/ch15-compose-final/demo2 "$CASE" 4 | tee /tmp/retain-before.jsonl
  "$P" "$R/native.py" "$T" "$CASE" 4 | tee /tmp/retain-after.jsonl
  "$P" "$R/compare.py" "$CASE";;
 vertical-*)
  W=4; if test "$CASE" = vertical-practiced; then W=8; fi
  "$P" "$V/native.py" "$B" "$CASE" "$W" | tee /tmp/vertical-before.jsonl
  "$P" "$V/native.py" "$T" "$CASE" "$W" | tee /tmp/vertical-after.jsonl
  "$P" "$V/compare.py" "$CASE" "$W";;
 posterior-*)
  "$P" "$H/native.py" "$B" "$CASE" 4 | tee /tmp/hinge-base.jsonl
  "$P" "$H/native.py" "$T" "$CASE" 4 | tee /tmp/hinge-cand.jsonl
  "$P" "$H/compare.py" "$CASE";;
 short-two)
  for which in before after; do
   root="$B"; if test "$which" = after; then root="$T"; fi
   "$P" "$R/native.py" "$root" leg2 4 | tee "/tmp/short-${which}.jsonl"
  done
  "$P" "$D/two.py";;
esac

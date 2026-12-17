set -euo pipefail
D=ops/qa/ch19-ch23-parcours-union-r265
A=/tmp/ch23-backup
C=/tmp/ch15-release
Y=ops/qa/ch23-direct-target-coverage-r265
python3 -m venv .venv
.venv/bin/pip -q install playwright==1.51.0
P=.venv/bin/python
export STRIDE_CHROMIUM="$(command -v google-chrome)"
case "$CASE" in
 context)
  "$P" /tmp/ch19-donors/context.py "$A" stock | tee /tmp/ctx-before
  "$P" /tmp/ch19-donors/context.py "$C" candidate | tee /tmp/ctx-after
  cmp <(grep '^CONTEXT19 \[' /tmp/ctx-before) <(grep '^CONTEXT19 \[' /tmp/ctx-after)
  ;;
 recovery)
  "$P" /tmp/ch19-donors/recovery.py /tmp/ch19-c9-solo candidate | tee /tmp/rec-before
  "$P" /tmp/ch19-donors/recovery.py "$C" composed | tee /tmp/rec-after
  diff -u <(grep '^CASE ' /tmp/rec-before | cut -d' ' -f3-) <(grep '^CASE ' /tmp/rec-after | cut -d' ' -f3-)
  ;;
 combined)
  CH19_CH23_TEST=stock "$P" "$D/joint.py" "$A" push-venue-empty 3 | tee /tmp/joint-before
  CH19_CH23_TEST=candidate "$P" "$D/joint.py" "$C" push-venue-empty 3 | tee /tmp/joint-after
  "$P" "$D/compare.py"
  ;;
 ch23-*)
  v=${CASE#ch23-}
  "$P" "$Y/native.py" "$A" "$v" 4 | tee /tmp/coverage-before.jsonl
  "$P" "$Y/native.py" "$C" "$v" 4 | tee /tmp/coverage-after.jsonl
  "$P" "$D/compare.py" stable
  ;;
esac

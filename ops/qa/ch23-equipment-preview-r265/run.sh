set -euo pipefail
D=ops/qa/ch23-equipment-preview-r265
S=${STOCK:-demo2}
C=/tmp/ch23-equipment-preview-candidate
cp -a "$S" "$C"
python3 "$D/delta.py" "$C/index.html"
git hash-object "$S/index.html" "$C/index.html"; sha256sum "$C/index.html"
for s in coach-safety coach-recovery-advisory coach-reset-options coach-end-bonus-advisory; do node "$C/tests/$s.cjs"; done
export STRIDE_CHROMIUM="$(command -v google-chrome)"
if ! test -x .venv/bin/python; then
 python3 -m venv .venv
 .venv/bin/pip -q install playwright==1.51.0
fi
.venv/bin/python "$D/native.py" "$S" "$CASE" 3 | tee /tmp/equip-before.jsonl
.venv/bin/python "$D/native.py" "$C" "$CASE" 3 | tee /tmp/equip-after.jsonl
python3 "$D/compare.py" "$CASE"

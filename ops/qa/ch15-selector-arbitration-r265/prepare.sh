set -euo pipefail
bash ops/qa/ch15-chapter-close-r265/prepare.sh
Q=/tmp/ch15-compose-final/demo2
G=d0f4d997580efefc77729410f699080b1b9c9299
X=3832a0bc546e40354cf478196093e9367c2b3e88
git fetch --no-tags --depth=1 origin "$X"
git show "$G:demo2/index.html" >/tmp/ch15-d0.html
git show "$G:demo2/coach-salle-exercise-variation.js" >"$Q/coach-salle-exercise-variation.js"
test "$(git hash-object "$Q/coach-salle-exercise-variation.js")" = 81c080b893d45f59c0559feb9769d03e8d36cd29
sed -i 's|coach-salle-exercise-variation.js?v=1|coach-salle-exercise-variation.js?v=2|g' "$Q/sw.js"
git archive "$X" demo2/tests/experiments/salle-variation-ch15 | tar -xf -
mkdir -p /tmp/ch15-before-arbitrage/demo2
cp -a "$Q/." /tmp/ch15-before-arbitrage/demo2/
sed "s/!referenceForecast\&\&!referenceChoice\&\&!rankedAccessory/!referenceForecast\&\&!rankedAccessory/" ops/qa/ch15-selector-arbitration-r265/compose.py >/tmp/ch15-risk.py
python3 /tmp/ch15-risk.py /tmp/ch15-before-arbitrage/demo2/index.html /tmp/ch15-d0.html
python3 ops/qa/ch15-selector-arbitration-r265/compose.py "$Q/index.html" /tmp/ch15-d0.html
git hash-object "$Q/index.html"
sha256sum "$Q/index.html" "$Q/coach-salle-exercise-variation.js"
test "$(git hash-object "$Q/index.html")" = f31ac40d259c59adaf71df5a7d245b07e846a19a
R=/tmp/ch15-pre-forecast/demo2
mkdir -p "$R"; cp -a "$Q/." "$R/"
python3 - "$R/index.html" "$Q/index.html" <<'PY'
from pathlib import Path
import sys,re
r,q=map(Path,sys.argv[1:])
s=r.read_text()
s,n=re.subn(r' const referenceForecast=opts.futurePreview[^\n]+',' const referenceForecast=false;',s)
assert n==1
r.write_text(s)
d=Path('/tmp/ch15-no-confirmed-accessory/demo2');d.mkdir(parents=True)
import shutil
shutil.copytree(q.parent,d,dirs_exist_ok=True)
p=d/'index.html'
s=p.read_text()
assert s.count('if(!referenceForecast&&!referenceChoice&&!rankedAccessory)')==1
p.write_text(s.replace('if(!referenceForecast&&!referenceChoice&&!rankedAccessory)','if(false&&!referenceForecast&&!rankedAccessory)',1))
PY
for s in coach-safety coach-recovery-advisory coach-reset-options coach-end-bonus-advisory; do node "$Q/tests/$s.cjs"; done

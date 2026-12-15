#!/usr/bin/env bash
# Exact r81 -> f140e49 -> isolated candidate. Only local filesystem writes.
set -euo pipefail
P="$(realpath "$1")"
D="$(realpath "$2")"
HERE="$(dirname "$(realpath "$0")")"
C=b86cdc81066accb87ac7042b91594cbbe790818df73acad5ab8667af8116892f
[[ -z "$(ls -A "$D")" ]]
node "$HERE/../package.cjs" "$P" "$D/historical" > "$D/historical-pins.json"
[[ "$(node "$HERE/stage-resumed.cjs" "$D/historical" "$D/candidate")" == "$C" ]]
python3 - "$P" "$D" <<'PY'
import hashlib, json, pathlib, sys
p,d=map(pathlib.Path,sys.argv[1:])
def snapshot(root):
 return {q.relative_to(root).as_posix():hashlib.sha256(q.read_bytes()).hexdigest() for q in root.rglob('*') if q.is_file()}
a,b,c=[snapshot(x) for x in (p,d/'historical',d/'candidate')]
assert set(a)==set(b)==set(c) and len(a)==549
assert [x for x in sorted(a) if b[x]!=c[x]]==['index.html']
expected=['BUILD_REVISION','CHANGELOG.md','VERSION','index.html','release-history.json','sw.js']
assert [x for x in sorted(a) if a[x]!=c[x]]==expected
r=json.loads((d/'historical-pins.json').read_text())
for obj in r['changed']:obj['rehearsal']=c[obj['path']]
assert sum(x.endswith('.webp') for x in c if x.startswith('exercise-art/approved-r8'))==492
(d/'verified-pins.json').write_text(json.dumps(r,indent=2)+'\n')
print('Exact path allowlist: six files; 543 unchanged, including 492 approved WebP and stock Coach.')
PY

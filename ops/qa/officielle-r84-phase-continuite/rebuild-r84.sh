set -euo pipefail
umask 077
d=$(mktemp -d "${TMPDIR:-/tmp}/onestride-r84-replay.XXXXXX")
echo "$d"
cd "$d"
export GIT_TERMINAL_PROMPT=0
# Reads pinned trees only. Shell blocks stop before Pages setup, upload or deploy.
# Browser-only verification is separate; all release build checksums and node tests remain.
git init -q release
git -C release remote add origin https://github.com/onestride-fr/onestride-officiel.git
git -C release fetch --depth=1 --no-tags origin b44031f754b72bc3fda6f144249f31b7c38908be
git -C release checkout -q --detach FETCH_HEAD
test "$(git -C release rev-parse HEAD)" = b44031f754b72bc3fda6f144249f31b7c38908be
python - <<'PY'
from pathlib import Path
import re
wf = Path('release/.github/workflows/pages.yml').read_text().split('      - name: Configurer Pages')[0]
blocks = re.findall(r'^        run: \|\n((?:          .*\n)+)',wf,re.M)
assert len(blocks) == 9, len(blocks)
for i,b in enumerate(blocks,1):
 lines=[line[10:] for line in b.splitlines() if not line.strip().startswith(('npm install','npx playwright','NODE_PATH='))]
 Path(f'build-{i}.sh').write_text('set -euo pipefail\n'+'\n'.join(lines)+'\n')
PY
for i in {1..9}; do bash "build-$i.sh"; done
cd site
sha256sum -c <<'HASHES'
fc20a7d641371ab516fd2921f2186ac3d77903fd8e6a5a96b1709af0c4d6aee2  index.html
66a628dba40a95640052e35613403e64131efcfc31fb9afd2b9307b3c1924f58  sw.js
HASHES
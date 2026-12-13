#!/usr/bin/env python3
"""Ship one approved, hash-locked exercise atlas inside the Demo release."""
import hashlib
import json
import re
import subprocess
import sys
from pathlib import Path

source, demo = (Path(s).resolve() for s in sys.argv[1:3])
lock_path = Path(__file__).with_name('approved-demo-exercise-art.json')
lock = json.loads(lock_path.read_text())
commit = lock['sourceCommit']
if not re.fullmatch(r'[0-9a-f]{40}', commit): raise ValueError('Invalid approved commit')
atlas_path = demo / 'stride-exercise-avatar-atlas.js'
if hashlib.sha256(atlas_path.read_bytes()).hexdigest() != lock['atlasSha256']:
    raise ValueError('Unapproved illustration catalogue change')
atlas = json.loads(re.search(r'=({.*});', atlas_path.read_text()).group(1))
names = {v[0] for v in atlas.values()}
if set(lock['files']) != names or len(atlas) != lock['entries']:
    raise ValueError('Atlas and approved file list differ')
if any(not re.fullmatch(r'emerald-[a-zA-Z0-9-]+\.webp', name) for name in names):
    raise ValueError('Unexpected asset filename in approved pack')
git = ['git','-C',str(source)]
if subprocess.run(git+['cat-file','-e',commit+'^{commit}'],capture_output=True).returncode:
    subprocess.run(git+['fetch','--no-tags','--depth=1','origin',commit],check=True)
out=demo/'exercise-art'/'viren-v1'
out.mkdir(parents=True,exist_ok=False)
for name in sorted(names):
    contents = subprocess.check_output(git+['show',commit+':animation-lab/exercise-images/'+name])
    if hashlib.sha256(contents).hexdigest() != lock['files'][name]:
        raise ValueError('Illustration hash mismatch: '+name)
    (out/name).write_bytes(contents)
(out/'manifest.json').write_bytes(lock_path.read_bytes())
for n in ('stride-session-ui.js','stride-offline-media.js','sw.js'):
    s=(demo/n).read_text()
    if 'exercise-art/viren-v1/' not in s or '../animation-lab/exercise-images/' in s:
        raise ValueError('Runtime still uses the Lab: '+n)
print(f"Demo: {len(atlas)} entries, {len(names)} approved image files copied")

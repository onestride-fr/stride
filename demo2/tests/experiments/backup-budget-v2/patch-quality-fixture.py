"""One-way branch experiment: only build from the exact published r224 copy.
Do not use the generated HTML as release input; this leaves production source unchanged.
"""
from pathlib import Path
from hashlib import sha256
import sys
a,b=map(Path,sys.argv[1:3])
raw=a.read_bytes()
assert sha256(raw).hexdigest()=='ac017e76e403dd8714372c522d7d094b8cdcc7fee1a3108454da3793a71598a9'
s=raw.decode()
start=s.index('function commitFeedback(advancePartial=false)')
end=s.index('function chart(',start)
old="recent.every(x=>x.difficulty==='easy'&&x.fatigue!=='high')"
changed=s[start:end]
assert changed.count(old)==1
changed=changed.replace(old,"recent.every(x=>x?.difficulty==='easy'&&x.fatigue!=='high')")
b.write_text(s[:start]+changed+s[end:])

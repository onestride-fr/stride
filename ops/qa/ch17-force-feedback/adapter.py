from pathlib import Path
from hashlib import sha256
import sys
p=Path(sys.argv[1]); b=p.read_bytes()
assert sha256(b).hexdigest()=="dddb482e63eac6bdb5645c7dffd43d8d5874c9649fef86d20f87d3bf4a9f7d40"
s=b.decode()
def sub(a,b):
 global s
 assert s.count(a)==1, a
 s=s.replace(a,b,1)
sub("function historyEvidence(", """// Native Bilan and historical semantic alias; never infer when unspecified.
const comparableSessionFatigue=value=>value==='medium'||value==='normal';
function historyEvidence(""")
sub("h.feedback?.fatigue==='normal'","comparableSessionFatigue(h.feedback?.fatigue)")
sub("h.feedback.fatigue!=='normal'","!comparableSessionFatigue(h.feedback.fatigue)")
p.write_text(s)
print(sha256(p.read_bytes()).hexdigest())

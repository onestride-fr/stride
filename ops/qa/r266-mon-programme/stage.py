"""Apply the Mon programme replacement to an untouched r266 source file."""
import hashlib
from pathlib import Path
import subprocess as sp
here=Path(__file__).parent
repo=Path.cwd()
base=sp.check_output(['git','show','77571df79deee7e68af3a420e382cbfe07e8a547:demo2/index.html'])
blob=hashlib.sha1(b'blob '+str(len(base)).encode()+b'\0'+base).hexdigest()
assert blob=='e0c4583133787f910861fc69f2d048bf52c5aa9f'
start=b'function strideProgramRoadmap(trigger){'
end=b'function journeyMarkup(p,a,h){'
assert base.count(start)==base.count(end)==1
i,j=base.index(start),base.index(end)
assert i<j
new=(here/'roadmap.js').read_bytes()
out=base[:i]+new+base[j:]
(here/'candidate.html').write_bytes(out)
print('candidate',hashlib.sha256(out).hexdigest())

"""Reuse exact donor functions in a disposable fixture directory. No integration output."""
from pathlib import Path
import sys
p,donor=map(Path,sys.argv[1:])
x,m=p.read_text(),donor.read_text()
def band(s):
 a=s.index('function programSetup(){')
 b=s.index('function coachLevel(){',a)
 return s[a:b]
old,new=band(x),band(m)
assert 'strideReviewProgramRhythm' not in old and 'strideReviewProgramRhythm' in new
assert x.count(old)==1 and 'strideActivityLedger' in x
p.write_text(x.replace(old,new))

from pathlib import Path
import sys
def one(s,x):
 assert s.count(x)==1,x
 return s.index(x)
def before(s,l,r):
 i,j=one(s,l),one(s,r)
 assert j>i
 return s[i:j]
dst=Path(sys.argv[1])
a=dst.read_text()
src=Path(sys.argv[2]).read_text()
for left,right in (
 ("// A completed station stays the reference at its own venue.","function strideConfirmedInclineFallback"),
 (" const local=strideTemporaryKneeStation(","\n}\nlet strideAutoLyingCurl=false;"),
):
 block=before(src,left,right)
 i=one(a,right)
 prefix='\n' if left.startswith(' const local') else ''
 a=a[:i]+prefix+block+a[i:]
marker="w.startsWith('La presse reste ton repère sur la première séance jambes.'))"
i=one(a,marker)
a=a[:i]+marker[:-1]+"||w.startsWith('Presse à cuisses présumée dans ce lieu :'))"+a[i+len(marker):]
assert 'function strideHypertrophyCadenceConsolidates(' not in a
assert a.count('strideTemporaryKneeStation(')==2
dst.write_text(a)

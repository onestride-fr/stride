import json,sys
from pathlib import Path
a,b=(json.loads(Path(f).read_text().splitlines()[-1]) for f in sys.argv[1:])
if a["experience"]!='new':
 assert a==b,(a,b)
 print('FAMILIER: témoin exact',a['variant'],a['focus'])
else:
 D=a['frequency']
 changed=[]
 for i,(x,y) in enumerate(zip(a['native'],b['native'])):
  assert x['kind']==y['kind'] and x['budget']==y['budget'] and x['technique']==y['technique']
  assert len(x['dose'])==len(y['dose'])
  for u,v in zip(x['dose'],y['dose']):
   k,n,reps,rest=u
   if a['focus']=='glutes' and i==9 and k=='press':
    assert u==['press',2,'8–12',90] and v==['press',3,'8–12',90],(u,v)
    continue
   assert [k,n,rest]==[v[0],v[1],v[3]],(x,y)
   if u!=v:
    assert D<=i<2*D and k in x['technique'] and reps=='8–12' and v[2]=='8–10'
    changed.append((i+1,k))
   if i>=2*D:assert u==v
 assert len(changed)>=3,changed
 expected={'row','lat','hip','shoulder'} if a['focus']=='chest' else {'press','row','lat','shoulder'}
 assert {k for i,k in changed}==expected,changed
 print('ADAPTATION PAR PREUVE, SÉRIES/REPOS/REPÈRES INCHANGÉS',a['focus'],changed)

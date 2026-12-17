from pathlib import Path
import json,sys
def read(path):
 return next(x for l in Path(path).read_text().splitlines() if l.startswith('{') and 'attempts' in (x:=json.loads(l)))
a,b=map(read,sys.argv[1:])
assert a['role']==b['role'] and a['finalDays']==b['finalDays'] and a['closures']==b['closures']
changed=0
for x,y in zip(a['attempts'],b['attempts'],strict=True):
 assert (x['week'],x['day'],x['kind'],x['budget'])==(y['week'],y['day'],y['kind'],y['budget'])
 if a['scenario']=='glutesarms3' and x['kind']=='lowerFocus' and (x['week']>1 or x['budget']==65):
  assert y['plan'][-2:]==['curl','tri'] or set(y['plan'])-set(x['plan'])=={'curl','tri'},(x,y)
  assert [k for k in y['plan'] if k not in ['curl','tri']]==x['plan'],(x,y)
  assert [d for d in y['dose'] if d[0] not in ['curl','tri']]==x['dose'],(x,y)
  assert y['room'][1]<=y['budget']
  changed+=1
 else:assert x['plan']==y['plan'] and x['dose']==y['dose'],(x,y)
if a['scenario']=='glutesarms3':assert changed in (3,4)
print('PAIRWISE',a['scenario'],len(a['attempts']),changed)

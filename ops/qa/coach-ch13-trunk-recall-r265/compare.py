from pathlib import Path
import json,sys
def read(path):
 return next(x for l in Path(path).read_text().splitlines() if l.startswith('{') and 'attempts' in (x:=json.loads(l)))
a,b=map(read,sys.argv[1:])
assert a['role']==b['role'] and a['finalDays']==b['finalDays'] and a['closures']==b['closures']
changed=0
for x,y in zip(a['attempts'],b['attempts'],strict=True):
 assert (x['week'],x['day'],x['kind'],x['budget'])==(y['week'],y['day'],y['kind'],y['budget'])
 if a['scenario']=='glutescore3' and x['kind']=='lowerFocus' and x['week']>1 and x['budget']==45:
  assert set(y['plan'])-set(x['plan'])=={'pal'},(x,y)
  assert [k for k in y['plan'] if k!='pal']==x['plan'],(x,y)
  assert [d for d in y['dose'] if d[0]!='pal']==x['dose'],(x,y)
  assert y['planned']<=y['budget']
  changed+=1
 else:assert x['plan']==y['plan'] and x['dose']==y['dose'],(x,y)
assert changed==(3 if a['scenario']=='glutescore3' and a['finalMinutes']==45 else 0)
print('PAIRWISE TRONC',a['scenario'],a['finalMinutes'],len(a['attempts']),changed)

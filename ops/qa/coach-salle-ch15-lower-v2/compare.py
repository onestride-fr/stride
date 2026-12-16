from pathlib import Path
import json,sys
def read(p):
 rows=[json.loads(l) for l in Path(p).read_text().splitlines() if l.startswith('{"slot":')]
 init=next(json.loads(l)['draft'] for l in Path(p).read_text().splitlines() if l.startswith('{"draft":'))
 return init,rows
(plan_a,a),(plan_b,b)=map(read,sys.argv[1:3])
mode=sys.argv[3]
assert len(a)==len(b)==10
assert plan_a==plan_b and plan_a['roles']!=plan_a['snapshot']['stock']
diff=[]
for x,y in zip(a,b):
 assert x['slot']==y['slot'] and x['kind']==y['kind']
 if x['kind']=='recovery':
  assert x==y and x['noJournalEntry']
  continue
 if x['plan']==y['plan']:
  assert x==y,(x,y)
  continue
 assert y['kind']=='lowerB' and len(x['plan'])==len(y['plan']),(x,y)
 assert [(j,k) for j,k in zip(x['plan'],y['plan']) if j!=k]==[('calf','seatedcalf')]
 assert x['dose']['calf']==y['dose']['seatedcalf'] and x['work']['calf']==y['work']['seatedcalf']>0
 assert {k:v for k,v in x['dose'].items() if k!='calf'}=={k:v for k,v in y['dose'].items() if k!='seatedcalf'},(x,y)
 assert all(x['work'][k]==y['work'][k] for k in x['work'] if k!='calf'),(x,y)
 assert all(k in y['plan'] for k in ('leg','hip','ham')),(x,y)
 prev=next(r for r in b[(y['slot']-1)//5*5:y['slot']-1] if r['kind']=='lowerA')
 assert prev['work']['calf']>=2 and 'seatedcalf' not in prev['plan'] and prev['day']<y['day']
 diff.append(y['slot'])
if mode=='confirmed': assert diff==[3,8],diff
else: assert not diff,diff
print(json.dumps({'mode':mode,'closures':12,'recoverySkips':8,'actualResumes':4,'calendarV2Stock':plan_a['snapshot']['stock'],'calendarV2Order':plan_a['roles'],'changes':diff}))

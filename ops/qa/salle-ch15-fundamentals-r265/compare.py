import json,sys
from pathlib import Path
all_admitted=[]
for case in (sys.argv[1:] or ('hinge-known','hinge-unpracticed','hinge-presumed','hinge-absent','restricted','budget-tight','hinge-other-gym','hinge-partial')):
 def read(v):return [x for s in Path('/tmp/'+case+'-'+v+'.jsonl').read_text().splitlines() if (x:=json.loads(s)).get('session')]
 a,b=read('stock'),read('candidate')
 assert len(a)==len(b) and len(a)>0,(case,len(a),len(b))
 assigned=[]
 for x,y in zip(a,b):
  new=[k for k in y['plan'] if k not in x['plan']]
  assert y['session']==x['session'] and x['kind']==y['kind'],(case,x['session'])
  assert [k for k in y['plan'] if k not in new]==x['plan'],(case,x['session'],x['plan'],y['plan'])
  assert {k:y['dose'][k] for k in x['plan']}==x['dose'],(case,x['session'],x['dose'],y['dose'])
  assert y['estimate']['planned']<=y['estimate']['target'],(case,y['estimate'])
  if new:
   assert case=='hinge-known' and new==['kbdead'] and y['kind']=='lowerB',(case,y['session'],new)
   assert y['dose']['kbdead']['sets']==2 and y['work']['kbdead']==2 and 'ham' in y['plan']
   assigned.append([y['session'],x['estimate']['planned'],y['estimate']['planned']])
 if case=='hinge-known':assert assigned,case
 else:assert not assigned,(case,assigned)
 all_admitted.extend(assigned)
 print(json.dumps({'case':case,'nativeClosuresEachArm':len(a),'addedHinge':assigned,'existingPrescriptionsFieldForField':True}))
assert all_admitted

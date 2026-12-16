import json,sys
from pathlib import Path
mode,*fixtures=sys.argv[1:]
for f in fixtures:
 if mode=='hinge-guards':
  s,c=([x for l in Path(f'/tmp/{f}-{arm}.jsonl').read_text().splitlines() if (x:=json.loads(l)).get('session')] for arm in ['stock','candidate'])
  assert len(s)==len(c)==4 and s==c,f
  continue
 a,b=([json.loads(l) for l in Path(f'/tmp/{f}-{arm}.jsonl').read_text().splitlines()] for arm in ['before','after'])
 s,c=([x for x in rows if x.get('slot')] for rows in [a,b])
 assert s and len(s)==len(c),(f,len(s),len(c))
 if mode in ('exact','old'):
  if mode=='old':
   assert any(x.get('oldProgrammeIntact') or x.get('oldPlanIntact') or x.get('legacyIntact') for x in b),[x for x in b if not x.get('slot')]
  assert s==c,f
  print(json.dumps({'fixture':f,'mode':mode,'identicalSlots':len(s)}))
  continue
 assert len(s)==24,len(s)
 matched=0; replacements=0; hinges=0; shape=[set(),set()]
 for x,y in zip(s,c):
  assert (x['slot'],x['kind'])==(y['slot'],y['kind'])
  if not x.get('plan'):
   assert x==y
   continue
  assert y['previewPlan']==y['plan'] and y['estimate']['planned']<=y['estimate']['target'],(f,y)
  extra=set(y['plan'])-set(x['plan'])-{'stepup'}
  assert not extra or mode=='overlap' and extra=={'kbdead'} and y['kind']=='lowerB',(mode,x['plan'],y['plan'])
  assert [k for k in y['plan'] if k not in extra]==['stepup' if k=='leg' and 'stepup' in y['plan'] else k for k in x['plan']],(x,y)
  if 'stepup' in y['plan'] and 'leg' in x['plan']:
   assert x['dose']['leg']['sets']==y['dose']['stepup']['sets']
   assert x['coverage']['leg']==y['coverage']['stepup']
   replacements+=1
  if extra:
   assert y['dose']['kbdead']['sets']==2 and 'ham' in y['plan']
   hinges+=1
  for k in set(x['plan'])&set(y['plan']):
   assert x['dose'][k]==y['dose'][k],(x['slot'],k,x['dose'][k],y['dose'][k])
   matched+=1
  for stock,record in enumerate((x,y)):shape[stock].add(tuple(record['plan']))
 assert replacements>=8,(mode,replacements)
 print(json.dumps({'fixture':f,'mode':mode,'slots':len(s),'replacements':replacements,'additiveHinge':hinges,'matchedDoses':matched,'uniquePlanSignatures':[len(x) for x in shape]}))

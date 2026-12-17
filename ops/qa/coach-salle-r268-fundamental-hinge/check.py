import json,pathlib,sys,collections
root=pathlib.Path(sys.argv[1])
s,c=[json.loads((root/f'{arm}-projected.json').read_text()) for arm in ['stock','candidate']]
assert len(s)==len(c)==192
changed=collections.Counter()
for old,new in zip(s,c):
 assert {k:v for k,v in old.items() if k!='plans'}=={k:v for k,v in new.items() if k!='plans'}
 assert len(old['plans'])==len(new['plans'])==24
 for x,y in zip(old['plans'],new['plans']):
  assert (x['kind'],x['valid'],x['phase'])==(y['kind'],y['valid'],y['phase'])
  assert len(x['rows'])==len(y['rows'])
  d=[(a,b) for a,b in zip(x['rows'],y['rows']) if a!=b]
  if not d:continue
  assert new['focus'] in {'glutes','legs'} and new['mixed'] and new['experience']=='familiar' and new['mode'] in {'normal','held-hinge','bar-confirmed','bar-presumed'}
  assert y['kind']=='lowerB' and len(d)==1, (d,y['kind'])
  a,b=d[0]
  assert a['k']=='legext' and b['k'] in {'kbdead','rdl'} and b['confirmed'] and b['allowed']
  assert a['dose']['sets']==b['dose']['sets']
  assert y['estimate']['planned']<=y['estimate']['target']
  assert {'squat','hipExt'}<=set(r['pattern'] for r in y['rows'])
  if b['k']=='rdl':
   assert new['mode']=='bar-confirmed'
  changed[(new['focus'],new['mode'],b['k'])]+=1
print('Projections modifiées',dict(changed),flush=True)
assert changed
def native(arm):return [json.loads(l) for l in (root/f'{arm}-native.jsonl').read_text().splitlines()]
a,b=native('stock'),native('candidate')
assert len(a)==len(b)==12
worked=[]
for x,y in zip(a,b):
 p,q=[z['actual']['plan'] for z in (x,y)]
 assert (x['slot'],x['focus'],x['mixed'])==(y['slot'],y['focus'],y['mixed'])
 print(y['focus'],y['mixed'],y['level'],y['slot'],p,'→',q,flush=True)
 assert len(p)==len(q)
 for sample in (x,y):
  assert sample['actual']['plan']==sample['journal']['originalPlan']
  assert sample['journal']['sessionNumber']==sample['slot']
 if p!=q:
  assert y['focus']=='legs' and y['mixed'] and y['slot']==3 and y['actual']['kind']=='lowerB'
  added=set(q)-set(p)
  assert len(added)==1 and set(p)-set(q)=={'legext'}, (p,q)
  k=next(iter(added))
  assert k in {'kbdead','rdl'} and [move for move in p if move!='legext']==[move for move in q if move!=k], (p,q)
  assert x['actual']['doses']['legext']['sets']==y['actual']['doses'][k]['sets']
  for common in set(p)&set(q):
   assert x['actual']['doses'][common]==y['actual']['doses'][common], (common,x['actual']['doses'][common],y['actual']['doses'][common])
  if k=='rdl':assert y['level']=='advanced'
  assert any(z.get('k')==k and z.get('status')=='complete' and z.get('reps',0)>0 for z in y['journal']['logs'])
  worked.append((y['level'],k))
assert ('regular','kbdead') in worked, worked
print('Charnières réalisées',worked)
print('24 clôtures natives ; réaffectation unique avec vrais sets, programme et anciennes entrées préservées')

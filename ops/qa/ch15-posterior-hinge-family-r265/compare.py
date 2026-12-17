import json,sys
case=sys.argv[1];positives=('posterior-sparse-cap','posterior-sparse-cap-pont')
def load(side):
 vals=[json.loads(l) for l in open('/tmp/hinge-'+side+'.jsonl')]
 return [x for x in vals if 'plan' in x and 'dose' in x],vals[-1]['naturalClosures']
(a,na),(b,nb)=map(load,('base','cand'))
assert len(a)==len(b)==na==nb==(16 if case.endswith('jan') else 12)
used=[]; controls=0; drift=[]
for x,y in zip(a,b):
 assert x['slot']==y['slot'] and x['kind']==y['kind']
 if any(w.startswith('Aucun leg curl utilisable') for w in y['warnings']):
  assert case in positives and y['kind']=='lowerB'
  assert set(['ham','lyingham','standingham']).isdisjoint(y['plan'])
  c=y['sameHistory']; assert c['plan']==[k for k in y['plan'] if k!='kbdead']
  assert y['dose']['kbdead']['sets']==2 and y['estimate']['planned']<=y['minuteBudget']
  for k in c['plan']:
   assert c['details'][k]==y['dose'][k],(case,x['slot'],k)
   controls+=1
  used.append(x['slot'])
 elif not used:
  assert x['plan']==y['plan'] and x['dose']==y['dose'],(case,x['slot'])
 if y['plan']!=x['plan'] and not any(w.startswith('Aucun leg curl utilisable') for w in y['warnings']):drift.append(x['slot'])
assert bool(used)==(case in positives),(case,used)
print('HINGE GAP',json.dumps({'case':case,'closuresEachArm':na,'addedAt':used,'exactNeighborRowsSameHistory':controls,'trajectoryOtherChanges':drift}))

import sys,json
case=sys.argv[1];weeks=int(sys.argv[2])
def load(side):
 vals=[json.loads(l) for l in open('/tmp/vertical-'+side+'.jsonl')]
 return { 'rows':[x for x in vals if 'plan' in x and 'dose' in x],
  'load':{(x['slot'],x['workStation']):x['firstLoad'] for x in vals if 'workStation' in x},
  'n':vals[-1]['naturalClosures']}
a,b=map(load,['before','after'])
assert len(a['rows'])==len(b['rows'])==a['n']==b['n']==weeks*(4 if case.endswith('4') else 3)
changes=[];exact=0;same=0
for x,y in zip(a['rows'],b['rows']):
 assert (x['kind'],x['slot'])==(y['kind'],y['slot'])
 if x['plan']!=y['plan']:
  assert case in ('vertical-practiced','vertical-practiced4','vertical-short'),(case,x,y)
  assert y['plan']==['dbshoulder' if k=='shoulder' else k for k in x['plan']],(case,x,y)
  assert any(w.startswith('Le développé épaules haltères est déjà pratiqué') for w in y['warnings'])
  changes.append(x['slot'])
  c=y['sameHistory']
  assert c['plan']==['shoulder' if k=='dbshoulder' else k for k in y['plan']]
  for k in c['plan']:
   if k=='shoulder':
    assert all(c['details'][k][part]==y['dose']['dbshoulder'][part] for part in ('sets','reps','rest','minutes'))
   else:
    assert c['details'][k]==y['dose'][k],(case,x['slot'],k,c['details'][k],y['dose'][k])
    same+=1
 if x['plan']==y['plan'] and not changes:
  assert x['dose']==y['dose'],(case,x,y)
 for k in x['plan']:
  nk='dbshoulder' if k=='shoulder' and x['slot'] in changes else k
  if x['dose'][k]==y['dose'][nk]:exact+=1
assert changes if case in ('vertical-practiced','vertical-practiced4','vertical-short') else not changes,(case,changes)
if changes:assert b['load'][(changes[0],'dbshoulder')]=='37'
print('VERTICAL FAMILY',json.dumps({'case':case,'naturalClosuresPerArm':a['n'],'changes':changes,'identicalRows':exact,'neighborsSameHistory':same,'localShoulderReference':a['load'].get((1,'shoulder'))}))

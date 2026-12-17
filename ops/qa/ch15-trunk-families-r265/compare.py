import json,sys
def read(name):
 return [x for l in open('/tmp/'+name+'.jsonl') if (x:=json.loads(l)).get('slot')]
a,b=read('before'),read('after')
assert len(a)==len(b) and len(a)>0
case=sys.argv[1]
changes=0; common=0
for x,y in zip(a,b):
 assert x['slot']==y['slot']
 assert x['kind']==y['kind']
 normal=(x['plan']==y['plan'] and x['dose']==y['dose'])
 if normal:continue
 if case=='trunk-advanced':
  assert x['kind']=='upperB' and 'pal' in x['plan'],(x['slot'],x['plan'],y['plan'])
  assert ['crunch' if k=='pal' else k for k in x['plan']]==y['plan']
  assert all(x['dose'][k]==y['dose'][k] for k in x['plan'] if k!='pal'),(x,y)
  p,c=x['dose']['pal'],y['dose']['crunch']
  assert c['minutes']<=p['minutes'] and c['sets']==p['sets'] and c['rest']==p['rest'] and c['reps']=='10–12'
 elif case=='home-floor':
  assert y['slot']%4==1 and 'plank' not in x['plan']
  assert [k for k in y['plan'] if k!='plank']==x['plan']
  assert y['plan'][-2:]==['plank','strideCool']
  assert all(x['dose'][k]==y['dose'][k] for k in x['plan'])
  assert y['dose']['plank']['holdSeconds']==25 and y['dose']['plank']['sets']==2
 else:raise AssertionError((case,x['slot'],x['plan'],y['plan']))
 assert y['estimate']['planned']<=y['minuteBudget']
 changes+=1
 common+=len(set(x['plan'])&set(y['plan']))
assert changes==(4 if case in ('trunk-advanced','home-floor') else 0),(case,changes)
print(f'CH15 TRONC AB {case} {len(a)} créneaux par bras, {changes} changements, {common} doses voisines identiques')

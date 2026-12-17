import json,sys
def data(side):return [x for l in open('/tmp/l-'+side+'.jsonl') if (x:=json.loads(l)).get('plan')]
a,b=map(data,('before','after'))
assert len(a)==len(b)==32
squat=calf=hinge=other=0
for x,y in zip(a,b):
 assert x['kind']==y['kind'] and x['estimate']==y['estimate'],(x,y)
 order=x['plan'];repl={}
 if x['kind']=='lowerB':
  assert 'leg' in order and 'hack' in y['plan'] and 'ham' in y['plan'] and 'hip' in y['plan']
  repl['leg']='hack';squat+=1
  if 'seatedcalf' in y['plan']:
   assert 'calf' in order and 'calf' not in y['plan']
   repl['calf']='seatedcalf';calf+=1
 if 'kbdead' in order:
  assert 'kbdead' in y['plan'] and 'hack' in y['plan']
  hinge+=1
 assert [repl.get(k,k) for k in order]==y['plan'],(x['kind'],order,y['plan'])
 for k in order:
  assert x['dose'][k]==y['dose'][repl.get(k,k)],(x['kind'],k,x['dose'][k],y['dose'][repl.get(k,k)])
  if k not in repl:other+=1
case=sys.argv[1]
assert squat==8
if case=='hinge-combined':assert calf>0 and hinge>0
print('CH15 UNION',case,'32 clôtures/bras, Hack',squat,'mollets assis',calf,'coexiste charnière',hinge,'doses voisines',other)

import json
def read(p):return [x for l in open(p) if 'session' in (x:=json.loads(l))]
a,b=map(read,('/tmp/both-before','/tmp/both-after'))
assert len(a)==len(b)==6
paired=[]
for x,y in zip(a,b):
 assert x['session']==y['session'] and x['kind']==y['kind']
 if 'dbpress' in x['plan']: assert 'dbpress' in y['plan'] and x['dose']['dbpress']==y['dose']['dbpress']
 if 'pec' in x['plan'] and 'cablefly' in y['plan']:
  assert [k if k!='pec' else 'cablefly' for k in x['plan']]==y['plan']
  for z in set(x['plan'])&set(y['plan']): assert x['dose'][z]==y['dose'][z],(x['session'],z,x['dose'][z],y['dose'][z])
  for f in ('sets','rest','reps','minutes'):assert x['dose']['pec'][f]==y['dose']['cablefly'][f]
  if 'dbpress' in y['plan']:paired.append(y['session'])
 else: assert x==y,(x,y)
assert paired, (a[0]['plan'],b[0]['plan'])
print('PREUVE COEXISTENCE séance(s)',paired)

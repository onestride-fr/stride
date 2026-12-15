import json,sys,collections
x,y=(json.load(open(p)) for p in sys.argv[1:]); assert len(x)==len(y)
tot=collections.Counter();examples=[]
for a,b in zip(x,y):
 assert {k:v for k,v in a.items() if k!='windows'}=={k:v for k,v in b.items() if k!='windows'}
 assert len(a['windows'])==len(b['windows'])
 for i,(u,v) in enumerate(zip(a['windows'],b['windows'])):
  tot['windows']+=1
  assert u.get('stock')==v.get('stock')
  tot['stockProbeWins']+=bool(u.get('win'));tot['trialProbeWins']+=bool(v.get('win'))
  tot[v['reason']]+=1
  tot.update(v.get('diag',{}))
  if v.get('win') and len(examples)<3:
   w=v['win'];j=w['slot'];examples.append(dict(profile={k:v for k,v in a.items() if k!='windows'},week=i,slot=j,new=w['k'],baseline=v['stock'][j],trial=w['full'][j]))
print(json.dumps(dict(profiles=len(x),totals=tot,examples=examples)))

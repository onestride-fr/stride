import sys,json
rows=[json.loads(s) for s in open(sys.argv[1]) if s.startswith('{"side"')]
a,b=[{r['case']:r for r in rows if r['side']==arm} for arm in (0,1)]
assert a.keys()==b.keys() and len(a)==16
def dose(r):return r['active']['details'].get(r['probe']['key'])
corrections={'mismatch','lateRest','gap','substitute','unconfirmed','newGoal','wrongKind'}
for k in a:
 x,y=a[k],b[k]
 assert x['active']['plan']==y['active']['plan'],(k,x,y)
 assert x['predicted']['estimate']==y['predicted']['estimate'],k
 assert x['closed']==y['closed'],k
 if k in corrections:
  assert dose(x) and dose(x)[1]=='5–7' and dose(y) and dose(y)[1]=='6–8' and not dose(y)[3],(k,dose(x),dose(y))
  assert dose(x)[::2]==dose(y)[::2] and {n:v for n,v in x['active']['details'].items() if n!=x['probe']['key']}=={n:v for n,v in y['active']['details'].items() if n!=y['probe']['key']},(k,x,y)
 else:
  assert x['active']['details']==y['active']['details'],(k,dose(x),dose(y))
assert dose(b['good'])[3]=='start' and dose(b['lateBlock'])[3]=='continue'
assert not any(q[3] for q in b['hypertrophy']['active']['details'].values())
print('16 profils A/B : 7 preuves Force insuffisantes retenues au repère habituel, 9 limites et positifs intacts')

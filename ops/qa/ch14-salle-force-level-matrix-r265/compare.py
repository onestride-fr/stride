import sys,json,pathlib
a,b=(json.loads(pathlib.Path(p).read_text().splitlines()[-1]) for p in sys.argv[1:])
if a['variant']!='regular-new' or a['focus']!='strength':
 assert a==b,(a,b)
 print('TÉMOIN STRICT',a['variant'],a['focus'],a['frequency'],a['time'])
else:
 assert len(a['native'])==len(b['native'])
 def moves(z):return {k:(n,r,s) for k,n,r,s in z['dose']}
 x,y=map(moves,(a['native'][0],b['native'][0]))
 repere=set(x)&{'leg','hip','press','row','lat','shoulder'}
 assert repere and repere.issubset(y),(x,y)
 changes=[k for k in repere if x[k][0]==3 and y[k][0]==2 and x[k][1:]==y[k][1:]]
 assert changes,(x,y)
 assert list(y)[0]=='bike'
 for x,z in zip(a['native'],b['native']):
  assert x['kind']==z['kind'] and x['budget']==z['budget']
  assert all(n<=3 for k,n,r,s in z['dose'])
 print('DÉCOUPLAGE FORCE',a['frequency'],a['time'],sorted(changes),x,z)

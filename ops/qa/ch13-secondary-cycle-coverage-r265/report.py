import sys,json
from collections import defaultdict
entries=[json.loads(s) for s in open(sys.argv[1])]
out=defaultdict(list)
print(next(x for x in entries if x.get('nativeObjectivesPreview'))['nativeObjectivesPreview'])
for s in entries:
 if 'slot' in s: out[(s['slot']-1)//int(sys.argv[2])+1].append(s)
for week,cases in out.items():
 totals=defaultdict(int)
 for c in cases:
  for k,m in c.get('coverage',{}).items(): totals[m]+=c['dose'][k]['sets']
 print("Week",week,cases[0].get('phase'),"roles",[c['kind'] for c in cases],"direct sets incl. warmups",dict(totals))
 for c in cases:print(c['slot'],c['kind'],[(k,c['coverage'][k],c['dose'][k]['sets']) for k in c.get('plan',[])],c.get('warnings',[]))
print(entries[-1])

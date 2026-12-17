import sys,json
from pathlib import Path
def report(f):
 d=[json.loads(x) for x in Path(f).read_text().splitlines() if x.startswith('{')]
 return d[-1],next(z['week3Evidence'] for z in d if 'week3Evidence' in z)
(a,ea),(b,eb)=map(report,sys.argv[1:])
assert a['focus']==b['focus']=='glutes'
dose=lambda x,i,k:next(d for d in x['native'][i]['dose'] if d[0]==k)
assert dose(a,5,'press')==dose(b,5,'press')==['press',2,'8–10',90]
assert dose(a,9,'press')==['press',3,'8–12',90] and dose(b,9,'press')==['press',2,'8–12',90]
assert dose(a,9,'row')==['row',2,'8–12',90] and dose(b,9,'row')==['row',3,'8–12',90]
assert 'press' not in a['native'][9]['technique'] and 'press' in b['native'][9]['technique']
assert ea['press']['planned']==2 and eb['press']['planned']==0
assert ea['row']==eb['row'] and ea['row']['planned']==2, (ea,eb)
assert all(v['actual']==[8,8] and v['target']['reps']=='8–10' and v['target']['rest']==90 for v in ea['row']['days'])
assert all(v['actual']==[8,8] for v in ea['press']['days']) and eb['press']['days'][-1]['actual']==[6,6]
for i,(x,y) in enumerate(zip(a['native'],b['native'])):
 assert x['kind']==y['kind'] and sum(k[1] for k in x['dose'])==sum(k[1] for k in y['dose'])
 if i!=9:assert x==y
 else:assert [z for z in x['dose'] if z[0] not in ('press','row')]==[z for z in y['dose'] if z[0] not in ('press','row')]
print('Deux preuves indépendantes sur le rowing, série refusée à la Press si six reps, volume total et autres doses identiques')

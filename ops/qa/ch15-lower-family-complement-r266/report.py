import json,sys
from collections import Counter
rows=[json.loads(s) for s in open(sys.argv[1])]
matrix=next(x['trueCatalogueMatrix'] for x in rows if 'trueCatalogueMatrix' in x)
steps=[s for s in rows if 'plan' in s]
counts=Counter(k for s in steps for k in s['plan'])
print('case',rows[-1]); print(next((x['postLossMatrix'] for x in rows if 'postLossMatrix' in x),None))
for k in matrix:print(k,counts[k],matrix[k])
for s in steps:
 print(s['slot'], s['kind'], s['estimate']['planned'],[(k,s['coverage'][k],s['dose'][k]['sets'],s['dose'][k]['reps']) for k in s['plan']])

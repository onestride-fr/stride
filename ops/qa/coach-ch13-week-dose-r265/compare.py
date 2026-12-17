import sys,json
from pathlib import Path
def result(p):
 for l in Path(p).read_text().splitlines():
  if l.startswith('{'):
   x=json.loads(l)
   if 'attempts' in x:
    del x['recoveryMenu']
    return x
 return None
a,b=map(result,sys.argv[1:]);assert a==b,(a,b)
if a:print('PRESCRIPTIONS ET PARCOURS IDENTIQUES',a['scenario'],len(a['attempts']))

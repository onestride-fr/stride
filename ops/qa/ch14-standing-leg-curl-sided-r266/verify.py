from pathlib import Path
import json,sys
def read(p):return [json.loads(x) for x in Path(p).read_text().splitlines() if x.startswith('{')]
a,b=map(read,sys.argv[2:]);case=sys.argv[1]
ps=lambda ar:[row['proved'] for row in ar if 'proved' in row]
assert a[-1]['naturalClosures']==b[-1]['naturalClosures']>0
x,y=ps(a),ps(b)
if case.startswith('lower-standing-only'):
 for side,rows in [(False,x),(True,y)]:
  hits=[z for z in rows if z['key']=='standingham'];assert hits and all(z['side']==side for z in hits)
  if side:assert all(z['target']=='10–15 par côté' and z['minutes']>z['sets'] for z in hits)
 assert all(z['key']!='ham' for z in y)
else:
 assert x==y
 if case=='lower-side-stepup':assert any(z['key']=='stepup' for z in y)
 else:assert any(z['key']=='ham' for z in y)
print(case,a[-1]['naturalClosures'],b[-1]['naturalClosures'],'A/B',x,y)

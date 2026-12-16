"""Validate diagnosed behavior, not only labels, in the native run logs."""
import json
from collections import Counter
import sys
def read(file):
 out=[]
 for row in open(file):
  if row.startswith('{'):out.append(json.loads(row))
 return out
scenario, before, after=sys.argv[1:]
x,y=(read(file) for file in (before,after))
a,b=(next(k['draft'] for k in c if 'draft' in k) for c in (x,y))
f=len(a['roles'])
xx,yy=([k for k in c if 'slot' in k and k['slot']<=f] for c in (x,y))
def adjacent(rows, days):
 first=1
 offset=sorted((d+7-first)%7 for d in days)
 hard={offset[i] for i,r in enumerate(rows) if r['kind']!='recovery'}
 return sum((d+1)%7 in hard for d in hard)
def direct(rows):
 return sum(r.get('dose',{}).get(k,{}).get('sets',0) for r in rows for k in ('hip','kick','abduct'))
assert len(xx)==len(yy)==f
assert Counter(r['kind'] for r in xx)==Counter(r['kind'] for r in yy)
if scenario in ('four','five','six'):
 assert yy[0]['kind']!='recovery' and max(0,adjacent(yy,b['days']))<=adjacent(xx,a['days'])
 if scenario=='four': assert xx[0]['kind']=='recovery'
 else: assert adjacent(yy,b['days'])<adjacent(xx,a['days'])
 assert direct(yy)>=direct(xx)>0,(scenario,direct(xx),direct(yy))
 assert any(r.get('plan') for r in yy if r['kind']=='upperA')
 print(json.dumps({'scenario':scenario,'firstBefore':xx[0]['kind'],'firstAfter':yy[0]['kind'],'adjacentBefore':adjacent(xx,a['days']),'adjacentAfter':adjacent(yy,b['days']),'gluteSetsBefore':direct(xx),'gluteSetsAfter':direct(yy)}))
else:
 assert xx==yy, (scenario, "control prescriptions changed", xx, yy)
 print(json.dumps({'scenario':scenario,'firstWeekPrescriptionsIdentical':True}))

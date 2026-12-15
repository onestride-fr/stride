import json,sys
from collections import Counter
def read(f):
 rows=[]; offers=[]
 for l in open(f):
  if not l.startswith('{'):continue
  x=json.loads(l)
  if 'n'in x:rows.append(x)
  if 'rotationOffered'in x:offers.append(x)
 assert len(rows)==15,(f,len(rows))
 return rows,offers
a,b,c,p=(read(f) for f in sys.argv[1:])
def weekly(rows):
 out=[]
 for i in range(0,15,3):
  r=rows[i:i+3];volume=Counter()
  for s in r:
   for k,(sets,reps,rest) in s['setRepsRest'].items():
    if s['muscles'].get(k):volume[s['muscles'][k]]+=sets
  out.append(dict(weeklyDirect=volume,plans=[s['plan'] for s in r],doses=[s['setRepsRest'] for s in r]))
 return out
def changes(stock,test):
 out=[]
 for a,b in zip(stock,test):
  r=set(a['plan']);s=set(b['plan'])
  k=[x for x in r&s if a['setRepsRest'][x]!=b['setRepsRest'][x]]
  if r!=s or k:out.append(dict(n=a['n'],out=sorted(r-s),enter=sorted(s-r),changedDoses=k))
 return out
def repeated(d):
 n=0;diff=[]
 for i in range(3,15):
  a,b=d[i-3],d[i];xs=set(a['plan']);ys=set(b['plan'])
  dose=[k for k in xs&ys if a['setRepsRest'][k]!=b['setRepsRest'][k]]
  n+=int(xs==ys and not dose)
  if xs!=ys or dose:diff.append(dict(n=b['n'],previous=n,removed=sorted(xs-ys),added=sorted(ys-xs),changedDose=dose))
 return n,diff
print(json.dumps({'closed':[len(i[0]) for i in (a,b,c,p)],'singleVsStock':changes(a[0],b[0]),'durableVsStock':changes(a[0],c[0]),'durableOffers':c[1],'stockGluteRepeat':repeated(a[0]),'stockPecRepeat':repeated(p[0]),'stockGluteWeekly':[x['weeklyDirect'] for x in weekly(a[0])],'durableWeekly':[x['weeklyDirect'] for x in weekly(c[0])],'stockPecWeekly':[x['weeklyDirect'] for x in weekly(p[0])]},ensure_ascii=False))

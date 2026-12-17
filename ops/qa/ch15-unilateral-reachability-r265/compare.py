import json,sys,copy
f=sys.argv[1]
a,b=([json.loads(l) for l in open('/tmp/u-'+arm+'.jsonl')] for arm in ('before','after'))
s,c=([r for r in rows if r.get('slot')] for rows in (a,b))
assert s and len(s)==len(c)
if f not in ('unilateral-all','unilateral-four'):
 assert s==c,(f,next(((x,y) for x,y in zip(s,c) if x!=y),None))
 if f=='unilateral-old':assert any(x.get('previousVersionKept') for x in b)
 if f=='unilateral-only':
  assert all('cableone' in x['plan'] and x['dose']['cableone']['reps']=='8–10 par côté' for x in c if x['kind'].startswith('upper'))
 print(json.dumps({'fixture':f,'identicalSlots':len(c)}));raise SystemExit(0)
count=neighbors=anchors=0
advisory=[]
def normalize(x,y):
 x,y=copy.deepcopy(x),copy.deepcopy(y)
 a=x.get('dose',{}).get('row',{});b=y.get('dose',{}).get('row',{})
 p,bq=a.get('cycleTarget'),b.get('cycleTarget')
 if p!=bq and x.get('kind')=='upperA' and p=={'action':'hold','reason':'maintain'} and bq in (
  {'action':'hold','reason':'reference'},{'action':'hold','reason':'stable_reps'}):
  advisory.append((x['slot'],p['reason'],bq['reason']))
  a.pop('cycleTarget',None);b.pop('cycleTarget',None)
 return x,y
for x,y in zip(s,c):
 assert x['slot']==y['slot'] and x['kind']==y['kind']
 if x['kind']!='upperB':
  x_fixed,y_fixed=normalize(x,y)
  assert x_fixed==y_fixed,(f,x['slot'],x['plan'],y['plan'])
  anchors+=x['kind']=='upperA' and 'row' in x['plan']
 else:
  assert y['plan']==['cableone' if k=='row' else k for k in x['plan']],(f,x['slot'],x['plan'],y['plan'])
  assert 'lat' in y['plan'] or 'cablelatbar' in y['plan']
  p,q=x['dose']['row'],y['dose']['cableone']
  assert p['sets']==q['sets'] and p['rest']==q['rest'] and p['intensity']==q['intensity']
  assert q['reps']=='8–10 par côté' and q['minutes']>=p['minutes']
  assert y['estimate']['planned']<=y['estimate']['target']
  assert y['estimate']['planned']-x['estimate']['planned']==q['minutes']-p['minutes']
  assert 'cycleTarget' not in q
  count+=1
 for k in set(x.get('plan',[]))&set(y.get('plan',[])):
  if not (k=='row' and x['kind']=='upperA' and any(a[0]==x['slot'] for a in advisory)):
   assert x['dose'][k]==y['dose'][k],(f,x['slot'],k,x['dose'][k],y['dose'][k])
  neighbors+=1
assert anchors==count==8,(len(s),anchors,count)
print(json.dumps({'fixture':f,'closures':len(s),'bilateralA':anchors,'unilateralB':count,'neighborDosesExact':neighbors-len(set(advisory)),'advisoryOnly':sorted(set(advisory))}))

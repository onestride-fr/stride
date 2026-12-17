import json,sys
case=sys.argv[1]
a,b=([json.loads(l) for l in open('/tmp/t-'+side+'.jsonl')] for side in ('before','after'))
s,c=([r for r in arm if r.get('slot')] for arm in (a,b))
assert len(s)==len(c)>0
positive=('rank-fly','rank-lateral','rank-curl','rank-mixed','rank-low-time')
if case not in positive:
 assert s==c,(case,next(((x,y) for x,y in zip(s,c) if x!=y),None))
 if case=='rank-legacy':assert any(x.get('oldProgrammeIntact') for x in b)
 print(json.dumps({'case':case,'identicalSlots':len(s)}))
 raise SystemExit(0)
stats=next(x['inventory'] for x in b if 'inventory' in x)
pairs={'pec':'cablefly','lateral':'dblateral','curl':'cablebarcurl'}
count={};neighbors=0;notes=[]
for x,y in zip(s,c):
 assert x['slot']==y['slot'] and x['kind']==y['kind']
 assert x['estimate']==y['estimate'],(case,x['slot'],x['estimate'],y['estimate'])
 replacements={k:v for k,v in pairs.items() if k in x['plan'] and k not in y['plan'] and v in y['plan']}
 assert y['plan']==[replacements.get(k,k) for k in x['plan']],(case,x['slot'],x['plan'],y['plan'])
 for k,v in replacements.items():
  assert stats[v]['confirmed'] and stats[v]['allowed'] and not stats[k]['confirmed'],(case,v,stats)
  p,q=x['dose'][k].copy(),y['dose'][v].copy()
  old,target=p.pop('cycleTarget',None),q.pop('cycleTarget',None)
  oldi,newi=p.pop('cycleIntent',None),q.pop('cycleIntent',None)
  if (old,oldi)!=(target,newi):
   assert old is None or old.get('action')=='hold'
   assert target is None or target.get('action')=='hold'
   notes.append((x['slot'],k,v,old,target,oldi,newi))
  assert p==q,(case,x['slot'],p,q)
  count[f'{k}>{v}']=count.get(f'{k}>{v}',0)+1
 for k in set(x['plan'])&set(y['plan']):
  assert x['dose'][k]==y['dose'][k],(case,x['slot'],k,x['dose'][k],y['dose'][k])
  neighbors+=1
if case=='rank-fly':assert 'pec>cablefly' in count,case
if case=='rank-lateral':assert 'lateral>dblateral' in count,case
if case=='rank-curl':assert 'curl>cablebarcurl' in count,case
if case=='rank-mixed':assert len(count)>=2,(case,count)
print(json.dumps({'case':case,'slots':len(s),'substitutions':count,'exactOtherDoses':neighbors,'advisoryOnly':notes}))

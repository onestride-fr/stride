import json,sys
case=sys.argv[1]
def read(arm):
 rows=[json.loads(l) for l in open('/tmp/p-'+arm+'.jsonl')]
 return next(x['station'] for x in rows if 'station' in x),[x for x in rows if x.get('slot')]
stats,a=read('stock');st,b=read('cand')
assert a and len(a)==len(b) and stats==st
if case not in ('pull-highrow','pull-vertical-cable'):
 assert a==b,(case,a,b)
 print(json.dumps({'case':case,'retainedExact':len(a)}))
 raise SystemExit(0)
assert len(a)==24 and len(stats['highrow']['approved'])>=5
assert stats['highrow']['confirmed'] and not stats['row']['confirmed']
assert stats['highrow']['pattern']==stats['row']['pattern']=='pullH' and stats['highrow']['credits']==stats['row']['credits']
swap=0;shared=0;metadata=[]
for x,y in zip(a,b):
 assert x['slot']==y['slot'] and x['kind']==y['kind']
 assert y['estimate']['planned']<=y['estimate']['target']
 if 'row' in x['plan']:
  assert y['plan']==['highrow' if k=='row' else k for k in x['plan']],(y['slot'],x['plan'],y['plan'])
  assert sum(stats.get(k,{}).get('pattern')=='pullH' for k in y['plan'])==1
  assert sum(stats.get(k,{}).get('pattern')=='pullV' for k in y['plan'])==1
  assert ('cablelatbar' if case=='pull-vertical-cable' else 'lat') in y['plan']
  q,z=x['dose']['row'].copy(),y['dose']['highrow'].copy()
  old,target=q.pop('cycleTarget',None),z.pop('cycleTarget',None)
  old_label,new_label=q.pop('cycleIntent',None),z.pop('cycleIntent',None)
  if (old,target,old_label,new_label)!=(None,None,None,None):
   assert (y['slot'],old,target,old_label,new_label)==(3,{'action':'hold','reason':'phase'},None,'Repères de départ',None),(case,y['slot'],old,target,old_label,new_label)
   metadata.append([y['slot'],'highrow','caption only; no dose change'])
  assert q==z,(case,y['slot'],q,z)
  swap+=1
 else:assert y['plan']==x['plan']
 for k in set(x['plan'])&set(y['plan']):
  assert x['dose'][k]==y['dose'][k],(case,x['slot'],k,x['dose'][k],y['dose'][k])
  shared+=1
assert swap==16
print(json.dumps({'case':case,'nativeClosures':len(a),'horizontalEquivalents':swap,'matchedOtherDoses':shared,'nominalTargetTelemetry':metadata}))

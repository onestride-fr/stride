import json,sys
case=sys.argv[1]
a,b=([json.loads(l) for l in open('/tmp/s-'+arm+'.jsonl')] for arm in ('before','after'))
s,c=([r for r in rows if r.get('slot')] for rows in (a,b))
assert len(s)==len(c)>0
if case not in ('squat-hack','squat-belt'):
 assert s==c,(case,next(((x,y) for x,y in zip(s,c) if x!=y),None))
 if case=='squat-legacy':assert any(x.get('oldProgrammeIntact') for x in b)
 print(json.dumps({'case':case,'identicalSlots':len(s)}))
 raise SystemExit(0)
t='hack' if case.endswith('hack') else 'belt'
stats=next(x['inventory'] for x in b if 'inventory' in x)
assert stats[t]['confirmed'] and stats[t]['media']>=2 and len(stats[t]['approved'])>=5
assert len(s)==32,(case,len(s))
count=kept=past=0
for x,y in zip(s,c):
 assert x['kind']==y['kind'] and x['estimate']==y['estimate'],(case,x['slot'],x['estimate'],y['estimate'])
 if x['kind']=='lowerB':
  assert x['plan'].count('leg')==1 and y['plan']==[t if k=='leg' else k for k in x['plan']],(case,x['slot'],x['plan'],y['plan'])
  assert x['dose']['leg']==y['dose'][t],(x['slot'],x['dose']['leg'],y['dose'][t])
  assert x['coverage']['leg']==y['coverage'][t]=='quads' and 'ham' in y['plan'] and 'hip' in y['plan']
  count+=1
 else:
  assert x==y,(case,x['slot'],x,y)
  past+=x['kind']=='lowerA' and 'leg' in x['plan']
 for k in set(x['plan'])&set(y['plan']):
  assert x['dose'][k]==y['dose'][k],(case,x['slot'],k,x['dose'][k],y['dose'][k])
  kept+=1
assert count==past==8,(case,count,past)
print(json.dumps({'case':case,'nativeWeeklyLowerBAlternative':count,'preservedLowerAReference':past,'neighborDosesExact':kept,'closuresEachArm':len(s)}))

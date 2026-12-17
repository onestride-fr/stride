import json,sys
case=sys.argv[1]
a,b=([json.loads(l) for l in open('/tmp/l-'+arm+'.jsonl')] for arm in ('before','after'))
s,c=([r for r in rows if r.get('slot') or r.get('session')] for rows in (a,b))
assert len(s)==len(c)>0
if case not in ('squat-both','hinge-combined','hinge-with-room'):
 assert s==c,(case,next(((x,y) for x,y in zip(s,c) if x!=y),None))
 if case=='squat-legacy':assert any(x.get('oldProgrammeIntact') for x in b)
 print(json.dumps({'case':case,'identicalSlots':len(s)}))
 raise SystemExit(0)
assert len(s)==(16 if case=='hinge-with-room' else 32),(case,len(s))
t='hack'
swaps=hinges=dual=neighbors=0
for x,y in zip(s,c):
 assert x['kind']==y['kind'] and x['estimate']==y['estimate'],(case,x.get('slot',x.get('session')),x['estimate'],y['estimate'])
 if x['kind']=='lowerB':
  assert x['plan'].count('leg')==1 and y['plan']==[t if k=='leg' else k for k in x['plan']],(case,x.get('slot',x.get('session')),x['plan'],y['plan'])
  assert x['dose']['leg']==y['dose'][t],(x['dose']['leg'],y['dose'][t])
  assert 'ham' in y['plan'] and 'hip' in y['plan']
  assert 'belt' not in y['plan'] and 'stepup' not in y['plan']
  swaps+=1
 else:
  assert x['plan']==y['plan']
 for k in set(x['plan'])&set(y['plan']):
  assert x['dose'][k]==y['dose'][k],(case,x.get('slot',x.get('session')),k,x['dose'][k],y['dose'][k])
  neighbors+=1
 if 'kbdead' in x['plan']:
  hinges+=1
  dual+=t in y['plan']
assert swaps==(4 if case=='hinge-with-room' else 8)
if case=='hinge-with-room':assert hinges==dual and hinges>=1,(hinges,dual)
if case=='hinge-combined':assert hinges==dual,(hinges,dual)
print(json.dumps({'case':case,'closuresEachArm':len(s),'squatB':swaps,'retainedHinge':hinges,'withConfirmedSquat':dual,'neighborDosesExact':neighbors}))

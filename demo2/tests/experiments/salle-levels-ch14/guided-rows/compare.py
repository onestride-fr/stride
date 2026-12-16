from pathlib import Path
import json,sys
def read(p):
 return [json.loads(l) for l in Path(p).read_text().splitlines() if l.startswith('{"session":')]
before,after,competent,unconfirmed,familiar=map(read,sys.argv[1:6]);k=sys.argv[6]
assert len(before)==len(after)==len(competent)==6 and len(unconfirmed)==len(familiar)==3
changes=[]
depth=lambda d:tuple(d[j] for j in ('sets','rest','minutes'))
for a,b in zip(before,after):
 assert a['session']==b['session'] and a['kind']==b['kind'] and a['closure']==b['closure']=='finished'
 assert a['plan']==b['plan'] and a['work']==b['work']
 for x in a['plan']:
  assert depth(a['dose'][x])==depth(b['dose'][x]),(a,b,x)
  if x!=k:assert a['dose'][x]==b['dose'][x],(a,b,x)
 if k in a['plan']:
  assert a['dose'][k]['reps']=='8–12' and b['dose'][k]['reps']=='8–10',(k,a,b)
  assert b['dose'][k]['techniqueGuidance']
  if b['guide']:assert 'Technique d’abord' in b['guide'] and 'contrôl' in b['guide']
  changes.append(a['session'])
assert len(changes)>=3 and any(i>3 for i in changes)
out=[x for x in competent if k in x['plan']]
assert len(out)>=3
assert out[0]['dose'][k]['reps']=='8–10'
assert any(o['session']>3 and o['dose'][k]['reps']=='8–12' and not o['dose'][k].get('techniqueGuidance') for o in out),(k,out)
availability=[x for x in unconfirmed if k in x['plan']]
assert availability and not availability[0]['stationConfirmed'],(k,availability)
assert any(x['stationConfirmed'] for x in availability[1:]),(k,availability)
for x in availability:
 if x['stationConfirmed']:
  assert x['dose'][k]['reps']=='8–10' and x['dose'][k].get('techniqueGuidance') and x['dose'][k]['sets']<=2
 else:
  assert x['dose'][k]['reps']=='8–12' and not x['dose'][k].get('techniqueGuidance')
assert any(k in x['plan'] for x in familiar)
assert all(x['dose'][k]['reps']=='8–12' and not x['dose'][k].get('techniqueGuidance') for x in familiar if k in x['plan'])
print(json.dumps({'movement':k,'nativeClosures':24,'limitedTargetSlots':changes,'qualifiedReturnSlots':[o['session'] for o in out if o['dose'][k]['reps']=='8–12'],'availabilityBySession':[[x['session'],x['stationConfirmed'],x['dose'][k]['reps'],x['dose'][k]['sets']] for x in availability]}))

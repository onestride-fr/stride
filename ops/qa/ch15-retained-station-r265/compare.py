import json,sys
case=sys.argv[1]
def read(p,marker):
 return [j for l in open('/tmp/retain-'+p+'.jsonl') if marker in (j:=json.loads(l))]
a,b=read('before','plan'),read('after','plan')
assert len(a)==len(b)>0
changed=[]
other=hold_hours=0;retained=[]
for x,y in zip(a,b):
 assert x['slot']==y['slot'] and x['kind']==y['kind'] and x['venue']==y['venue']
 assert y['estimate']['planned']<=y['minuteBudget']
 if x['plan']==y['plan'] and x['dose']==y['dose']:continue
 if x['plan']==y['plan'] and case in ('pulley-push-equipment-lost', 'pulley-push-venue'):
  # When place/material genuinely changes, sets must stay reasonable;
  # any phase-reminder/history drift cannot demand a different physical plan.
  clean=lambda dose:{k:{a:v for a,v in d.items() if a not in ('cycleTarget','cycleIntent')} for k,d in dose.items()}
  assert clean(x['dose'])==clean(y['dose']),(x['slot'],clean(x['dose']),clean(y['dose']))
  continue
 assert case in ('pulley-push','pulley-push-two','pulley-push-venue','pulley-push-equipment-lost','pulley-push-confirmed-return'),case
 assert [k if k!='press' else 'cablepress' for k in x['plan']]==y['plan'],(case,x['slot'],x['plan'],y['plan'])
 changed.append(x['slot'])
 for k in x['plan']:
  l=x['dose'][k].copy();r=y['dose'][k if k!='press' else 'cablepress'].copy()
  if k=='press':
   old=l.pop('cycleTarget',None);new=r.pop('cycleTarget',None)
   l.pop('cycleIntent',None);r.pop('cycleIntent',None)
   assert old is None or old.get('action')=='hold'
   assert new is None or new.get('action')=='hold'
   stock,target=l.pop('sets'),r.pop('sets')
   assert abs(stock-target)<=1,(x['slot'],stock,target)
   if target<stock:retained.append((x['slot'],target,stock))
   l.pop('minutes');r.pop('minutes')
  else:other+=1
  assert l==r,(k,x['slot'],l,r)
if case in ('pulley-push','pulley-push-two','pulley-push-confirmed-return'):
 assert changed==list(range(1,len(a)+1)),(case,changed)
elif case=='pulley-push-equipment-lost':
 assert changed==[1,2,3]
elif case=='pulley-push-venue':
 assert changed==[1,2,3,7,8,9,10,11,12],changed
else:assert not changed and all('cablepress' not in j['plan'] for j in b)
if changed:
 recall=read('after','workStation')
 cable=[s for s in recall if s['workStation']=='cablepress']
 assert len(cable)==len(changed) and cable[0]['firstLoad'] in ('37','37.0'),cable
 if case=='pulley-push-venue':
  assert all(s['firstLoad'] in ('0','') for s in recall if s['slot']==4 and s['workStation']=='press')
print('CH15 RETENTION',case,len(a),changed,other,retained)

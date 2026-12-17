import json,sys
case=sys.argv[1]
def read(arm,pred):
 return [x for l in open('/tmp/cable-'+arm) if pred(x:=json.loads(l))]
stock,now=[read(k,lambda z:'plan' in z) for k in ('before','after')]
assert len(stock)==len(now)!=0
changes=0;other=0
for x,y in zip(stock,now):
 assert x['slot']==y['slot'] and x['kind']==y['kind'] and y['estimate']['planned']<=y['minuteBudget']
 if x['plan']==y['plan'] and x['dose']==y['dose']:continue
 assert case in ('pulley-push','pulley-push-two')
 assert [k if k!='press' else 'cablepress' for k in x['plan']]==y['plan']
 for k in x['plan']:
  l=x['dose'][k].copy();r=y['dose'][k if k!='press' else 'cablepress'].copy()
  if k=='press':
   # A forecast attached to one station does not become advice for another.
   old=l.pop('cycleTarget',None);new=r.pop('cycleTarget',None)
   l.pop('cycleIntent',None);r.pop('cycleIntent',None)
   assert old is None or old.get('action')=='hold'
   assert new is None or new.get('action')=='hold'
   if x['slot']>2:
    n,m=l.pop('sets'),r.pop('sets')
    assert abs(n-m)<=1
    l.pop('minutes');r.pop('minutes')
  else:other+=1
  assert l==r,(k,x['slot'],l,r)
 changes+=1
if case in ('pulley-push','pulley-push-two'):
 assert changes==len(stock),(case,changes,len(stock))
 recall=read('after',lambda z:z.get('workStation')=='cablepress')
 assert len(recall)==changes and recall[0]['firstLoad'] in ('37','37.0'),recall
else:assert changes==0 and all('cablepress' not in z['plan'] for z in now)
print('CH15 CABLE AB',case,len(stock),changes,other)

import json,sys
case=sys.argv[1]
def read(arm,pred):
 return [x for l in open('/tmp/cable-'+arm) if pred(x:=json.loads(l))]
stock,now=[read(k,lambda z:'plan' in z) for k in ('before','after')]
assert len(stock)==len(now)!=0
changes=0;other=0
for x,y in zip(stock,now):
 assert x['slot']==y['slot'] and x['kind']==y['kind'] and x['estimate']==y['estimate']
 if x['plan']==y['plan'] and x['dose']==y['dose']:continue
 assert case in ('pulley-push','pulley-push-two')
 assert [k if k!='press' else 'cablepress' for k in x['plan']]==y['plan']
 for k in x['plan']:
  assert x['dose'][k]==y['dose'][k if k!='press' else 'cablepress'],(k,x,y)
  if k!='press':other+=1
 changes+=1
if case in ('pulley-push','pulley-push-two'):
 assert changes==len(stock),(case,changes,len(stock))
 recall=read('after',lambda z:z.get('workStation')=='cablepress')
 assert len(recall)==changes and recall[0]['firstLoad'] in ('37','37.0'),recall
else:assert changes==0 and all('cablepress' not in z['plan'] for z in now)
print('CH15 CABLE AB',case,len(stock),changes,other)

import json,sys
case=sys.argv[1]
def read(p,marker):return [j for l in open('/tmp/retain-'+p+'.jsonl') if marker in (j:=json.loads(l))]
a,b=read('before','plan'),read('after','plan')
assert len(a)==len(b)>0
changed=[];neighbors=0;held=[];earned=[];drift=[];all_cable=0
def dose(row):
 return {k:v for k,v in row.items() if k not in ('cycleTarget','cycleIntent')}
for x,y in zip(a,b):
 assert x['slot']==y['slot'] and x['kind']==y['kind'] and x['venue']==y['venue']
 assert y['estimate']['planned']<=y['minuteBudget']
 neutral=y['sameHistory']
 assert neutral is not None
 was=neutral['plan'];actual=y['plan']
 switched=was!=actual
 if not switched:
  assert neutral['details']==y['dose'],(case,y['slot'],neutral['details'],y['dose'])
 else:
  assert [k if k!='press' else 'cablepress' for k in was]==actual,(case,y['slot'],was,actual)
  changed.append(y['slot'])
  for k in was:
   if k=='press':
    l=dose(neutral['details'][k]);r=dose(y['dose']['cablepress'])
    n,m=l.pop('sets'),r.pop('sets');l.pop('minutes');r.pop('minutes')
    assert l==r and abs(n-m)<=1
    if m<n:held.append([y['slot'],m,n])
    if m>n:earned.append([y['slot'],m,n])
   else:
    assert neutral['details'][k]==y['dose'][k],(case,y['slot'],k)
    neighbors+=1
 # Separate histories may evolve naturally. They cannot replace a different
 # exercise or shift more than one set around the sole observed hip reference.
 assert [k if k!='press' or 'cablepress' not in actual else 'cablepress' for k in x['plan']]==actual,(case,x['slot'],x['plan'],actual)
 for k in x['plan']:
  if k=='press' and 'cablepress' in actual:continue
  left=dose(x['dose'][k]);right=dose(y['dose'][k])
  if left!=right:
   left_n,right_n=left.pop('sets'),right.pop('sets')
   left.pop('minutes');right.pop('minutes')
   assert (k=='hip' and y['slot']>3 or k=='press' and case in ('pulley-push-equipment-lost','pulley-push-venue') and y['slot']>3) and abs(left_n-right_n)<=1 and left==right,(case,k,y['slot'],x['dose'][k],y['dose'][k])
   drift.append([y['slot'],k,left_n,right_n])
 all_cable+=int('cablepress' in actual)
if case in ('pulley-push','pulley-push-two','pulley-push-confirmed-return'):
 assert changed==list(range(1,len(a)+1)),(case,changed)
elif case in ('pulley-push-equipment-lost','pulley-push-pain'):
 assert changed==[1,2,3],changed
elif case=='pulley-push-venue':
 assert changed==[1,2,3,7,8,9,10,11,12],changed
else:assert not changed and not all_cable
if all_cable:
 recall=read('after','workStation')
 cable=[s for s in recall if s['workStation']=='cablepress']
 assert len(cable)==all_cable and cable[0]['firstLoad'] in ('37','37.0'),cable
 if case=='pulley-push-venue':
  fresh=[s['firstLoad'] for s in recall if s['slot']==4 and s['workStation']=='press']
  assert fresh and all(s in ('0','') for s in fresh),fresh
  returned=[s['firstLoad'] for s in cable if s['slot']==7]
  assert returned and all(s in ('20','20.0') for s in returned),returned
print('CH15 RETENTION',json.dumps({'case':case,'slots':len(a),'switched':changed,'neighborsSameHistory':neighbors,'held':held,'earned':earned,'independentHistory':drift}))

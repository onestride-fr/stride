import json,sys
case=sys.argv[1]
def load(arm):return [x for l in open('/tmp/'+arm+'.jsonl') if (x:=json.loads(l)).get('slot')]
a,b=load('stock'),load('candidate')
assert a and len(a)==len(b)
if not case.startswith('home-transition'):
 assert a==b,case
 print('Exact control:',case,len(a))
 raise SystemExit(0)
freq=2 if case in ['home-transition','home-transition-beginner'] else 3
varied=0;identical=0;neighbor=0;presses=[]
for x,y in zip(a,b):
 i=x['slot']
 assert i==y['slot'] and x['kind']==y['kind']
 if i<=2*freq:
  assert x==y,(i,x,y)
  identical+=1
  continue
 assert y['estimate']['planned']<=y['estimate']['target']
 if 'trxpress' in x['plan']:
  expected=not(case.endswith('known') and i%freq==0)
  presses.append([i,'strideWallPush' if 'strideWallPush' in y['plan'] else 'trxpress' if 'trxpress' in y['plan'] else 'none',expected])
  if expected:
   assert y['plan']==['strideWallPush' if k=='trxpress' else k for k in x['plan']],(i,x['plan'],y['plan'])
   assert x['dose']['trxpress']['sets']==y['dose']['strideWallPush']['sets'],(i,x['dose'],y['dose'])
   varied+=1
  else:assert y['plan']==x['plan'],(i,x['plan'],y['plan'])
 else:assert y['plan']==x['plan'],(i,x['plan'],y['plan'])
 for k in set(x['plan'])&set(y['plan']):
  assert x['dose'][k]==y['dose'][k],(i,k,x['dose'][k],y['dose'][k])
  neighbor+=1
assert varied>0 and (not case.endswith('known') or any(not z for _,_,z in presses)),presses
print(json.dumps({'case':case,'closuresEachArm':len(a),'warmupIdentical':identical,'wallAnchorPreserved':varied,'neighborsIdentical':neighbor,'selection':presses}))

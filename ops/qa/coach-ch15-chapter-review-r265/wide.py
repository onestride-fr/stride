import json,sys
f=sys.argv[1]
def load(x):return [r for l in open('/tmp/'+f+'-'+x+'.jsonl') if (r:=json.loads(l)).get('slot')]
a,b=load('before'),load('after')
assert a and len(a)==len(b)
if f=='pull-empty':
 assert a==b,(a,b)
 assert all('back' not in x.get('coverage',{}).values() for x in b),b
 upper=[x for x in b if x.get('kind','').startswith('upper')]
 print(json.dumps({'emptySurfaceExactlyStock':True,'capturedStates':len(a),'upperFallback':[{'plan':x.get('plan'),'warnings':x.get('warnings'),'noLaunch':x.get('noLaunch',False)} for x in upper]}))
 raise SystemExit(0)
freq={'pull-four':4,'pull-five':5,'pull-six':6}[f]
assert len(a)==2*freq,(freq,len(a))
swap=0;legs=0
for x,y in zip(a,b):
 assert (x['slot'],x['kind'])==(y['slot'],y['kind'])
 if not x.get('plan') or not y.get('plan'):
  assert x==y,(x,y)
  continue
 assert y['estimate']['planned']<=y['estimate']['target'],(x,y)
 replacement='row' in x['plan'] and 'highrow' in y['plan']
 assert [k for k in y['plan']]==['highrow' if replacement and k=='row' else k for k in x['plan']],(x['plan'],y['plan'])
 if replacement:
  swap+=1
  assert set(y['plan'])&{'lat','cablelatbar'}
  assert not (set(y['plan'])&{'row','lowrow','dbrow','trxrow'})
  for attr in ('sets','reps','rest','minutes','intensity'):
   assert x['dose']['row'][attr]==y['dose']['highrow'][attr],(f,x['slot'],attr,x['dose']['row'],y['dose']['highrow'])
 for k in set(x['plan'])&set(y['plan']):
  assert x['dose'][k]==y['dose'][k],(f,x['slot'],k,x['dose'][k],y['dose'][k])
  legs+=x['coverage'][k] in ('quads','hamstrings','glutes','calves','adductors')
assert legs>0
print(json.dumps({'case':f,'verifiedSlots':len(a),'substitution':swap,'legOccurrencesExact':legs}))

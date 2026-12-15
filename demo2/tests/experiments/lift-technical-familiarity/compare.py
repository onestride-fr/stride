import json,sys,collections
a,b=[json.load(open(name)) for name in sys.argv[1:3]]
assert len(a)==len(b)==72
counts=collections.Counter()
for f,g in zip(a,b):
 assert all(f.get(k)==g.get(k) for k in ('level','frequency','mins','layout','target'))
 assert len(f['groups'])==len(g['groups'])
 for x,y in zip(f['groups'],g['groups']):
  assert x['intact'] and y['intact'] and (x['experience'],x['evidence'])==(y['experience'],y['evidence'])
  before,after=x['x'],y['x']
  assert {k:v for k,v in before.items() if k!='details'}=={k:v for k,v in after.items() if k!='details'}
  assert list(before['details'])==list(after['details'])
  for k,o in before['details'].items():
   n=after['details'][k]
   assert all(o.get(k)==n.get(k) for k in ('sets','rest','minutes'))
   if o!=n:
    assert n.get('techniqueIntro') is True and n['reps']=='8–10' and not n.get('strideForceRole')
  if x['experience'] in ('unspecified','familiar') or f['level']=='beginner':assert before==after
  if before!=after:counts['updated']+=1
  else:counts['identical']+=1
  k=f.get('target')
  if k and x['experience'] in ('new','returning'):
   n=after['details'].get(k)
   if x['evidence']=='valid':
    assert n is not None and n['reps']=='6–8' and not n.get('techniqueIntro')
    counts['familiar_returns']+=1
   elif n is not None:
    assert n['reps']=='8–10' and n.get('techniqueIntro')
    counts['intro_holds']+=1
print(json.dumps(dict(counts)))

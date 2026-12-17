import sys,json,pathlib
def load(p):
 return [json.loads(l) for l in pathlib.Path(p).read_text().splitlines() if l.startswith('{')]
a,b=map(load,sys.argv[1:3])
mode=sys.argv[3]
keys=('slot','kind','venue','plan','dose','coverage','warnings','notice','minuteBudget','previewPlan','previewBudget','estimate','surface')
sessions=lambda x:[{k:r[k] for k in keys if k in r} for r in x if 'slot' in r and 'dose' in r and 'plan' in r]
x,y=map(sessions,(a,b))
assert x==y,(x,y)
target=20 if mode=='legs' else 15
assert len(x)==target and x[-1]['slot']==target,(target,len(x))
if mode=='legs':
 assert any(any(k in z['plan'] for k in ('hack','belt')) and z.get('venue')=='Salle provisoire' for z in y)
 assert any('cablepress' in z['plan'] for z in y[16:])
else:
 assert any('pullover' in z['plan'] for z in y[12:]) and any('lat' in z['plan'] for z in y[12:])
print('W5 EXACT:',mode,target,'sessions',y[-1]['plan'])

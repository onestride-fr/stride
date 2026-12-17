import json,sys
def load(a):
 return [json.loads(x) for x in open(a) if x.startswith('{')]
a,b=map(load,sys.argv[1:3])
def rounds(data):return [r for r in data if 'plan' in r or r.get('noJournalEntry')]
x,y=rounds(a),rounds(b)
assert x==y,[(k,k_) for k,k_ in zip(x,y) if k!=k_]
lower=[r for r in x if r.get('kind')=='lowerB']
assert len(lower)==int(sys.argv[3])
for v in lower:
 assert v['plan'].count('pal')==1 and v['dose']['pal']['sets']==2 and v['estimate']<=v['minuteBudget']
print(json.dumps({'pallofOneAndTimeKept':len(lower),'identicalRows':len(x)}),flush=True)

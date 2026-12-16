import sys,json
def rec(f):return [json.loads(l) for l in open(f) if l.startswith('{"slot"')]
x,y=map(rec,sys.argv[1:])
assert len(x)==len(y)==8
assert [r['kind'] for r in x]==[r['kind'] for r in y]==['upperA','lowerA','upperB','lowerB']*2
def legsets(s):return sum(r['dose'][k]['sets'] for r in s for k,m in r['coverage'].items() if m in ('glutes','quads','hamstrings','calves'))
def direct(s,region):
 group=('glutes','quads','hamstrings','calves') if region=='lower' else ('chest','back','shoulders','biceps','triceps')
 return sum(r['dose'][k]['sets'] for k,m in s['coverage'].items() if m in group)
mix=[]
for i in [3,4,7]:
 region='lower' if i%4==3 else 'upper'
 assert direct(x[i],region)>0 and direct(y[i],region)>0,(i,x[i],y[i])
 print(json.dumps({'slot':i+1,'region':region,'directBefore':direct(x[i],region),'directMoved':direct(y[i],region),'plans':[x[i]['plan'],y[i]['plan']]}))
for window in [slice(0,4),slice(4,8)]:mix.append([legsets(x[window]),legsets(y[window])])
print(json.dumps({'lowerWeekly':mix}))

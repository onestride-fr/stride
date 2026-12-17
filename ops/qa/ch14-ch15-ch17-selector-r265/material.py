import json,sys
def read(p):return [json.loads(s) for s in open(p) if s.startswith('{')]
a,b=map(read,sys.argv[1:])
def visited(q):return [r for r in q if 'dose' in r and 'plan' in r]
x,y=map(visited,(a,b))
assert len(x)==len(y)==12
for u,v in zip(x,y):
 assert u['slot']==v['slot'] and u['kind']==v['kind'] and u['venue']==v['venue'] and u['minuteBudget']==v['minuteBudget']
def chosen(q,k):return {r['slot']:r['dose'][k] for r in q if k in r['dose']}
def d(q,k):return {i:(v['sets'],v['reps'],v['rest']) for i,v in chosen(q,k).items()}
assert d(x,'cablepress')==d(y,'cablepress'),(d(x,'cablepress'),d(y,'cablepress'))
assert d(x,'hack')==d(y,'hack'),(d(x,'hack'),d(y,'hack'))
assert set(d(y,'cablepress'))=={1,3,9,11} and set(d(y,'hack'))=={6,8}
loads=lambda q:[(r['slot'],r['workStation'],r['firstLoad']) for r in q if 'workStation' in r]
assert loads(a)==loads(b), (loads(a),loads(b))
assert all(r['estimate']['planned']<=r['minuteBudget'] for r in y)
assert all(not any(k in r['dose'] and r['dose'][k].get('strideForceRole') for k in r['plan']) for r in y)
print('LOCAL ANCHORS:',d(y,'cablepress'),d(y,'hack'),'same actual load recall',loads(b))

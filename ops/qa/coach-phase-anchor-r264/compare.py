import json,sys
def get(path):
    with open(path) as f:return [json.loads(l) for l in f if l.startswith('{')]
a,b=map(get,sys.argv[1:])
ax,bx=([x for x in v if 'session' in x and 'plan' in x] for v in (a,b))
assert len(ax)==len(bx)==24
fields=['session','kind','plan','dose','sets']
for x,y in zip(ax,bx):
    assert all(x[k]==y[k] for k in fields),(x['session'],[k for k in fields if x[k]!=y[k]])
def mode(rs):return {r['scenario']:r['goal'] for r in rs if 'scenario'in r}
assert set(mode(a))==set(mode(b))=={'gap','gym','added','missing'}
current=lambda raw:[r for r in raw if 'actual_guide'in r][0]
print(json.dumps({'profile':current(a)['profile'],'natural_closures':len(ax)+len(bx),'matched_allocations':len(ax),
                  'base_challenge':mode(a),'candidate_challenge':mode(b),
                  'base_guide':current(a)['actual_guide'],'candidate_guide':current(b)['actual_guide']},ensure_ascii=False))

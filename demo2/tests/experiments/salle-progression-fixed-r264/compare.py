import json,sys
def get(path):
    with open(path) as f:return [json.loads(l) for l in f if l.startswith('{')]
a,b=map(get,sys.argv[1:])
assert len(a)==len(b) and a
fields=['session','kind','plan','dose','sets']
for x,y in zip(a,b):
    assert all(x[k]==y[k] for k in fields),(x['session'],[k for k in fields if x[k]!=y[k]])
extra=[(y['session'],k,t['action']) for x,y in zip(a,b) for k,t in y['targets'].items() if k not in x['targets'] and t['action'] in ('reps','load')]
assert extra, 'No structural effect observed in matched A/B.'
print(json.dumps({'matched_natural_closures':len(a)*2,'identical_allocation':len(a),'new_targets':extra}))

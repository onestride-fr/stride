import json,sys
def get(path):
    with open(path) as f:return [json.loads(l) for l in f if l.startswith('{')]
a,b=map(get,sys.argv[1:])
assert len(a)==len(b) and a
fields=['session','kind','plan','dose','targets','sets']
for x,y in zip(a,b):
    assert all(x[k]==y[k] for k in fields),(x['session'],[k for k in fields if x[k]!=y[k]])
print(json.dumps({'scenario':a[0]['scenario'],'matched_natural_closures':len(a)*2,'identical_allocation':len(a),'renewed_advice':[(y['session'],y['anchor']) for x,y in zip(a,b) if y['anchor'] and not x['anchor']]}))

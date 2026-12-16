import json,sys
def get(path):
    with open(path) as f:return [json.loads(l) for l in f if l.startswith('{"scenario"')]
*a,sa=get(sys.argv[1])
*b,sb=get(sys.argv[2])
assert len(a)==len(b) and a
fields=['session','kind','plan','dose','sets','shoulder_work','partial']
for x,y in zip(a,b):
    assert all(x[k]==y[k] for k in fields),(x['session'],[k for k in fields if x[k]!=y[k]])
print(json.dumps({'scenario':sa['scenario'],'natural_closures':(len(a)+len(b)),'matched_allocations':len(a),
  'partial_sessions':sum(x['partial'] for x in a+b),'native_guide_advice':sb['visibleConsolidation'],
  'shoulder_targets_base':sa['marks'],'shoulder_targets_candidate':sb['marks']}))

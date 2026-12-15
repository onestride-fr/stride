import json,sys
a,b=(json.load(open(f)) for f in sys.argv[1:]); assert a==b
hyps=[q for r in a for q in r['scenarios']]
print(json.dumps({'trajectories':len(a),'windows':len(hyps),'winningWindows':sum(bool(q['plan'].get('win')) for q in hyps),'ambiguous':sum(q['plan'].get('reason')=='ambiguous' for q in hyps),'completeOutputEquality':True}))

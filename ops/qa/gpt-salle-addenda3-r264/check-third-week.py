import json,sys
from pathlib import Path
rows=[json.loads(l) for l in Path(sys.argv[1]).read_text().splitlines() if l.startswith('{"session":')]
k=sys.argv[2]
assert len(rows)==9 and all(r['closure']=='finished' for r in rows)
hits=[r for r in rows if k in r['plan']]
early=[r for r in hits if r['session']<=6]
late=[r for r in hits if r['session']>6]
assert early and late,(k,hits)
assert all(r['dose'][k]['reps']=='8–10' for r in early),(k,early)
assert all(r['dose'][k]['reps']=='8–12' for r in late),(k,late)
print(json.dumps({'movement':k,'returningUnderTarget':[(r['session'],r['dose'][k]['reps']) for r in hits],'thirdWeekNormalRange':True}))

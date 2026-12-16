from pathlib import Path
import json,sys
def read(p):
 return [json.loads(l) for l in Path(p).read_text().splitlines() if l.startswith('{"session":')]
a,b=map(read,sys.argv[1:3])
k=sys.argv[3]
assert len(a)==len(b)==6
pairs=[(x,y) for x,y in zip(a,b) if k in x['plan'] and k in y['plan']]
assert len(pairs)>=3 and pairs[-1][0]['session']>3,(k,[x['plan'] for x in a],[x['plan'] for x in b])
physical=lambda d:tuple(d[j] for j in ('sets','rest','reps','minutes'))
assert all(physical(x['dose'][k])==physical(y['dose'][k]) for x,y in pairs),pairs
assert any(y['dose'][k].get('techniqueGuidance') for _,y in pairs),pairs
print(json.dumps({'movement':k,'nativeClosures':12,'pairedSlots':[[x['session'],physical(x['dose'][k]),physical(y['dose'][k]),bool(y['dose'][k].get('techniqueGuidance'))] for x,y in pairs]}))

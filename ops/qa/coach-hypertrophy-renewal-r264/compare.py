import json,sys
def read(path):
 with open(path) as f:
  return list(map(json.loads,f))
a,b=map(read,sys.argv[1:])
asess=[x for x in a if 'session' in x];bsess=[x for x in b if 'session' in x]
assert len(asess)==len(bsess)==24 and asess==bsess
aw=[x for x in a if 'exposure' in x];bw=[x for x in b if 'exposure' in x]
assert len(aw)==len(bw)
changes=[]
for s,c in zip(aw,bw,strict=True):
 assert {k:v for k,v in s.items() if k!='tip'}=={k:v for k,v in c.items() if k!='tip'}
 if s['tip']!=c['tip']:
  assert s['cycle']==1 and s['index']>=16 and 'essaie' in s['tip'] and 'consolide tes repères' in c['tip'],(s,c)
  changes.append(s['index'])
assert 18 in changes
print(json.dumps({'identical_session_doses':24,'guide_cues_compared':len(aw),'consolidation_cue_indices':changes}))

import json,sys
def load(path):
 with open(path) as f:return list(map(json.loads,f))
a,b=map(load,sys.argv[1:3])
kind=sys.argv[3]
aa=[s for s in a if 'session' in s];bb=[s for s in b if 'session' in s]
assert len(aa)==len(bb)==24 and aa==bb
x=[g for g in a if 'exposure' in g];y=[g for g in b if 'exposure' in g]
assert len(x)==len(y)
delta=[]
for s,m in zip(x,y,strict=True):
 assert {k:v for k,v in s.items() if k!='tip'}=={k:v for k,v in m.items() if k!='tip'}
 if s['tip']!=m['tip']:
  assert kind=='plateau' and s['cycle']==1 and 7<=s['index']<=15 and 'depuis au moins deux semaines' in m['tip'],(s,m)
  delta.append(s['index'])
assert (10 in delta) is (kind=='plateau')
print(json.dumps({'scenario':kind,'identical_session_doses':24,'guide_cues_compared':len(x),'plateau_cue_indices':delta}))

from pathlib import Path
import json,sys
def read(p):
 return [json.loads(l) for l in Path(p).read_text().splitlines() if l.startswith('{"session":')]
before,after=map(read,sys.argv[1:3])
equipment=sys.argv[3]
assert len(before)==len(after)==6
diff=[]
def physical(dose):
 return {k:v for k,v in dose.items() if k not in ('cycleIntent','cycleTarget')}
for i,(a,b) in enumerate(zip(before,after),1):
 assert a['session']==b['session']==i
 assert a['kind']==b['kind'] and a['closure']==b['closure']=='finished'
 if a['plan']==b['plan']:
  assert a['dose']==b['dose'],(i,a,b)
  continue
 matches=[(x,y) for x,y in zip(a['plan'],b['plan']) if x!=y]
 assert len(a['plan'])==len(b['plan']) and matches==[('press','dbpress')] and b['kind'] in ('upperA','upperB'),(i,a,b)
 assert physical(a['dose']['press'])==physical(b['dose']['dbpress']) and b['work']['dbpress']==a['work']['press'],(i,a,b)
 assert all(physical(a['dose'][k])==physical(b['dose'][k]) and a['work'][k]==b['work'][k] for k in a['plan'] if k!='press'),(i,a,b)
 diff.append(i)
print(json.dumps({'equipment':equipment,'nativeClosures':12,'controlledChanges':diff}),flush=True)
if equipment=='confirmed':
 assert diff==[1,3,4,6],diff
else:
 assert not diff,diff

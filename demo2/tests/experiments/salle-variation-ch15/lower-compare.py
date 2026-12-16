from pathlib import Path
import json,sys
def read(p):
 return [json.loads(l) for l in Path(p).read_text().splitlines() if l.startswith('{"session":')]
before,after=map(read,sys.argv[1:3])
equipment=sys.argv[3]
assert len(before)==len(after)==8
diff=[]
for i,(a,b) in enumerate(zip(before,after),1):
 assert a['session']==b['session']==i
 assert a['kind']==b['kind'] and a['closure']==b['closure']=='finished'
 if a['plan']==b['plan']:
  assert a['dose']==b['dose'],(i,a,b)
  continue
 assert a['kind']==b['kind']=='lowerB'
 assert len(a['plan'])==len(b['plan'])
 matches=[(x,y) for x,y in zip(a['plan'],b['plan']) if x!=y]
 assert matches==[('calf','seatedcalf')] and len(set(b['plan']))==len(b['plan']),(i,matches)
 assert a['dose']['calf']==b['dose']['seatedcalf'] and b['work']['seatedcalf']==a['work']['calf'],(i,a,b)
 assert {k:v for k,v in a['dose'].items() if k!='calf'}=={k:v for k,v in b['dose'].items() if k!='seatedcalf'},(i,a,b)
 prior=after[i-4]
 assert prior['kind']=='lowerA' and 'calf' in prior['plan'] and 'seatedcalf' not in prior['plan']
 assert all(k in b['plan'] for k in ('leg','hip','ham')),(i,b)
 diff.append(i)
print(json.dumps({'equipment':equipment,'nativeClosures':16,'controlledChanges':diff}),flush=True)
if equipment=='confirmed':
 assert diff==[4,8],'No persistent controlled calf variation in native app'
else:
 assert not diff,'Presumed/absent station produced a variation'

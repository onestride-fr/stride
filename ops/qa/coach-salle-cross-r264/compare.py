from pathlib import Path
import json,sys
def read(p):
 return [json.loads(l) for l in Path(p).read_text().splitlines() if l.startswith('{"session":')]
before,after=map(read,sys.argv[1:3])
equipment=sys.argv[3]
assert len(before)==len(after)==6
def physical(d):
 return {k:{x:y for x,y in v.items() if x not in {'cycleIntent','cycleTarget'}} for k,v in d.items()}
diff=[]
advice=0
allowed={'curl':{'hammercurl','cablecurl'},'tri':{'cablebartri'},'pec':{'cableflylow','cablefly'},'rear':{'facepull'},'lateral':{'dblateral'},'cablecrunch':{'crunch'}}
for i,(a,b) in enumerate(zip(before,after),1):
 assert a['session']==b['session']==i
 assert a['kind']==b['kind'] and a['closure']==b['closure']=='finished'
 advice+=sum(1 for v in b['dose'].values() if v.get('cycleTarget'))
 a['dose']=physical(a['dose']); b['dose']=physical(b['dose'])
 assert a['gym']==b['gym']
 if a['plan']==b['plan']:
  assert a['dose']==b['dose'],(i,a,b)
  continue
 assert len(a['plan'])==len(b['plan'])
 matches=[(x,y) for x,y in zip(a['plan'],b['plan']) if x!=y]
 assert len(matches)==1 and len(set(b['plan']))==len(b['plan']),(i,matches)
 orig,new=matches[0]
 assert new in allowed[orig], (i,orig,new)
 assert a['dose'][orig]==b['dose'][new] and b['work'][new]==a['work'][orig], (i,a,b)
 assert {k:v for k,v in a['dose'].items() if k!=orig}=={k:v for k,v in b['dose'].items() if k!=new},(i,a,b)
 diff.append([i,orig,new])
print(json.dumps({'equipment':equipment,'nativeClosures':12,'controlledChanges':diff,'candidateTargetsObserved':advice}),flush=True)
if equipment in ('confirmed','cable-only','free-only'):
 assert diff,'No controlled variation in native app'
else:
 assert not diff,'Presumed/absent station produced a variation'

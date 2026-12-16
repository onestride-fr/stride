from pathlib import Path
import json,sys
def read(p):
 return [json.loads(l) for l in Path(p).read_text().splitlines() if l.startswith('{"session":')]
before,after=map(read,sys.argv[1:3])
equipment=sys.argv[3]
weeks=int(sys.argv[4])
assert len(before)==len(after)==weeks*3
def physical(d):
 return {k:{x:y for x,y in v.items() if x not in {'cycleIntent','cycleTarget'}} for k,v in d.items()}
diff=[]
advice=0
phases={}
new_advice=0
allowed={'curl':{'hammercurl','cablecurl'},'tri':{'cablebartri'},'pec':{'cableflylow','cablefly'},'rear':{'facepull'},'lateral':{'dblateral'},'cablecrunch':{'crunch'}}
for i,(a,b) in enumerate(zip(before,after),1):
 assert a['session']==b['session']==i
 assert a['kind']==b['kind'] and a['closure']==b['closure']=='finished'
 assert a['week']==b['week']==(i-1)//3+1
 targets={k:v.get('cycleTarget') for k,v in b['dose'].items() if v.get('cycleTarget')}
 advice+=len(targets)
 new_advice+=sum(a['dose'].get(k,{}).get('cycleTarget')!=target for k,target in targets.items())
 phases.setdefault(b['week'],set()).update(v['cycleIntent'] for v in b['dose'].values() if v.get('cycleIntent'))
 a['dose']=physical(a['dose']); b['dose']=physical(b['dose'])
 assert a['gym']==b['gym']
 if a['plan']==b['plan']:
  assert a['dose']==b['dose'] and a['work']==b['work'],(i,a,b)
  continue
 assert len(a['plan'])==len(b['plan'])
 matches=[(x,y) for x,y in zip(a['plan'],b['plan']) if x!=y]
 assert len(matches)==1 and len(set(b['plan']))==len(b['plan']),(i,matches)
 orig,new=matches[0]
 assert new in allowed[orig], (i,orig,new)
 assert a['dose'][orig]==b['dose'][new] and b['work'][new]==a['work'][orig], (i,a,b)
 assert {k:v for k,v in a['dose'].items() if k!=orig}=={k:v for k,v in b['dose'].items() if k!=new},(i,a,b)
 diff.append([i,orig,new])
print(json.dumps({'equipment':equipment,'nativeClosures':2*len(before),'controlledChanges':diff,'candidateTargetsObserved':advice,'distinctFromReference':new_advice,'phases':{w:sorted(v) for w,v in phases.items()}}),flush=True)
assert any(phases.values()),'no cycle phase observed'
assert set(phases)==set(range(1,weeks+1)),'incomplete cycle'
assert new_advice>0,'candidate did not affect any advice'
if equipment in ('confirmed','cable-only','free-only'):
 assert diff,'No controlled variation in native app'
else:
 assert not diff,'Presumed/absent station produced a variation'

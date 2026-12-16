from pathlib import Path
import json,sys
def read(p):
 return [json.loads(l) for l in Path(p).read_text().splitlines() if l.startswith('{"session":')]
before,after=map(read,sys.argv[1:3])
equipment=sys.argv[3]
assert len(before)==len(after)==6
diff=[]
allowed={'cablebartri':{'overheadtri'},'curl':{'hammercurl','cablecurl'},'tri':{'cablebartri'},'pec':{'cableflylow','cablefly'},'rear':{'facepull'},'lateral':{'dblateral'},'cablecrunch':{'crunch'}}
for i,(a,b) in enumerate(zip(before,after),1):
 assert a['session']==b['session']==i
 assert a['kind']==b['kind'] and a['closure']==b['closure']=='finished'
 if a['plan']==b['plan']:
  assert a['dose']==b['dose'],(i,a,b)
  continue
 assert len(a['plan'])==len(b['plan'])
 matches=[(x,y) for x,y in zip(a['plan'],b['plan']) if x!=y]
 assert len(matches)==1 and len(set(b['plan']))==len(b['plan']),(i,matches)
 orig,new=matches[0]
 assert (orig,new)==('cablebartri','overheadtri') and b['kind']=='upperB' and 'tri' in after[i-3]['plan'],(i,orig,new)
 assert a['dose'][orig]==b['dose'][new] and b['work'][new]==a['work'][orig], (i,a,b)
 assert {k:v for k,v in a['dose'].items() if k!=orig}=={k:v for k,v in b['dose'].items() if k!=new},(i,a,b)
 diff.append([i,orig,new])
print(json.dumps({'equipment':equipment,'nativeClosures':12,'controlledChanges':diff}),flush=True)
if equipment=='confirmed':
 assert diff==[[3,'cablebartri','overheadtri'],[6,'cablebartri','overheadtri']],'No controlled variation in native app'
else:
 assert not diff,'Presumed/absent station produced a variation'

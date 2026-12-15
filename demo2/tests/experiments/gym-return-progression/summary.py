from pathlib import Path
import collections,json,sys
D=json.loads(Path(sys.argv[1]).read_text())
out={}
for x in D:
 w=out.setdefault(x['id'],{'cycles':0,'slots':0,'issues':[],'dose':{},'guard':{},'phase':{},'coverage':{}})
 w['cycles']+=1
 for s in x['steps']:
  w['slots']+=1
  if s['extra']:w['coverage']['external']=w['coverage'].get('external',0)+1
  if not s['valid']:w['coverage']['invalid']=w['coverage'].get('invalid',0)+1
  if s['recovery']:w['coverage']['recovery']=w['coverage'].get('recovery',0)+1
  if any(k in s['unavailable'] for k in s['plan']):w['issues'].append(['exercise unavailable',x['scenario'],s['i']])
  for z in s['strength']:
   d=w['dose'].setdefault(x['scenario'],collections.Counter())
   d[z['decision']['state']]+=1
   if z['phase']:dd=w['phase'].setdefault(x['scenario'],collections.Counter());dd[z['phase']]+=1
   if z['decision']['state']=='load' and s['extra']:
    dd=w['guard'].setdefault(x['scenario'],collections.Counter());dd[z['muscle']]+=1
 for err in x['issues']:w['issues'].append([x['scenario'],err])
print(json.dumps(out,ensure_ascii=False,indent=2))

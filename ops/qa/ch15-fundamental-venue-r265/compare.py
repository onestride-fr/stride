from pathlib import Path
import sys,json
def read(p):return [x for l in Path(p).read_text().splitlines() if (x:=json.loads(l)).get('plan')]
a,b=map(read,('/tmp/before.jsonl','/tmp/after.jsonl'))
case=sys.argv[1];positive=case in ('venue-leg-presumed','venue-leg-belt')
assert len(a)==len(b) and len(a)>0
count=common=0
for x,y in zip(a,b):
 assert x['slot']==y['slot'] and x['kind']==y['kind'] and x['venue']==y['venue']
 changed=x['plan']!=y['plan'] or x['dose']!=y['dose']
 if not changed:continue
 assert positive and x['venue']=='Salle provisoire' and x['kind'] in ('lowerA','lowerB')
 key='belt' if case=='venue-leg-belt' else 'hack'
 assert [key if k=='leg' else k for k in x['plan']]==y['plan'],(case,x['plan'],y['plan'])
 keep={k for k in x['plan'] if k!='leg'}
 assert all(x['dose'][k]==y['dose'][k] for k in keep),(x,y)
 d,e=x['dose']['leg'],y['dose'][key]
 after={f:e[f] for f in ('sets','rest','reps','minutes')}
 assert all(d[f]==n for f,n in after.items()) and x['estimate']==y['estimate'],(x,y)
 common+=len(keep);count+=1
assert count==(2 if positive else 0),(case,count)
if positive:
 assert sum(x['venue']=='Salle fictive' and x['slot']>=9 and 'leg' in x['plan'] for x in b)==2
print(f'CH15 VENUE {case}: {len(a)} fermetures/bras, {count} substitutions, {common} doses voisines strictement identiques')

import sys,json
case=sys.argv[1]
def load(s):
 return [json.loads(l) for l in open('/tmp/equip-'+s+'.jsonl')]
a,b=map(load,['before','after'])
def plans(records):
 return [{k:x[k] for k in ('slot','kind','venue','plan','dose','estimate','coverage')} for x in records if 'plan' in x and 'dose' in x]
ac,bc=map(plans,[a,b]);assert ac==bc and len(ac)==a[-1]['naturalClosures']==b[-1]['naturalClosures']>0
def eq(records):return {x['slot']:x for x in records if 'equipment' in x}
before,after=map(eq,[a,b]);assert all(not x['rows'] for x in before.values())
def with_status(k,status,data=after):
 return [(i,txt) for i,x in data.items() for s,key,txt in x['rows'] if s==status and key==k]
if case=='equip-accessory-unknown':
 assert not before[1]['equipment']
 rows=with_status('dbshoulder','presumed')
 assert rows and all('Banc' in t or 'banc' in t for _,t in rows),after[1]
 assert with_status('row','confirmed') or with_status('press','confirmed')
elif case=='equip-accessory-confirmed':
 assert not with_status('dbshoulder','presumed') and 'dbshoulder' in bc[0]['plan']
elif case=='equip-bench-lost':
 assert 'dbshoulder' not in bc[0]['plan']
 assert not with_status('dbshoulder','confirmed') and not with_status('dbshoulder','presumed')
elif case.startswith('equip-venue'):
 absent=with_status('leg','absent')
 assert absent and all(after[i]['venue']=='Salle provisoire' and 'Hors' in t or after[i]['venue']=='Salle provisoire' and 'Dans cet aperçu' in t for i,t in absent),(case,after)
 assert all(i in (6,8) for i,_ in absent)
 assert all(not x['equipment'] or ('Salle provisoire' in x['equipment'][0]) for i,x in after.items() if i in (6,8)),after
 assert any('charge propre' in t for _,t in absent),(case,absent)
else:
 assert case=='home-floor' and all(not x['equipment'] and not x['rows'] for x in after.values())
print('INVENTORY',json.dumps({'case':case,'samePlansDoses':len(ac),'candidatePresumptions':[(i,k) for i,x in after.items() for s,k,_ in x['rows'] if s=='presumed'][:12],'candidateAbsentStations':with_status('leg','absent')}))

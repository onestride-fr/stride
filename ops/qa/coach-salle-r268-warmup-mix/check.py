import json, pathlib, sys, collections
src=pathlib.Path(sys.argv[1])
read=lambda arm,kind:json.loads((src/f'{arm}-{kind}.json').read_text())
s,c=[read(arm,'projected') for arm in ['stock','candidate']]
assert len(s)==len(c)==64
moves=collections.Counter()
def metric(d):
 p=d.get('rows',[])
 return collections.Counter(r['family'] for r in p if not r['timed'])
for a,b in zip(s,c):
 assert a.keys()==b.keys()
 assert len(a['plans'])==len(b['plans'])==24
 for x,y in zip(a['plans'],b['plans']):
  assert (x['valid'],x['kind'],x['phase'])==(y['valid'],y['kind'],y['phase'])
  if not x['valid']:continue
  xr,yr=x['rows'],y['rows']
  assert len(xr)==len(yr),(x,y)
  assert [(r['k'],r['dose']) for r in xr if not r['timed']]==[(r['k'],r['dose']) for r in yr if not r['timed']] or (b['experience']=='familiar' and not b['restricted']), (x,y)
  assert sum(not u['timed'] and u['k']!=v['k'] for u,v in zip(xr,yr))<=1
  for u,v in zip(xr,yr):
   assert u['timed']==v['timed']
   if u['k']!=v['k']:
    assert u['timed'] or (u['pattern']==v['pattern'] and u['family']!=v['family'] and u['pattern'] in ('fly','curl')), (u,v)
    assert v['confirmed'] and v['allowed']
    assert u['dose']==v['dose'] or (u['timed'] and u['plannedMinutes']==v['plannedMinutes']), (u,v)
    moves[('warm-up' if v['timed'] else 'accessory',u['k'],v['k'])]+=1
   elif u['timed']:
    assert u['plannedMinutes']==v['plannedMinutes']
  assert x['estimate']['planned']==y['estimate']['planned']
def native(arm):return [json.loads(l) for l in (src/f'{arm}-native.jsonl').read_text().splitlines()]
sn,cn=native('stock'),native('candidate')
assert len(sn)==len(cn)==6
for a,b in zip(sn,cn):
 assert a['focus']==b['focus'] and a['slot']==b['slot']
 assert a['actual']['kind']==b['actual']['kind']
 for sample in (a,b):
  assert sample['actual']['plan']==sample['journal']['originalPlan']
  assert sample['journal']['sessionNumber']==sample['slot']
 print(b['focus'],b['slot'],a['actual']['plan'],'→',b['actual']['plan'])
for k,v in moves.items():print(k,v)
assert any(k[0]=='warm-up' for k in moves),moves
assert not any('support différent' in w for a in s for p in a['plans'] for w in p['warnings'])
assert any(k[0]=='accessory' for k in moves) or any(
 a['actual']['plan'][1:]!=b['actual']['plan'][1:] for a,b in zip(sn,cn)), 'No effective complementary swap'
print('Matrice 64 profils × 24 prescriptions/projections/bras; 12 clôtures natives, historique et reload actif.')

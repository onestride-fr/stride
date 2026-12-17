import json,sys
def load(s):
 return [json.loads(l) for l in open('/tmp/lat-'+s+'.jsonl')]
a,b=map(load,['base','candidate'])
def values(x):
 return [y for y in x if 'plan' in y and 'dose' in y]
def records(x):
 return {y['slot']:y for y in x if 'equipment' in y}
assert values(a)==values(b)
assert len(values(a))==a[-1]['naturalClosures']==b[-1]['naturalClosures']==12
assert [y for y in a if y.get('workStation')]==[y for y in b if y.get('workStation')]
before,after=map(records,[a,b])
case=sys.argv[1]
if case=='lateral-occupied-guard':
 assert not any('Déclaré absent' in ''.join(x['equipment']) or 'Aucun tirage horizontal' in ''.join(x['equipment']) for x in after.values())
 assert any('row' in r['plan'] for r in values(b))
elif case=='lateral-venue-empty':
 for slot in (4,6):
  assert 'Aucun tirage horizontal compatible' in ''.join(after[slot]['equipment']),(case,slot,after[slot])
  assert 'Aucun tirage horizontal compatible' not in ''.join(before[slot]['equipment'])
  assert any(x in next(r for r in values(b) if r['slot']==slot)['plan'] for x in ['lat','assistpull','cablelatbar'])
else:
 word='Tirage unilatéral poulie' if case.endswith('cable') else 'Rowing haltère'
 for i in (4,6):
  assert any(row[0]=='absent' and row[1]=='row' and word in row[2] and 'par côté' in row[2] for row in after[i]['rows']),(case,i,after[i])
 traces=[(x['slot'],x['workStation'],x['firstLoad']) for x in b if 'workStation' in x]
 assert (7,'row','20') in traces
 assert (4,'cableone' if case.endswith('cable') else 'dbrow','0') in traces
 assert (6,'cableone' if case.endswith('cable') else 'dbrow','11') in traces
for i,x in after.items():
 if x['venue']!='Salle provisoire':
  assert not any(row[0]=='absent' and row[1]=='row' for row in x['rows'])
  assert 'Aucun tirage horizontal compatible' not in ''.join(x['equipment'])
print('LATERAL exact plans and doses',case,len(values(a)),[(i,[r for r in x['rows'] if r[0]=='absent']) for i,x in after.items() if i in (4,6)])

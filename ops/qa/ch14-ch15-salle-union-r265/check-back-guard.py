import sys,json
def rows(path):
 return [json.loads(l) for l in open(path) if l.startswith('{') and '"previewPlan":' in l]
a,b=map(rows,sys.argv[1:])
assert len(a)==15 and len(b)==3
x=[w for w in a if w['kind']=='upperB']
assert len(x)==5 and x[0]['coverage']['pullover']=='back' and x[0]['dose']['pullover']['sets']==2
assert 'row' not in x[0]['plan'] and 'lat' in x[0]['plan']
assert all('row' in v['plan'] for v in a if v['kind']=='upperA')
for w in x[1:]:
 assert 'pullover' not in w['plan'] and 'row' in w['plan'] and 'lat' in w['plan'] and w['estimate']['planned']<=60
 expected=(3,120) if w['slot'] in [6,15] else (2,90)
 assert (w['dose']['row']['sets'],w['dose']['row']['rest'])==expected and w['dose']['row']['reps']=='8–12'
 assert {k for k,v in w['coverage'].items() if v=='back'}=={'row','lat'}
assert all('pullover' not in w['plan'] for w in b)
print('S1 Pullover complement; slots 6/15 protected 3x rowing; previously returned rowing remains in slots 9/12 and Lat Pulldown; no free back accessory slot; absent veto checked')

import json,sys
def read(path):
 return json.loads(next(x[9:] for x in open(path) if x.startswith('EVIDENCE ')))
def clean(r): return [r['weekly'],r['launch'],r['journal']['sets']]
stock,candidate=map(read,sys.argv[1:3])
assert len(stock)==len(candidate)==12
changed=0
for i,(a,b) in enumerate(zip(stock,candidate)):
 assert a['case']==b['case']
 if a['case']['experience'] is None: assert clean(a)==clean(b)
 if clean(a)!=clean(b): changed+=1
 def model(r):
  return {k: [d.get('sets'),d.get('reps'),d.get('rest')] for k,d in r['launch']['details'].items() if d.get('reps')}
 print(i,a['case'], 'stock',model(a),'candidate',model(b))
 assert all(w['remaining']>=-0.01 for w in b['weekly'] if w['valid'])
 if a['case']['preference']=='two': assert max((x[0] for x in model(b).values()),default=0)<=2
assert changed>=4,changed
for i in (1,2,4,5,7,8):
 assert max((v.get('sets',0) for v in candidate[i]['launch']['details'].values()))<=2,i
assert max(v.get('sets',0) for v in candidate[9]['launch']['details'].values())==3,candidate[9]['launch']
assert candidate[4]['launch']['details']['leg']['reps']=='8–10'
assert candidate[5]['launch']['details']['leg']['reps']=='8–12'
print(f'Comparaison: {changed}/12 scénarios modifiés, 12 contrôles aperçu/prescription/lancement/Journal par édition.')

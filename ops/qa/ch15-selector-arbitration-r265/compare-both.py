import json
def read(p):return [x for l in open(p) if 'session' in (x:=json.loads(l))]
keep,risk,new=map(read,('/tmp/both-before','/tmp/both-risk','/tmp/both-after'))
assert len(keep)==len(risk)==len(new)==6
assert keep==new,'The protected GPT reference+accessory trajectory changed'
assert [x['session'] for x in new if 'dbpress' in x['plan']]==[1,3,4,6]
assert [x['session'] for x in new if 'dbpress' in x['plan'] and 'cablefly' in x['plan']]==[3,6]
assert [x['session'] for x in risk if 'cablefly' in x['plan']]==[1],risk
assert all(new[i]['plan']==risk[i]['plan'] for i in (1,3,4))
assert 'pec' in risk[2]['plan'] and 'pec' in risk[5]['plan']
print('CH15 ARBITRAGE: profil double 6 prescriptions exactes, haltères+écartés B 3 et 6 ; branche trop large régression B3/B6 reproduite')

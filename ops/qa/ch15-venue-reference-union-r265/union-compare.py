import json
def load(n):
 return list(map(json.loads,open('/tmp/'+n+'.jsonl')))
a,b,c=map(load,['a','b','c'])
def visits(x):return [y for y in x if 'plan' in y and 'dose' in y]
for x in (a,b,c):
 v=visits(x)
 assert len(v)==16 and x[-1]['naturalClosures']==16 and sum(y.get('sameProgramAndJournal',False) for y in x)==2
 print('BRAS',x[-1]['sha'],[(y['slot'],y['kind'],y['venue'],[k for k in y['plan'] if k in ('leg','hack','belt','press','cablepress')]) for y in v],flush=True)
 av=[(y['slot'],y['workStation'],y['firstLoad']) for y in x if 'workStation' in y]
 print('CHARGES',av,flush=True)
ka=lambda x:[y['slot'] for y in visits(x) if any(w.startswith('Presse à cuisses présumée') for w in y['warnings'])]
pu=lambda x:[y['slot'] for y in visits(x) if any(w.startswith('Tu as déjà pratiqué la poussée double poulie') for w in y['warnings'])]
assert not ka(a) and ka(b)==ka(c) and ka(c)
assert not pu(a) and not pu(b) and pu(c) and min(pu(c))<=4 and max(pu(c))>=9
for y in visits(c):
 if y['slot'] in ka(c):assert y['venue']=='Salle provisoire' and any(k in y['plan'] for k in ('hack','belt'))
 if y['slot'] in pu(c):assert y['venue']=='Salle fictive' and 'cablepress' in y['plan'] and 'press' not in y['plan']
print('COEXISTENCE',ka(c),pu(c))
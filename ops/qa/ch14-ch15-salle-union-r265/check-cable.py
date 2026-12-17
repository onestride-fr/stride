import sys,json
def data(path):
 return [json.loads(l) for l in open(path) if l.startswith('{')]
a,b=map(data,sys.argv[1:])
def visits(x):return [y for y in x if 'plan' in y and 'dose' in y]
aa,bb=map(visits,(a,b))
assert len(aa)==len(bb)==20
pick=lambda x: [(y['slot'],y['dose']['cablepress']) for y in x if 'cablepress' in y['plan']]
print('DOSAGES POULIE',pick(aa),pick(bb),flush=True)
assert [i for i,d in pick(aa)]==[1]
assert {1,3,9,11,13,15,17,19}.issubset({i for i,d in pick(bb)})
for y in bb:
 if y['slot'] in [6,8]:assert y['venue']=='Salle provisoire' and 'hack' in y['plan']
 if y.get('sameHistory') and any(w.startswith('Tu as déjà pratiqué la poussée double poulie') for w in y['warnings']):
  for k,z in y['sameHistory']['details'].items():
   if k not in ['press','cablepress'] and k in y['dose']:assert y['dose'][k]==z,(y['slot'],k,z,y['dose'][k])
print('Deux salles, mesures réellement lancées et témoins locaux',flush=True)

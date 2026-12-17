import json
def load(n):
 return [x for x in map(json.loads,open('/tmp/'+n+'.jsonl')) if 'plan' in x and 'dose' in x]
a,b=map(load,['b','c'])
assert len(a)==len(b)==16
for a,b in zip(a,b):assert (a['plan'],a['dose'],a['coverage'],a['estimate'])==(b['plan'],b['dose'],b['coverage'],b['estimate'])
print('16 séances Maison exactement identiques')
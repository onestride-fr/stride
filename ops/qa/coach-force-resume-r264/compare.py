import json,sys
def read(path):
 with open(path) as f:
  return [x for x in map(json.loads,f) if 'session' in x]
stock,candidate=map(read,sys.argv[1:])
assert len(stock)==len(candidate)==24
for a,b in zip(stock,candidate,strict=True):
 assert (a['plan'],a['dose'],a['strengthPhases'],a['sets'])==(b['plan'],b['dose'],b['strengthPhases'],b['sets']),(a,b)
print('24 comparaisons calendrier/ordre/dose/repos/phases/series identiques en historique ordinaire.')

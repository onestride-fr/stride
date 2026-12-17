import json
def data(s):
 data=[json.loads(l) for l in open('/tmp/short-'+s+'.jsonl')]
 assert data[-1]['naturalClosures']==8
 return [{k:x[k] for k in ('plan','dose','estimate','kind','coverage')} for x in data if x.get('plan') and x.get('dose')]
assert data('before')==data('after')
print('Salle courte 2×35 : 8 séances et doses identiques, exercices effectivement joués en Chromium')

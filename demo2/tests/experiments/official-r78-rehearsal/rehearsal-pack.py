"""Update metadata in a disposable copy only. Not a publishing workflow."""
from pathlib import Path
import json,sys
d=Path(sys.argv[1])
assert d.name=='rehearsal-r78'
def put(p,s):
 p.unlink()
 p.write_text(s)
v='1.2.18'
for f,a,b in [('index.html','<meta name="application-version" content="1.2.17">','<meta name="application-version" content="1.2.18">'),('sw.js',"const C='stride-officiel-shell-v1.2.17-r77-", "const C='stride-officiel-shell-v1.2.18-r78-")]:
 p=d/f;s=p.read_text();assert s.count(a)==1; put(p,s.replace(a,b,1))
put(d/'VERSION',v+'\n');put(d/'BUILD_REVISION','r78\n')
summary=[
 "Certains programmes fessiers Salle de deux séances gardent le Hip Thrust en séance A et peuvent proposer l’abduction en séance B, sans séries supplémentaires.",
 "Certains programmes pectoraux Salle gardent le développé horizontal et peuvent proposer un développé incliné guidé en alternance.",
 "L’expérience en musculation est facultative et s’enregistre sur cet appareil ou dans un export manuel, pas dans la sauvegarde connectée."
]
p=d/'release-history.json';j=json.loads(p.read_text());assert j['currentVersion']=='1.2.17'
j['currentVersion']=v;j['entries'].insert(0,{'version':v,'displayVersion':v,'summary':summary})
put(p,json.dumps(j,ensure_ascii=False,indent=2)+'\n')
p=d/'CHANGELOG.md';s=p.read_text();assert s.count('## V1.2.17')==1
put(p,s.replace('## V1.2.17','## V1.2.18\n'+'\n'.join('- '+x for x in summary)+'\n\n## V1.2.17',1))

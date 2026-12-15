"""Update metadata in a disposable copy only. Not a publishing workflow."""
from pathlib import Path
import json,sys
d=Path(sys.argv[1])
assert d.name=='rehearsal-r79'
def put(p,s):
 p.unlink()
 p.write_text(s)
v='1.2.19'
for f,a,b in [('index.html','<meta name="application-version" content="1.2.18">','<meta name="application-version" content="1.2.19">'),('sw.js',"const C='stride-officiel-shell-v1.2.18-r78-", "const C='stride-officiel-shell-v1.2.19-r79-")]:
 p=d/f;s=p.read_text();assert s.count(a)==1; put(p,s.replace(a,b,1))
put(d/'VERSION',v+'\n');put(d/'BUILD_REVISION','r79\n')
summary=["La restauration d’un fichier de sauvegarde vérifie le journal et la séance en cours avant d’enregistrer le profil. Si ces données ne sont pas lisibles, rien n’est importé."]
p=d/'release-history.json';j=json.loads(p.read_text());assert j['currentVersion']=='1.2.18'
j['currentVersion']=v;j['entries'].insert(0,{'version':v,'displayVersion':v,'summary':summary})
put(p,json.dumps(j,ensure_ascii=False,indent=2)+'\n')
p=d/'CHANGELOG.md';s=p.read_text();assert s.count('## V1.2.18')==1
put(p,s.replace('## V1.2.18','## V1.2.19\n'+'\n'.join('- '+x for x in summary)+'\n\n## V1.2.18',1))


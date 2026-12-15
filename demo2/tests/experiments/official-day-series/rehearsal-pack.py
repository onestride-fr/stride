"""Update metadata in a disposable copy only. Not a publishing workflow."""
from pathlib import Path
import json,sys
d=Path(sys.argv[1])
assert d.name=='rehearsal-r77'
def put(p,s):
 p.unlink()
 p.write_text(s)
v='1.2.17'
for f,a,b in [('index.html','<meta name="application-version" content="1.2.16">','<meta name="application-version" content="1.2.17">'),('sw.js',"const C='stride-officiel-shell-v1.2.16-", "const C='stride-officiel-shell-v1.2.17-r77-")]:
 p=d/f;s=p.read_text();assert s.count(a)==1; put(p,s.replace(a,b,1))
put(d/'VERSION',v+'\n');put(d/'BUILD_REVISION','r77\n')
summary=[
 "En salle, certains programmes Débutant ou Régulier sur deux ou trois créneaux peuvent être recalculés avant la première séance, sans bouton ni remise à zéro. Un sport extérieur habituel renseigné une à deux fois par semaine ne les exclut pas automatiquement.",
 "Une préférence de séries en salle est indépendante de ton niveau et s’enregistre sur cet appareil. Le Coach ne remplace pas le temps gagné par du cardio et n’augmente pas la charge.",
 "Passer le retour au calme n’empêche plus de terminer si tous les exercices principaux sont réalisés. Le Journal conserve ce qui a réellement été fait."
]
p=d/'release-history.json';j=json.loads(p.read_text());assert j['currentVersion']=='1.2.16'
j['currentVersion']=v;j['entries'].insert(0,{'version':v,'displayVersion':v,'summary':summary})
put(p,json.dumps(j,ensure_ascii=False,indent=2)+'\n')
p=d/'CHANGELOG.md';s=p.read_text();assert s.count('## V1.2.16')==1
put(p,s.replace('## V1.2.16','## V1.2.17\n'+'\n'.join('- '+x for x in summary)+'\n\n## V1.2.16',1))

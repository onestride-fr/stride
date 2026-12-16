from pathlib import Path
import sys,json
p=Path(sys.argv[1])
a,b='1.0.197','1.0.198'
version=p/'VERSION'; revision=p/'BUILD_REVISION'
assert version.read_text().strip()==a and revision.read_text().strip()=='r250'
version.write_text(b+'\n');revision.write_text('r251\n')
h=p/'index.html';s=h.read_text()
assert s.count('content="'+a+'"')==1
h.write_text(s.replace('content="'+a+'"','content="'+b+'"',1))
sw=p/'sw.js'; s=sw.read_text()
assert s.count('coach-demo2-v1.0.197-r250')==1
sw.write_text(s.replace('coach-demo2-v1.0.197-r250','coach-demo2-v1.0.198-r251',1))
notes=[
 "Accueil et Parcours annoncent la durée réellement estimée et les choix disponibles avant le départ.",
 "En Salle, une recommandation de récupération ou de volume récent ne bloque pas la séance du programme quand elle reste compatible avec le matériel et les restrictions. La récupération indépendante ne fait pas avancer le programme.",
 "Si le contexte change ou que l’enregistrement échoue, la séance ne démarre pas et le programme comme le journal restent intacts."
]
c=p/'CHANGELOG.md';s=c.read_text();anchor='## V'+a+'\n'
assert s.count(anchor)==1 and ('## V'+b) not in s
c.write_text(s.replace(anchor,'## V'+b+'\n\n'+''.join('- '+n+'\n' for n in notes)+'\n'+anchor))
r=p/'release-history.json';s=r.read_text();d=json.loads(s)
assert d['currentVersion']==a and not any(x['version']==b for x in d['entries'])
needle='  "entries": [\n'
entry=json.dumps({'version':b,'displayVersion':b,'summary':notes},ensure_ascii=False,separators=(',',':'))
r.write_text(s.replace('"currentVersion": "'+a+'"','"currentVersion": "'+b+'"',1).replace(needle,needle+'    '+entry+',\n',1))

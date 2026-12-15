from pathlib import Path
import hashlib,json,sys
raw, out = map(Path,sys.argv[1:3])
def change(path, old, new):
 s=path.read_text()
 assert s.count(old)==1,(str(path),old,s.count(old))
 path.write_text(s.replace(old,new,1))
def hash(p):return hashlib.sha256(p.read_bytes()).hexdigest()
assert hash(raw)=='e7710d3d77260c4371f28795f6e0f49a3fd7d0e2f293de6fd121735668348251'
s=raw.read_text()
exact=[
 ("if(location.hostname==='127.0.0.1'&&!advance&&!prescription.supplemental&&prescription.qaColdVolume","if(!advance&&!prescription.supplemental&&prescription.qaColdVolume"),
 ("if(location.hostname!=='127.0.0.1'||!p?.id||p.id!==d.program?.id||p.frequency!==3||p.focus!=='balanced'","if(!p?.id||p.id!==d.program?.id||p.frequency!==3||p.focus!=='balanced'"),
 ("if(location.hostname!=='127.0.0.1'||!p?.strideQaColdFullBodyV1||!Number.isInteger(p.completed)","if(!p?.strideQaColdFullBodyV1||!Number.isInteger(p.completed)"),
 ('name="application-version" content="1.0.186"','name="application-version" content="1.0.187"')
]
for old,new in exact:
 assert s.count(old)==1,old
 s=s.replace(old,new,1)
s=s.replace('strideQaColdFullBodyV1','strideColdFullBodyV1').replace("'cold-probe-v1'","'cold-fullbody-v1'")
assert "const strideCoachRevision='0.3.127'" in s
(out/'index.html').write_text(s)
change(out/'VERSION','1.0.186\n','1.0.187\n')
change(out/'BUILD_REVISION','r239\n','r240\n')
change(out/'sw.js',"const C='coach-demo2-v1.0.186-r239'","const C='coach-demo2-v1.0.187-r240'")
notes=[
 "En salle, certains nouveaux programmes (règle Corps entier v1) répartissent les séries sur la semaine pour conserver des exercices du haut et du bas du corps au fil des séances.",
 "Après une absence confirmée, le Coach garde les exercices de référence sans rajouter de séries de triceps pour rattraper. Les programmes déjà commencés ne sont pas recalculés."
]
change(out/'CHANGELOG.md','## V1.0.186\n','## V1.0.187\n'+''.join('- '+n+'\n' for n in notes)+'\n## V1.0.186\n')
p=out/'release-history.json'
h=json.loads(p.read_text())
assert h['currentVersion']=='1.0.186' and all(x['version']!='1.0.187' for x in h['entries'])
h['currentVersion']='1.0.187'
h['entries'].insert(0,{'version':'1.0.187','displayVersion':'1.0.187','summary':notes})
p.write_text(json.dumps(h,indent=2,ensure_ascii=False)+'\n')
for name in ['index.html','VERSION','BUILD_REVISION','CHANGELOG.md','release-history.json','sw.js']:
 print(hash(out/name),name)

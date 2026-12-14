from pathlib import Path
import re,json
w=Path('coach2/force-undulation-prototype')
base=w/'release-raw-base'
dest=w/'release-source/demo2'
stage=w/'integration-live'
def one(text,a,b):
 assert text.count(a)==1,(a,text.count(a))
 return text.replace(a,b)
def save(p,text):
 if p.exists(): p.unlink()
 p.write_text(text)
release='1.0.164';rev='r217'
cue='Sur certains cycles Force en salle, le Coach alterne séries courtes et séries de technique sur un même appareil déjà maîtrisé. Il conserve les séries et le repos, ne monte pas la charge automatiquement et revient au plan habituel si les deux créneaux ne conviennent pas.'
lines=(stage/'index.html').read_text().splitlines(keepends=True)
prefix='</style><link rel="stylesheet" href="./stride-session-ui.css'
src=[x for x in (base/'index.html').read_text().splitlines(keepends=True) if x.startswith(prefix)]
out=[i for i,x in enumerate(lines) if x.startswith(prefix)]
assert len(src)==len(out)==1
lines[out[0]]=src[0]
s=one(''.join(lines),"const strideCoachRevision='0.3.113'","const strideCoachRevision='0.3.114'")
save(dest/'index.html',s)
save(dest/'stride-coach-force.js',(stage/'stride-coach-force.js').read_text())
sw=one((base/'sw.js').read_text(),'coach-demo2-v1.0.163-r216','coach-demo2-v'+release+'-'+rev)
a="const core=['./','./index.html',"
save(dest/'sw.js',one(sw,a,a+"'./stride-coach-force.js?v=1',"))
save(dest/'VERSION',release+'\n')
save(dest/'BUILD_REVISION',rev+'\n')
h=json.loads((base/'release-history.json').read_text())
assert h['currentVersion']=='1.0.163'
h['currentVersion']=release;h['entries'].insert(0,dict(version=release,displayVersion=release,summary=[cue]))
save(dest/'release-history.json',json.dumps(h,ensure_ascii=False,indent=2)+'\n')
prev=(base/'CHANGELOG.md').read_text()
assert '## V1.0.163' in prev
save(dest/'CHANGELOG.md',one(prev,'## V1.0.163',f'## V{release}\n- Coach 0.3.114 : {cue}\n\n## V1.0.163'))
(dest/'tests').mkdir(exist_ok=True)
save(dest/'tests/coach-force.cjs',(w/'coach-force.cjs').read_text())
workflow=(w/'pages-r216.yml').read_text()
a='          node source/demo2/tests/coach-progression.cjs site/demo2\n'
path=w/'release-source/.github/workflows'
path.mkdir(parents=True,exist_ok=True)
save(path/'pages.yml',one(workflow,a,a+'          node source/demo2/tests/coach-force.cjs site/demo2\n'))

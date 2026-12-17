from pathlib import Path
import sys,hashlib,re,json
a,b=map(Path,sys.argv[1:3])
def hash(file):return hashlib.sha256(file.read_bytes()).hexdigest()
def inv(root):return {str(x.relative_to(root)):hash(x) for x in root.rglob('*') if x.is_file()}
aa,bb=inv(a),inv(b)
delta={'index.html','sw.js','VERSION','BUILD_REVISION','CHANGELOG.md','release-history.json'}
assert aa.keys()==bb.keys()
assert {x for x in aa if aa[x]!=bb[x]}==delta
assert aa['index.html']=='9b88ca04cf7690087b44608cac244f7beef9d7808d743fbb253469a1ccb9ea73',aa['index.html']
for p,expected in [(a,('1.0.213','r266')),(b,('1.0.214','r267'))]:
 version,revision=expected;html=(p/'index.html').read_text();sw=(p/'sw.js').read_text()
 assert (p/'VERSION').read_text().strip()==version and (p/'BUILD_REVISION').read_text().strip()==revision
 assert f'name="application-version" content="{version}"' in html
 assert json.loads((p/'release-history.json').read_text())['currentVersion']==version
 key=re.search(r"const C='([^']+)'",sw)[1]
 assert key==f'stride-demo-current-v{version}-{revision}-catalogue-5-'+hash(p/'index.html')[:16]
 print('STAGED_RELEASE',json.dumps({'version':version,'revision':revision,'cache':key,
 'index':hash(p/'index.html'),'worker':hash(p/'sw.js'),'paths':len(aa)}),flush=True)
def body(s,label):
 i=s.index('function '+label+'(')
 m=re.search(r'\n(?:async )?function [\w$]+\(',s[i+1:])
 return s[i:i+1+m.start()] if m else None
s=(a/'index.html').read_text();t=(b/'index.html').read_text()
for f in ['persistProfiles','strideCancelUnstartedSession','strideRestartSessionNow','strideFinishExerciseRest','strideAddOneSet','start']:
 if ('function '+f+'(') in s:
  assert body(s,f)==body(t,f),(f,'unexpected');
print('PACKAGE_DIFF_SIX_ONLY',*sorted(delta),flush=True)

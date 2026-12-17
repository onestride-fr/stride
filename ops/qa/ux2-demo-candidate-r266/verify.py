from pathlib import Path
import sys,json,re,hashlib
a,b,native=map(Path,sys.argv[1:4])
def manifest(p):return {str(x.relative_to(p)):hashlib.sha256(x.read_bytes()).hexdigest() for x in p.rglob('*') if x.is_file()}
aa,bb=manifest(a),manifest(b)
assert aa.keys()==bb.keys()
diff={k for k in aa if aa[k]!=bb[k]}
assert diff=={'index.html','sw.js','VERSION','BUILD_REVISION','CHANGELOG.md','release-history.json'},diff
for p,version,rev in [(a,'1.0.212','r265'),(b,'1.0.213','r266')]:
 html=(p/'index.html').read_text(); sw=(p/'sw.js').read_text()
 manifest_p=json.loads((p/'manifest.webmanifest').read_text())
 assert manifest_p['scope']==manifest_p['start_url']=='./'
 assert all((p/i['src']).is_file() for i in manifest_p['icons'])
 assert (p/'VERSION').read_text().strip()==version and (p/'BUILD_REVISION').read_text().strip()==rev
 assert f'name="application-version" content="{version}"' in html
 assert json.loads((p/'release-history.json').read_text())['currentVersion']==version
 key=re.search(r"const C='([^']+)'",sw)[1]
 assert key==f'stride-demo-current-v{version}-{rev}-catalogue-5-'+manifest(p)['index.html'][:16],key
 core=re.search(r"const core=\[(.*?)\];",sw)[1]
 opts=re.findall(r"'([^']+)'",core);assert all((p/r.split('?',1)[0]).exists() for r in opts)
 for r in opts:
  if '?' in r:assert r in html,r
 print('verified',rev,key,'index-sha256',aa['index.html'] if p==a else bb['index.html'])
bx=(b/'index.html').read_text();ax=(a/'index.html').read_text()
# Native changes are below the plan/reader paths. The main markup and stock logic may be brought forward only unchanged.
for name in ('strideUnstartedProgramSession','strideCancelUnstartedSession','strideRestartSessionNow','strideRestExtraSetContext','strideRestProgramCandidates','strideBonusActions','strideRestCanWait','strideFinishExerciseRest'):
 def fn(x):
  m=re.search(r'\bfunction '+name+r'\(',x)
  assert m,name
  end=re.search(r'\bfunction [A-Za-z_$][\w$]*\(',x[m.end():])
  return x[m.start():m.end()+end.start()] if end else x[m.start():]
 assert fn(ax)==fn(bx),name
# Confirm all version-tag changes come from the existing builder. The two native changed views are the exact reviewed candidate.
def vs(x): return re.sub(r'1\.0\.21[23](?:-r26[56])?', 'BUILD', x)
assert 'data-stride-program-roadmap' not in ax
assert 'data-stride-program-roadmap' in bx
n=vs(native.read_text())
assert n[n.index('function strideJourneyExternalSummary'):n.index('\nfunction render(){',n.index('function journeyMarkup'))] in vs(bx)
print('identical staged manifest/install files, 6 release changes; REC RESET BONUS function parity')

from pathlib import Path
import hashlib, json, os, re, subprocess as sh, sys
ids={
 "base": "aa755d1f867e1552e5397082cbdd9b6f91a4ae11",
 "guide": "e6d1f8953b8d7f085f79104eff005de4756d526b",
 "reader": "456cbe1b0590a753d94f31f35775fe8309a5dd57",
 "readerHarness": "ac6069633d0ce30f6b3d24d06a36a40f914f4bd5",
 "prod": "3f6bdd050179adff2b72416f62553ee05c4ee8c5",
 "short": "5ad9344531c62acf97c25dc1a0f9022e2fbdce86",
 "run": "e1a21648a489b0f646924e963d220cdef15ae013",
 "sports": "4ba3fc3d2b3b35b62c483429a90ad8681df090ff",
 "sportTest": "49c3a1d68cd3888df43d241ff9d4731ba2e2957c",
 "calTest": "793be9a3e902150d9d70c09eda15340fe33cb016",
 "trunk": "821ce29d99a8a7e4c068e341c4491e43cedbc276",
 "trunkTest": "940f259fefd76270602e125726d8d5864f0a95af",
 "four": "24ca8ef83ccce0cc838c15d9fdf78b656b4c3d93"
}
root=Path(sys.argv[1]).resolve()
ops=Path(__file__).parent.resolve()
def cmd(*args,**kw):
 return sh.check_output(args,**kw)
def src(commit,path):
 return cmd('git','show',ids[commit]+':'+path)
def jsn(commit,path):
 return json.loads(src(commit,path))
def once(html,a,b,tag):
 assert html.count(a)==1,(tag,html.count(a),a[:120])
 return html.replace(a,b,1)
def apply(html,edits,tag):
 for i,(before,after) in enumerate(edits):html=once(html,before,after,(tag,i))
 return html
def block(s,start,end):
 return s.split(start,1)[1].split(end,1)[0]
BASE='demo2/index.html'
base=src('base',BASE).decode()
guide=src('guide',BASE).decode()
assert cmd('git','rev-parse',ids['guide']+':'+BASE).decode().strip()=='a765213ff5fbc3ee6e0dab131d237586c0b025e7'
assert block(base,'function stridePriorityCalendarRegion','function weekKinds')==block(guide,'function stridePriorityCalendarRegion','function weekKinds')
assert 'baselineAdjacency=scheduleVersion===2' in guide and 'const pendingNow=' in guide
assert 'function strideGuide' in guide
common=[
 ('short',jsn('short','ops/qa/salle-strategy-constrained-r265/delta.json')),
 ('run',jsn('run','ops/qa/salle-ch13-sport-mixed-r265/delta.json')),
 ('sport',jsn('sports','ops/qa/salle-ch13-sport-secondaire-r265/delta.json'))
]
layouts={
 'reader':jsn('reader','ops/qa/salle-strategy-reader-bridge-r265/delta.json'),
 'prod':jsn('prod','ops/qa/salle-pectoraux-r265/delta.json')
}
trunkDiff=cmd('git','diff',ids['base'],ids['trunk'],'--',BASE)
assert trunkDiff.startswith(b'diff --git a/demo2/index.html b/demo2/index.html')
assert trunkDiff.count(b'diff --git ')==1
for kind in ['stock','reader','prod','prod-core']:
 source='base' if kind=='stock' else 'guide'
 dest=root/kind
 dest.mkdir(parents=True,exist_ok=True)
 archive=cmd('git','archive',ids[source],'demo2')
 sh.run(['tar','-x','-C',str(dest)],input=archive,check=True)
 out=dest/'demo2'
 if source=='guide':
  tag='reader' if kind=='reader' else 'prod'
  ed=layouts[tag]
  assert apply(base,ed,'verify-exact-'+tag)==src(tag,BASE).decode()
  html=apply(guide,ed,tag)
  for label,pairs in common:
   if not isinstance(pairs,list):pairs=[[pairs['find'],pairs['rep']]]
   if label=='short' and tag=='prod':
    pairs=[p[:] for p in pairs]
    for pair in pairs:
     if pair[0]=="+strideSessionIntent(p,spec)+(shortSummary?":
      combined="+strideSessionIntent(p,spec)+(shortPriority?'<p data-stride-short-priority>'+esc(shortPriority)+'</p>':'')+"
      pair[0]=combined+"(shortSummary?"
      pair[1]=combined+pair[1][len("+strideSessionIntent(p,spec)+"):]
   html=apply(html,pairs,label)
  assert block(base,'function stridePriorityCalendarRegion','function weekKinds')==block(html,'function stridePriorityCalendarRegion','function weekKinds'),'calendar r265 rules changed'
  assert block(guide,'function strideOpenMovementGuide','function strideResistanceGuidanceSafe')==block(html,'function strideOpenMovementGuide','function strideResistanceGuidanceSafe')
  assert 'data-stride-live-guide-advice' in html
  old=1 if kind=='reader' else 3
  html=once(html,'stride-coach-weekdays.js?v='+str(old),'stride-coach-weekdays.js?v=4','weekday-html')
  (out/'index.html').write_text(html)
  sw=(out/'sw.js').read_text()
  (out/'sw.js').write_text(once(sw,'stride-coach-weekdays.js?v=1','stride-coach-weekdays.js?v=4','weekday-precache'))
  (out/'stride-coach-weekdays.js').write_bytes((ops/'weekday-composed.cjs').read_bytes())
  if kind=='prod-core':
   # QA composition only: perform the exact independent CH15 file patch, no change to its branch.
   header,*hunks=re.split(rb'(?m)(?=^@@ )',trunkDiff)
   assert len(hunks)==3
   first,bridge,last=hunks
   assert b'remaining+=strideGymCoreFamily' in bridge and b'strideApplyCycleStrategy' in bridge
   assert not any(line.startswith(b'-') for line in bridge.splitlines()[1:])
   local_call=b''.join(line[1:] for line in bridge.splitlines(keepends=True)[1:] if line.startswith(b'+')).decode()
   assert local_call in src('trunk',BASE).decode()
   sh.run(['patch','-p1','--fuzz=0','--batch','--forward'],cwd=dest,input=header+first+last,check=True)
   plan=out/'index.html'
   call='strideApplyCycleStrategy(plan,details,p,phase.phase,now);'
   plan.write_text(once(plan.read_text(),call,local_call+call,'CH15 before cycle while preserving CH13 route result'))
  for name in ['coach-safety.cjs','coach-weekdays.cjs']:
   contents=src('calTest','demo2/tests/'+name).decode()
   if name=='coach-safety.cjs':
    contents,n=re.subn(r'(stride-coach-weekdays\\.js\\\?v=)[123]',r'\g<1>4',contents)
    assert n==2 and contents.count('v=4')>=2
   (out/'tests'/name).write_text(contents)
 stamp=out/'sw.js'
 sw=stamp.read_text()
 stamp.write_text(once(sw,'coach-demo2-v1.0.212-r265','coach-demo2-qa-ch13-'+kind,'qa-cache'))
 # The real build emits catalogue artifacts. Retain the tested composed exact
 # HTML and worker; the harness checks their cached and served bytes.
 html=(out/'index.html').read_bytes();sw=stamp.read_bytes()
 sh.run(['python3','ops/build-stride-demo-catalogue.py',str(out)],check=True)
 (out/'index.html').write_bytes(html);stamp.write_bytes(sw)
 print('ARTIFACT',kind,*[hashlib.sha256((out/path).read_bytes()).hexdigest() for path in ('index.html','sw.js','stride-coach-weekdays.js')])

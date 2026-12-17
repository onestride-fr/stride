"""Independent limited evidence audit. Raw traces go to stdout and a CI artifact."""
from pathlib import Path
from hashlib import sha256
from urllib.request import urlopen
from uuid import uuid4
import sys, os, json
entry=Path('ops/qa/officielle-r84-phase-continuite/native.py')
original=entry.read_bytes()
assert sha256(original).hexdigest()=='ac259554006cea81c94d9093010ab79fd59cdaf4a23f7693f9b02fb4726e5dc2'
assert sha256(original+b'\n').hexdigest()=='6a2e48e516eb0ea30b1f36897e86bc2a4e18c5678488a6cdbcc5afb53a4fad5c'
shared=original.decode();shared=shared[:shared.index('focus,secondary,mode,lt,level,experience,sportfreq,freq=')]
exec(compile(shared,str(entry),'exec'))
focus=os.environ['QA_GOAL'];base,to=('pec','cableflylow') if focus=='chest' else ('kick','cablekick')
secondary=[];mode='gym';lt=90;level='regular';experience='experienced';sportfreq=0;freq=3
def line(label,**kwargs):print(json.dumps(dict(event=label,**kwargs),ensure_ascii=False),flush=True)
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.environ['STRIDE_CHROMIUM'],args=['--no-sandbox','--no-proxy-server','--disable-dev-shm-usage','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
  ctx=b.new_context(timezone_id='Europe/Paris',viewport={'width':390,'height':844},service_workers='allow')
  ctx.route('**/*',lambda r:r.continue_() if r.request.url.startswith(origin) else r.abort())
  page=ctx.new_page();page.set_default_timeout(12000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  cdp=ctx.new_cdp_session(page)
  cdp.on('ServiceWorker.workerVersionUpdated',lambda event:line('CDP_WORKER',versions=[{k:v[k] for k in ('versionId','status','runningStatus','scriptURL') if k in v} for v in event['versions']]))
  cdp.send('ServiceWorker.enable')
  prep(page)
  page.wait_for_function('!!navigator.serviceWorker.controller')
  date(page,21)
  page.evaluate("""({base,to})=>{
   const p=d.program;p.completed=9;
   function seed(id,n,k,ago,weight,role){const end=Date.now()-ago*86400000;
    d.history.push({programId:id,sessionNumber:n,sessionKind:role,gym:gymName(),originalGym:gymName(),
     start:end-2200000,end,closureKind:'finished',originalPlan:[k],
     originalPrescription:{[k]:{sets:3,rest:90,reps:'10–15'}},feedback:{fatigue:'medium',difficulty:'easy'},
     skips:[],skipEvents:[],logs:[1,2,3].map(setNumber=>({k,gym:gymName(),kg:weight,reps:12,feel:'easy',status:'complete',setNumber,date:end}))});
   }
   const role=p.focus==='chest'?'upperA':'lowerA';
   seed(p.id,4,base,14,31,role);seed(p.id,7,base,7,31,role);
   seed('older-practice',1,to,19,7,role);seed('older-practice',2,to,17,7,role);save();
  }""",{'base':base,'to':to})
  original_state=page.evaluate('JSON.stringify([d.program,d.history,d.active])')
  earlier=history(page);program_id=identity(page)
  def spec():
   return page.evaluate("""()=>{const p=d.program,r=strideRouteProgramAt(p,p.completed,90),normal=strideQaOrdinaryChoice(r,90,p);
    const s=normal?strideRouteOrdered(normal,strideRouteProgramKey(p,90),strideRouteFull(normal)):r;
    return {plan:s.plan,details:s.details};}""")
  stock=spec();assert base in stock['plan'] and to not in stock['plan'],stock
  def switch(next_root,label):
   global activeRoot,cut
   activeRoot=next_root;cut=False;ctx.set_offline(False)
   page.evaluate("""async()=>{const r=await navigator.serviceWorker.getRegistration();window.qaWorker=navigator.serviceWorker.controller;await r.update()}""")
   page.wait_for_function('navigator.serviceWorker.controller!==window.qaWorker')
   cut=True;ctx.set_offline(True)
   try:urlopen(origin+uuid4().hex,timeout=5)
   except OSError:pass
   else:raise AssertionError('network-cut probe did not fail')
   rp=page.reload(wait_until='domcontentloaded')
   exact=sha256(rp.body()).hexdigest()
   assert rp.from_service_worker and rp.body()==(next_root/'index.html').read_bytes()
   line('SW_NAVIGATION',side=label,bytes_sha256=exact,service_worker=rp.from_service_worker,refused=networkFailed)
  switch(candidate,'candidate')
  assert page.evaluate('JSON.stringify([d.program,d.history,d.active])')==original_state
  s=planned(page,9)
  assert s['preview']['exact'] and [to if j==base else j for j in stock['plan']]==s['plan'],s
  assert all(s['details'][to if j==base else j]==v for j,v in stock['details'].items())
  prefix=batch(page,stop_after_set=True)
  saved=page.evaluate('JSON.stringify([d.program,d.history,d.active])')
  switch(root,'rollback')
  assert page.evaluate('JSON.stringify([d.program,d.history,d.active])')==saved
  resume(page);assert page.evaluate('JSON.stringify([d.program,d.history,d.active])')==saved
  work=batch(page)
  assert work['before'][to] in ('','0','7'),work
  finish(page);assert identity(page)==program_id
  assert page.evaluate("raw=>JSON.stringify(d.history.slice(0,-1))===raw",earlier)
  assert page.evaluate('d.program.completed===10&&d.history.length===5&&!d.active')
  assert page.evaluate("k=>d.history.at(-1).originalPlan.includes(k)&&d.history.at(-1).logs.filter(z=>z.k===k).every(z=>z.kg===7)",to)
  assert not errors,errors
  line('PHASE_PROVENANCE_MINIMAL',focus=focus,native_closures=1,seeded_histories=4,org_movement=base,variant=to,load_prefill=work['before'][to],refused=networkFailed)
  b.close()
finally:srv.shutdown()

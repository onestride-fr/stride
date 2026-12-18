from pathlib import Path
import shutil
base_dir=Path(__file__).resolve().parent
parent=base_dir.parent/'reconcile'
# Reuse the pinned GPT staging and controls. Do not run the old loss witness.
source=(parent/'run.py').read_text().split('audit=(here')[0]
exec(source.replace('reload_offline(fresh,candidate)','offline(fresh)').replace(" and fresh.evaluate('strideBuildVersion()')=='1.0.223'","").replace('here=Path(__file__).resolve().parent','here=parent'))
def patch(html):
 def sub(needle,value,n=1):
  nonlocal html
  assert html.count(needle)==n,(needle,html.count(needle))
  html=html.replace(needle,value)
 sub('<head>','<head><script>Object.defineProperty(window,"localStorage",{configurable:true,get(){throw Error("BRIDGE_REQUIRED")}})</script><script src="./bridge.js"></script>')
 sub("bootProfile();syncGyms();if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});","bootProfile();")
 sub('function commitFeedback(advancePartial=false)','async function commitFeedback(advancePartial=false)')
 sub('localStorage.setItem(profileKey,JSON.stringify(next));profiles=next;d=data;', 'localStorage.reset(profileKey,JSON.stringify(next));profiles=next;d=data;')
 sub("save();document.getElementById('feedbackdialog').remove();","if(!await localStorage.close(JSON.stringify(profiles)))return;document.getElementById('feedbackdialog').remove();",2)
 return html
html=patch((candidate/'index.html').read_text())
(candidate/'frame.html').write_text(html)
for file in ['index.html','bridge.js','app.js','store.js']:
 shutil.copyfile(base_dir/file,candidate/file)
worker=candidate/'sw.js'
key=candkey+'-c1-'+digest(''.join((candidate/f).read_text() for f in ['index.html','bridge.js','app.js','store.js','frame.html']).encode())[:12]
worker.write_text(worker.read_text().replace(candkey,key).replace('const core=[',"const core=['./frame.html','./bridge.js','./store.js','./app.js',"))
with worker.open('a') as stream:
 stream.write("\nself.addEventListener('message',e=>{if(e.data==='QA_READER')e.ports[0]?.postMessage('C1-ATOMIC-1')});\n")
candkey=key
def out(**args):print(json.dumps(args,ensure_ascii=False),flush=True)
out(cache=key,frame=digest(html.encode()),worker=digest(worker.read_bytes()))
def offline(p):
 refused=srv.rejected
 response=p.reload(wait_until='domcontentloaded')
 assert response.from_service_worker and srv.rejected>refused
 assert response.body()==(candidate/'index.html').read_bytes()
def reader(p):
 p.wait_for_selector('iframe',timeout=4000)
 f=p.frames[1]
 f.wait_for_function('typeof show==="function" && !!d.program')
 assert f.evaluate('strideBuildVersion()')=='1.0.223'
 return f
def wait(p):
 p.evaluate('()=>pending')
 if not p.locator('iframe').count():raise RuntimeError(p.inner_text('#state'))
 return p.evaluate('Journal.read()')
def data(h):return h['doc']['items']['qa-actual']['data']
def setup(b):
 c,old,p,tab=start(b)
 p.set_default_timeout(5000)
 p.locator('#seed').click()
 f=reader(p)
 return c,old,p,f,tab
def launch(p,f,once):
 if once:
  f.evaluate("goalEditor()")
  f.locator('[onclick="strideOnceDialog()"]').first.click()
  f.select_option('#onceFocus','upper')
  f.locator('[onclick="strideSaveOnce()"]').first.click()
  wait(p)
 launch60(f)
 h=wait(p)
 assert bool(data(h)['active'].get('once'))==once
 return h
def work(p,f,partial,extra=False):
 if extra:
  js=helpers.split('def batch(')[1].split('page.evaluate("""')[1].split('"""')[0]
  js=js.replace('if(recover){',"""if(recover){
   const add=document.querySelector('.stride-rest-extra-set');
   if(add&&!add.disabled&&window.extras<9){
    click(add);if(a.restSetChoice)window.extras++;
   }""")
  f.evaluate('window.extras=0')
  result=f.evaluate(js,dict(mode='stock',stop=False,style='normal'))
  advance(p,result['now'])
 else:
  # Frame actions run under the top-level Playwright clock.
  js=helpers.split('def batch(')[1].split('page.evaluate("""')[1].split('"""')[0]
  result=f.evaluate(js,dict(mode='stock',stop=partial,style='normal'))
  advance(p,result['now'])
 h=wait(p)
 if partial:
  f.evaluate('stopSession()')
  h=wait(p)
 else:f.locator('button[onclick="finish()"]').click(force=True)
 assert bool(data(h)['active'].get('partial'))==partial
 return h
def confirm(f):
 f.locator('#fd').select_option('easy')
 f.locator('#ff').select_option('low')
 f.get_by_role('button',name='Enregistrer mon bilan').click(force=True)
def keys(p):
 return p.evaluate("""async()=>new Promise((ok,no)=>{
 const r=indexedDB.open('qa-c1-r276-atomic');
 r.onsuccess=()=>{const db=r.result,k=db.transaction('state').objectStore('state').getAllKeys();
 k.onsuccess=()=>{db.close();ok(k.result)};k.onerror=()=>no(k.error)}
 })""")
def inspect(p):
 return p.evaluate('Journal.read()')
def refuse(p,code):
 p.wait_for_function("c=>document.getElementById('state').textContent.includes(c)",arg=code,timeout=4500)
 assert p.locator('iframe').count()==0
def fault(p,point):
 p.evaluate("""point=>{
  const proto=IDBObjectStore.prototype;
  const fn=point==='head'?'put':'add',original=proto[fn];
  proto[fn]=function(v,k){
   if(this.name==='state'&&(point==='head'?k==='head':k.startsWith('close:'))){
    proto[fn]=original;
    if(point==='quota')throw new DOMException('Quota QA','QuotaExceededError');
    return this.add(v,'head');
   }
   return original.call(this,v,k);
  };
 }""",point)
def check_closed(p,baseline,before,after,once,partial):
 a=data(before)['active'];d=data(after);last=d['history'][-1]
 assert d['active'] is None and after['rev']==before['rev']+1
 assert last['logs']==a['logs'] and last['plan']==a['plan'] and last['start']==a['start']
 assert d['history'][:-1]==data(baseline)['history']
 assert after['doc']['items']['neighbor']==baseline['doc']['items']['neighbor']
 assert d['program']['completed']==1+(not once)
 if once:
  assert d['strideOnce']['done'] and d['program']==data(before)['program']
  assert (d['strideOnce']['percent']==100)==(not partial)
 assert [k for k in keys(p) if k.startswith('close:')]==[after['lastReceipt']]
 assert p.evaluate('h=>Journal.coherent(h)',after)
def replay(p,before,after):
 result=p.evaluate("""async h=>{
 const t=Journal.ticket(h),head=await Journal.read(),bytes=JSON.stringify(Journal.project(head));
 const r=await Journal.commit(t,bytes,'close');
 const doc=JSON.parse(bytes);
 doc.items['qa-actual'].data.history.at(-1).logs[1].kg++;
 const refused=await Journal.commit(t,JSON.stringify(doc),'close').catch(e=>e.message);
 return [r.replay,r.receipt.rev,r.receipt.key,refused]
 }""",before)
 assert result==[True,after['rev'],after['lastReceipt'],'CONTENT_CONFLICT'],result
 assert inspect(p)==after
 # Refuse an old active session even if a caller submits the current token.
 denied=p.evaluate("""async before=>{
  const h=await Journal.read(),obj=Journal.project(h);
  obj.items['qa-actual'].data.active=Journal.data(before).active;
  return Journal.commit(Journal.ticket(h),JSON.stringify(obj),'save').catch(e=>e.message)
 }""",before)
 assert denied=='RESURRECTION' and inspect(p)==after,denied
def scenario(b,name):
 c,old,p,f,tab=setup(b)
 once=name.startswith('once');partial=name.endswith('partial')
 baseline=wait(p)
 launch(p,f,once)
 before=work(p,f,partial,name=='extra')
 assert len(data(before)['active']['logs'])=={'program':15,'once':15,'once-partial':2,'extra':24}[name]
 initialKeys=keys(p)
 faults=['quota','receipt','head'] if once else ['head']
 for point in faults:
  fault(p,point)
  confirm(f)
  refuse(p,'QuotaExceededError' if point=='quota' else 'ConstraintError')
  assert inspect(p)==before and keys(p)==initialKeys
  offline(p);f=reader(p)
  f.evaluate("show('train')")
  assert wait(p)==before
  f.evaluate("if(!document.querySelector('#feedbackdialog'))finish()")
  assert f.evaluate('d.active.logs')==data(before)['active']['logs']
 confirm(f)
 after=wait(p)
 check_closed(p,baseline,before,after,once,partial)
 if name=='program':
  target=c.new_cdp_session(p).send('Target.getTargetInfo')['targetInfo']['targetId']
  dev=b.new_browser_cdp_session()
  session=dev.send('Target.attachToTarget',dict(targetId=target))['sessionId']
  with p.expect_event('crash',timeout=10000):
   dev.send('Target.sendMessageToTarget',dict(sessionId=session,message=json.dumps(dict(id=1,method='Page.crash'))))
  p=tab()
 offline(p);f=reader(p)
 assert wait(p)==after
 assert f.evaluate('d.history')==data(after)['history']
 replay(p,before,after)
 # Old stock reader never saw the new closed generation.
 assert old.evaluate('d.history.length')==1
 old.locator('#duration').select_option('45')
 old.wait_for_function('d.lastDuration===45')
 refuse(p,'LEGACY_DIVERGED')
 assert inspect(p)==after
 offline(p);refuse(p,'LEGACY_DIVERGED')
 assert inspect(p)==after
 assert p.evaluate("""async()=>{const h=await Journal.read();
 return Journal.commit(Journal.ticket(h),JSON.stringify(Journal.project(h)),'save').catch(e=>e.message)}
 """)=='LEGACY_DIVERGED'
 assert json.loads(p.locator('pre').inner_text())['items']['qa-actual']['data']['history']==data(after)['history']
 if name=='extra':
  # Real worker rollback, then return to the same reader. Never publish into legacy.
  srv.cut=False;srv.build=stock;change_shell(p,stock,stockkey)
  p.wait_for_function("!controllerReady")
  p.click('#read')
  assert p.locator('iframe').count()==0 and p.locator('#seed').is_hidden()
  srv.cut=True;reload_offline(p,stock)
  assert p.evaluate('d.history.length')==1
  srv.cut=False;srv.build=candidate;change_shell(p,candidate,candkey)
  srv.cut=True;offline(p);refuse(p,'LEGACY_DIVERGED');out(reentry=p.inner_text('#state'))
  assert inspect(p)==after
 out(case=name,rollbackCycle=name=='extra',resurrection='RESURRECTION',rev=after['rev'],event=after['event'],logs=len(data(before)['active']['logs']),
     faults=faults,rollbackExact=True,receiptCount=1,replayed=True,readsAfterOldWrite=2,
     old='LEGACY_DIVERGED',neighborExact=True,rendererCrash=name=='program')
 c.close()
def race(b):
 c,old,p,f,tab=setup(b)
 initial=wait(p)
 launch(p,f,False)
 other=tab();other.set_default_timeout(5000)
 g=reader(other);g.evaluate("show('train')")
 assert wait(other)==wait(p)
 before=work(p,f,False)
 # Both copies launched the same session. Only the up-to-date one can log.
 js=helpers.split('def batch(')[1].split('page.evaluate("""')[1].split('"""')[0]
 try:g.evaluate(js,dict(mode='stock',stop=True,style='normal'))
 except Exception as e:
  if 'detached' not in str(e):raise
 refuse(other,'REVISION')
 assert inspect(p)==before
 # The stale proposal may neither truncate the Journal nor replace another owner.
 errors=p.evaluate("""async()=>{
  const h=await Journal.read(),t=Journal.ticket(h);
  async function bad(change){
   const obj=Journal.project(h);change(obj,obj.items['qa-actual'].data);
   try{await Journal.commit(t,JSON.stringify(obj),'save');return 'BUG'}catch(e){return e.message}
  }
  return [await bad((o,d)=>d.history.pop()),await bad((o,d)=>d.active.logs.shift()),
    await bad(o=>o.current='neighbor'),await bad(o=>o.items.neighbor={})]
 }""")
 assert errors==['HISTORY','SERIES','OWNER','OWNER'],errors
 assert inspect(p)==before
 f.evaluate("document.getElementById('feedbackdialog').remove();show('train')")
 f.evaluate('strideRestartSessionNow(false)')
 new=wait(p)
 assert new['event']=='RESET' and new['attempt']!=before['attempt'],new['event']
 assert not data(new)['active']['logs'] and data(new)['history']==data(initial)['history']
 offline(p);reader(p)
 assert wait(p)==new
 refused=p.evaluate("""async before=>{
  const h=await Journal.read();
  const obj=Journal.project(h);
  obj.items['qa-actual'].data.active=Journal.data(before).active;
  const propose=doc=>Journal.commit(Journal.ticket(h),JSON.stringify(doc),'save').catch(e=>e.message);
  return [await propose(Journal.project(before)),await propose(obj)];
 }""",before)
 assert refused==['SCOPE_strideRestartedAttempts','ATTEMPT'] and inspect(p)==new,refused
 out(case='race',conflict='REVISION',negative=errors,reset=True,staleAttempt=refused,confirmedBeforeReset=len(data(before)['active']['logs']))
 c.close()
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 out(chromium=b.version)
 import os
 for name in os.getenv('CASES','program once once-partial extra race').split():
  if name=='race':race(b)
  else:scenario(b,name)
 b.close()
srv.shutdown()

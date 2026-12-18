import json,sys,socket,hashlib
from pathlib import Path
from threading import Thread
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright
from datetime import datetime,timezone,timedelta
stock,candidate=map(lambda x:Path(x).resolve(),sys.argv[1:3])
class Local(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
 def do_GET(self):
  if self.server.cut:
   self.server.rejected+=1
   self.connection.shutdown(socket.SHUT_RDWR)
   self.connection.close()
   return
  self.directory=str(self.server.build)
  super().do_GET()
 def end_headers(self):
  self.send_header('Cache-Control','no-store')
  super().end_headers()
srv=ThreadingHTTPServer(('127.0.0.1',0),Local)
srv.build=stock;srv.cut=False;srv.rejected=0
Thread(target=srv.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{srv.server_port}/'
stockkey='stride-demo-current-v1.0.216-r269'
candkey=stockkey+'-qa-ch14ch17'
base=datetime(2026,1,5,18,tzinfo=timezone.utc)
def sw(p,key):
 p.wait_for_function("""async key=>!!navigator.serviceWorker.controller &&
  (await caches.keys()).filter(k=>k.startsWith('stride-demo-current-')).length===1 &&
  (await caches.keys()).includes(key) && (await (await caches.open(key)).keys()).some(r=>new URL(r.url).pathname.endsWith('/index.html'))""",arg=key,timeout=15000)
def reload_offline(p,expected):
 rejected=srv.rejected
 response=p.reload(wait_until='domcontentloaded')
 assert response is not None and response.from_service_worker, 'The offline document must come from service worker'
 assert srv.rejected>rejected, 'Network fallback was not truly cut'
 actual=hashlib.sha256(response.body()).hexdigest()
 want=hashlib.sha256((expected/'index.html').read_bytes()).hexdigest()
 print(json.dumps({'offlineDocument':actual,'expected':want,'serviceWorker':response.from_service_worker}),flush=True)
 assert actual==want,'Offline navigation must receive the exact built shell'

 p.wait_for_function('typeof coachPrescription==="function" && !!d.program')
def change_shell(p,expected,key):
 # Verify what a fresh request receives without the worker, then explicitly
 # wait for clients.claim() on the open browser page before cutting network.
 raw=p.request.get(url+'index.html')
 assert raw.ok
 assert hashlib.sha256(raw.body()).digest()==hashlib.sha256((expected/'index.html').read_bytes()).digest()
 p.evaluate("""async ()=>{window.qaPreviousWorker=navigator.serviceWorker.controller; const r=await navigator.serviceWorker.getRegistration();await r.update()}""")
 p.wait_for_function("!!navigator.serviceWorker.controller && navigator.serviceWorker.controller!==window.qaPreviousWorker",timeout=15000)
 sw(p,key)
def select60(p):
 p.evaluate("show('home')")
 p.locator('#duration').select_option('60')
def launch(p):
 select60(p)
 p.get_by_role('button',name='C’est parti',exact=False).first.click()
 if p.locator('[data-stride-ordinary-launch]').count():p.locator('[data-stride-ordinary-launch]').click()
 p.wait_for_function('!!d.active',timeout=7500)
with sync_playwright() as w:
 b=w.chromium.launch(channel='chrome');c=b.new_context(viewport={'width':390,'height':844},timezone_id='UTC')
 c.route('**/*',lambda r:r.continue_() if r.request.url.startswith(url) else r.abort())
 p=c.new_page();p.on('dialog',lambda d:d.accept());p.goto(url,wait_until='domcontentloaded');sw(p,stockkey)
 srv.build=candidate;change_shell(p,candidate,candkey);p.reload(wait_until='domcontentloaded')
 p.clock.set_fixed_time(base)
 p.evaluate("""()=>{
  const gym='QA';
  d={gym,theme:'green',birthDate:'1994-07-01',strideGymConfirmed:true,strideGoalsConfirmed:true,
   lastDuration:45,focus:'balanced',secondary:[],level:'beginner',strideResistanceExperience:'new',coachScreen:'none',
   history:[],health:[],photos:[],readiness:[],settings:{},active:null};
  profiles={current:'qa-actual',items:{'qa-actual':{name:'Fictif',data:d}}};
  gyms={QA:{present:Object.keys(E).filter(k=>!k.startsWith('strideVid_')),absent:[]}};
  localStorage.setItem(gymKey,JSON.stringify(gyms));d.program=strideProgramDraft(8,3,undefined,Date.now(),'qa-cycle');
  show('home');save();
 }""")
 def launch45(p):
  p.evaluate("show('home')")
  p.locator('#duration').select_option('45')
  p.get_by_role('button',name='C’est parti',exact=False).first.click()
  p.wait_for_function("!!d.active || !!document.querySelector('[data-stride-ordinary-launch]')")
  if not p.evaluate('!!d.active'):p.locator('[data-stride-ordinary-launch]').first.click()
  p.wait_for_function('!!d.active')
 baseline=0
 marker=None
 for i,j in enumerate([0,2,4,7,9,11,14,16]):
   p.clock.set_fixed_time(base+timedelta(days=j))
   launch45(p)
   dose=p.evaluate("Object.entries(d.active.originalPrescription).find(([,v])=>v.r269DoseBasis)||null")
   changed=dose is not None
   if changed:
    marker=dose
    assert dose[1]['sets']==3 and not (dose[1].get('r269DoseBasis')=='tolerance' and dose[1].get('cycleTarget',{}).get('action') in ('reps','load'))
    state=p.evaluate("JSON.stringify([d.program,d.history,d.active])")
    srv.cut=True;reload_offline(p,candidate)
    assert p.evaluate("JSON.stringify([d.program,d.history,d.active])")==state
    srv.cut=False;srv.build=stock;change_shell(p,stock,stockkey)
    srv.cut=True;reload_offline(p,stock)
    assert p.evaluate("JSON.stringify([d.program,d.history,d.active])")==state
    srv.cut=False;srv.build=candidate;change_shell(p,candidate,candkey)
    srv.cut=True;reload_offline(p,candidate)
    assert p.evaluate("JSON.stringify([d.program,d.history,d.active])")==state
    p.evaluate("show('train')")
   early_rest=False
   for step in range(100):
    x=p.evaluate("""()=>({now:Date.now(),i:d.active.i,n:d.active.plan.length,rest:d.active.rest,k:d.active.plan[d.active.i],timed:!!document.querySelector('#strideCardioAction')})""")
    if x['i']>=x['n']:break
    def shift(t):p.clock.set_fixed_time(datetime.fromtimestamp(t/1000,timezone.utc))
    if x['rest']:
     if not changed or early_rest:shift(max(x['now'],x['rest'])+1000)
     p.get_by_role('button',name='Reprendre maintenant',exact=True).click()
     assert p.evaluate('!d.active.rest')
     early_rest=True
    elif x['timed']:
     p.locator('#strideCardioAction').click();shift(p.evaluate('d.active.cardioTimer.end')+1000)
     p.evaluate('strideUpdateCardioAction()');p.locator('#strideCardioAction').click()
    else:
     if p.locator('#kg').count():p.locator('#kg').fill('10')
     p.locator('#reps').fill('10');p.locator('#strideWorkSetAction,button[onclick="log()"]').first.click()
   assert p.evaluate('d.active.i>=d.active.plan.length')
   if changed:assert p.evaluate('strideBonusEligible(d.active)'), 'BONUS availability'
   old=p.evaluate('JSON.stringify(d.history)')
   p.locator('button[onclick="finish()"]').click()
   p.evaluate("""()=>{
    const el=document.querySelector('[name="fatigue"],#feedbackfatigue,#feedbackFatigue');
    if(el&&[...el.options||[]].some(o=>o.value==='low'))el.value='low';
   }""")
   p.get_by_role('button',name='Enregistrer mon bilan').click()
   p.wait_for_function('!d.active')
   baseline+=1
   assert p.evaluate("h=>JSON.stringify(d.history.slice(0,-1))===h",old)
   assert p.evaluate("i=>d.program.completed===i&&d.history.length===i",baseline)
   if changed:break
 assert marker is not None,'No earned CH14 dose encountered by real closures'
 print(json.dumps({'dose':marker,'closures':baseline,'SW':['candidate','stock','candidate'],'corePreserved':True}),flush=True)
 b.close()
srv.shutdown()

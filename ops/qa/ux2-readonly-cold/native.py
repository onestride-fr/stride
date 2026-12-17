"""Native Chromium PWA. Both releases isolated on one loopback origin, with no real accounts."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from datetime import datetime,timezone
import hashlib,threading,os,sys,socket,json,re,time
stock,candidate=map(lambda x:Path(x).resolve(),sys.argv[1:3])
version=stock; network_off=False; hits=[]; rejected=0
def actual_cache(root):return re.search(r"const C='([^']+)'",(root/'sw.js').read_text())[1]
OLD=actual_cache(stock);NEW=actual_cache(candidate)
ASSET='stride-salle-daily-context.js?v=ch14-pwa-1'
class Handler(SimpleHTTPRequestHandler):
 def __init__(self,*a,**kw):super().__init__(*a,directory=str(version),**kw)
 def log_message(self,*a):pass
 def end_headers(self):
  self.send_header('Cache-Control','no-store');super().end_headers()
 def do_GET(self):
  global rejected
  if network_off:
   rejected+=1;self.close_connection=True
   try:self.connection.shutdown(socket.SHUT_RDWR)
   except OSError:pass
   return
  hits.append([version.name,self.path]);super().do_GET()
srv=ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=srv.serve_forever,daemon=True).start()
origin=f'http://127.0.0.1:{srv.server_port}/'
t0=datetime(2026,1,5,18,tzinfo=timezone.utc)
def SHA(path):return hashlib.sha256(path.read_bytes()).hexdigest()
def visit(page,expected):
 page.goto(origin,wait_until='commit',timeout=35000)
 page.wait_for_function("typeof strideUpcomingSession==='function' && !!document.querySelector('nav')",timeout=35000)
 assert page.evaluate("typeof window.strideProgramRoadmap==='function'")==expected

def worker(page,expected,previous=None):
 page.evaluate("()=>{window.qaPriorController=navigator.serviceWorker.controller}")
 page.evaluate("""async()=>{const r=await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'});await r.update()}""")
 page.wait_for_function("""async({expected,previous})=>{const k=await caches.keys();return !!navigator.serviceWorker.controller&&k.includes(expected)&&(!previous||!k.includes(previous)&&navigator.serviceWorker.controller!==window.qaPriorController);}""",arg={'expected':expected,'previous':previous})
 assert page.evaluate("document.querySelector('meta[name=application-version]').content")== '1.0.212'
def check_cache(page,name,root,asset=False):
 async_hash="""async ({name,file})=>{const cache=await caches.open(name),r=await cache.match(file);if(!r)return null;const a=await crypto.subtle.digest('SHA-256',await r.arrayBuffer());return Array.from(new Uint8Array(a),x=>x.toString(16).padStart(2,'0')).join('');}"""
 assert page.evaluate(async_hash,{'name':name,'file':'./index.html'})==SHA(root/'index.html')
 if asset:assert page.evaluate(async_hash,{'name':name,'file':'./'+ASSET})==SHA(root/ASSET.split('?')[0])
def switch_app(page,root,expected,previous):
 global version
 version=root
 worker(page,expected,previous);visit(page,expected==NEW);check_cache(page,expected,root)
def go_offline(ctx,page,expected):
 global network_off
 # Real test origin rejects all HTTP while Chromium network emulation is also offline.
 network_off=True;c0=len(hits);ctx.set_offline(True);previous=page
 if os.environ.get('STRIDE_RELOAD')=='1':
  page.evaluate("window.qaPreviousDocument=true")
  page.reload(wait_until='domcontentloaded',timeout=35000)
  page.wait_for_function("!window.qaPreviousDocument && !navigator.onLine && !!navigator.serviceWorker.controller")
  assert page.evaluate("typeof window.strideProgramRoadmap==='function'")== (expected==NEW)
  assert page.evaluate("""async()=>{try{await fetch('./qa-unavailable',{method:'POST'});return false}catch{return true}}""")
  assert len(hits)==c0,(hits[c0:],expected)
  return page
 # Leave the previous page passive until the new, blank tab receives its document.
 # This avoids tearing down the last controlled client during Chromium's next navigation.
 page=ctx.new_page();page.set_default_timeout(15000);page.bring_to_front()
 visit(page,expected==NEW)
 assert page.evaluate("!navigator.onLine && !!navigator.serviceWorker.controller")
 assert page.evaluate("""async()=>{try{await fetch('./qa-unavailable',{method:'POST'});return false}catch{return true}}""")
 assert len(hits)==c0,(hits[c0:],expected)
 assert raw(previous)==raw(page)
 previous.close()
 return page
def reconnect(ctx,page):
 global network_off
 network_off=False;ctx.set_offline(False)
 page.wait_for_function('navigator.onLine')

def fixture(pg,mode):
 pg.clock.set_fixed_time(datetime(2026,1,28,18,tzinfo=timezone.utc))
 pg.evaluate(r"""mode=>{
 const gym='Salle fictive A',now=Date.now(),p={id:'manual-proof-fictif',name:'Cycle fictif 8×3',focus:'glutes',secondary:['upper'],
  weeks:8,frequency:3,total:24,completed:7,started:now-21*86400000,changes:[],sessions:[],gym};
 d={name:'Fictif A',birthDate:'1984-07-01',gym,program:p,programHistory:[],health:[],photos:[],settings:{},focus:'glutes',secondary:['upper'],
  history:[],readiness:[],active:null,lastDuration:60,preferredFrequency:3,strideGymConfirmed:true,strideGoalsConfirmed:true,level:'regular',
  strideResistanceExperience:'familiar',coachScreen:'none'};
 const work=(k,n,end,full)=>({id:'record-'+n,programId:p.id,sessionNumber:n,start:end-240000,end,gym,originalGym:gym,
   originalPlan:[k],plan:[k],originalPrescription:{[k]:{sets:2,reps:'8–12',rest:90,minutes:6}},
   prescription:{[k]:{sets:2,reps:'8–12',rest:90,minutes:6}},i:1,mins:60,targetMinutes:60,s:0,
   closureKind:full?'finished':'interrupted',partial:!full,progressionAdvanced:true,
   logs:Array.from({length:full?2:1},(_,i)=>({k,kg:12+i,reps:10,setNumber:i+1,date:end-500,gym,status:'complete',feel:'normal'})),
   feedback:{difficulty:'normal',fatigue:'medium'},skips:[],skipEvents:[]});
 const old=Array.from({length:9},(_,i)=>({...work('press',i+1,now-(20-i)*86400000,true),programId:'archive-older',programName:'Programme ancien fictif'}));
 d.history=[...old,work('hip',6,now-3*86400000,false),work('hip',7,now-2*86400000,true)];
 gyms={[gym]:{present:['bike','hip','row','press','lat','leg','ham','shoulder','eq_mat','eq_latbar'],absent:[]}};
 profiles={current:'fixture',items:{fixture:{name:d.name,data:d},neighbor:{name:'Voisin fictif',data:{marker:'intact',history:[]}}}};
 document.querySelector('nav').style.visibility='';show('home');save();
 }""",mode)
def active_fixture(pg):
 pg.evaluate(r"""()=>{
  const k='hip', now=Date.now(), gym=d.gym;
  d.active={start:now-180000,programId:d.program.id,sessionNumber:8,sessionName:'Actif fictif',
    gym,originalGym:gym,mins:60,targetMinutes:60,i:0,s:1,plan:[k],
    originalPlan:[k],prescription:{[k]:{sets:3,reps:'8–12',rest:90,minutes:6}},
    originalPrescription:{[k]:{sets:3,reps:'8–12',rest:90,minutes:6}},
    logs:[{k,kg:12,reps:10,setNumber:1,date:now-2000,gym,status:'complete',feel:'normal'}],
    skips:[],skipEvents:[],rest:0};
  save();
 }""")
def active_read(pg):
 snapshot=raw(pg);before=state(pg)
 pg.locator('nav [data-route="journey"]').click()
 ex=pg.locator('.stride-exercise-row.current').first
 ex.click()
 info=pg.locator('#strideExerciseInfo[open]');info.wait_for()
 pg.go_back(wait_until='commit');info.wait_for(state='detached')
 assert 'Actif fictif' in pg.locator('.journey-summary').first.inner_text()
 assert raw(pg)==snapshot and state(pg)==before
 pg.get_by_role('button',name='Reprendre l’exercice →',exact=True).click()
 pg.locator('.routeworkhead').wait_for()
 assert pg.evaluate('d.active.sessionNumber===8 && d.active.logs.length===1')
 assert raw(pg)==snapshot and state(pg)==before
 print('Candidate native active session: read exercise, back, resume directly; original series intact')


def raw(pg):return pg.evaluate('localStorage.getItem(profileKey)')
def start_active(a):
 a.evaluate(r"""()=>{
  const k='hip', now=Date.now(), gym=d.gym;
  d.active={start:now-180000,programId:d.program.id,sessionNumber:8,sessionName:'Actif fictif',
   gym,originalGym:gym,mins:60,targetMinutes:60,i:0,s:1,plan:[k],
   originalPlan:[k],prescription:{[k]:{sets:3,reps:'8–12',rest:90,minutes:6}},
   originalPrescription:{[k]:{sets:3,reps:'8–12',rest:90,minutes:6}},
   logs:[{k,kg:12,reps:10,setNumber:1,date:now-2000,gym,status:'complete',feel:'normal'}],
   skips:[],skipEvents:[],rest:0};
  save();
 }""")
def open_and_back(tab,trigger):
 trigger.click()
 panel=tab.locator('#strideProgramRoadmap[open]');panel.wait_for()
 assert 'Cycle fictif 8×3' in panel.inner_text()
 assert 'Objectif principal' in panel.inner_text()
 assert '60 min' in panel.inner_text()
 assert not tab.locator('#programdialog[open]').count()
 panel.get_by_role('button',name='Retour',exact=True).last.click()
 panel.wait_for(state='hidden')
 assert trigger.evaluate('el=>el===document.activeElement')
def consult_without_write(tab,live):
 snap=raw(tab)
 tab.evaluate(r"""()=>{
  const keys=[profileKey,key,gymKey], state=()=>JSON.stringify([d.program,d.active,d.history,profiles.items.neighbor]);
  window.qaUx2={writes:[],start:state(),state};
  for (const n of ['setItem','removeItem','clear']){
   const f=Storage.prototype[n];
   Storage.prototype[n]=function(...args){
    if(this===localStorage)window.qaUx2.writes.push([n,!args.length||keys.includes(args[0])?'canonical':'other']);
    return f.apply(this,args);
   };
  }
 }""")
 home=tab.locator('button.routeprogram[data-stride-program-roadmap]')
 assert home.count()==1
 open_and_back(tab,home)
 tab.locator('nav [data-route="journey"]').click()
 trigger=tab.locator('#app').get_by_role('button',name='Mon programme',exact=True)
 open_and_back(tab,trigger)
 if live:
  assert not tab.locator('details[data-stride-program-timeline]').count()
  tab.locator('#app .stride-exercise-row.current').click()
  info=tab.locator('#strideExerciseInfo[open]');info.wait_for()
  info.get_by_role('button',name='Retour à la liste').click()
  info.wait_for(state='hidden')
  tab.get_by_role('button',name='Reprendre l’exercice →',exact=True).click()
  tab.locator('.routeworkhead').wait_for()
  assert tab.evaluate('d.active.sessionNumber===8 && d.active.logs.length===1 && d.active.logs[0].kg===12')
 else:
  det=tab.locator('details[data-stride-program-timeline]')
  assert det.count()==1 and det.get_attribute('open') is None
  det.locator('summary').click();assert det.get_attribute('open') is not None
  assert tab.locator('.journey-week').count()==8
  det.locator('summary').click();assert det.get_attribute('open') is None
  assert not tab.evaluate('!!d.active')
 assert raw(tab)==snap
 assert tab.evaluate('qaUx2.start===qaUx2.state() && qaUx2.writes.length===0'),tab.evaluate('qaUx2.writes')
 print('UX2 native with zero localStorage writes and equal app/profile snapshots: '+('active resume' if live else 'consultation only'),flush=True)
def cold(ctx,prior,live):
 global network_off
 check_cache(prior,NEW,candidate)
 assert prior.evaluate("navigator.serviceWorker.controller?.state==='activated'")
 snapshot=raw(prior);initial=len(hits);rejected_before=rejected
 page=ctx.new_page();page.bring_to_front()
 cdp=ctx.new_cdp_session(page);cdp.send('Network.enable')
 events=[]
 def response(e):
  v=e['response']
  if e.get('type')=='Document' and v.get('url','').startswith(origin):events.append([v['status'],v.get('fromServiceWorker')])
 cdp.on('Network.responseReceived',response)
 cdp.send('Page.enable');frames=[];requests=[]
 cdp.on('Page.frameNavigated',lambda e:frames.append(e['frame']['url'].replace(origin,'/')))
 cdp.on('Network.requestWillBeSent',lambda e:requests.append((e.get('type'),e['request']['url'].replace(origin,'/'))) if e.get('type')=='Document' else None)
 network_off=True
 cdp.send('Network.emulateNetworkConditions',{'offline':True,'latency':0,'downloadThroughput':0,'uploadThroughput':0,'connectionType':'none'})
 assert page.evaluate("!navigator.onLine")
 try:
  nav=cdp.send('Page.navigate',{'url':origin})
  assert not nav.get('errorText'),nav
  page.wait_for_function("""()=>typeof strideProgramRoadmap==='function' && !navigator.onLine && navigator.serviceWorker.controller?.state==='activated'""",timeout=15000)
 except Exception:
  print('CDP heading trace: root',page.url,'documents',requests,events,'frames',frames,'refused',rejected-rejected_before,'accepted',len(hits)-initial,flush=True)
  raise
 assert page.evaluate("!navigator.onLine && navigator.serviceWorker.controller?.state==='activated'")
 assert events==[[200,True]],events
 check_cache(page,NEW,candidate)
 assert page.evaluate("""async()=>{try{await fetch('./qa-ux2-no-cache',{method:'POST'});return false}catch{return true}}""")
 assert raw(page)==snapshot==raw(prior)
 consult_without_write(page,live)
 assert len(hits)==initial and raw(prior)==snapshot==raw(page)
 print('CDP cold root exact shell',SHA(candidate/'index.html'),'cache',NEW,'service-worker Document from cache',events,'refused',rejected-rejected_before,'accepted',len(hits)-initial,flush=True)
 page.close();network_off=False
try:
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=os.environ['STRIDE_CHROMIUM'],headless=False,args=['--no-sandbox','--no-proxy-server','--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
  ctx=browser.new_context(timezone_id='Europe/Paris',viewport={'width':390,'height':844},has_touch=True,is_mobile=True,device_scale_factor=3)
  stock_tab=ctx.new_page();visit(stock_tab,False);stock_tab.set_default_timeout(10000);worker(stock_tab,OLD);check_cache(stock_tab,OLD,stock)
  fixture(stock_tab,'qa')
  live=os.environ['QA_FIXTURE']=='active'
  if live:start_active(stock_tab)
  before=raw(stock_tab)
  switch_app(stock_tab,candidate,NEW,OLD);assert raw(stock_tab)==before
  cold(ctx,stock_tab,live)
  browser.close()
finally:srv.shutdown()

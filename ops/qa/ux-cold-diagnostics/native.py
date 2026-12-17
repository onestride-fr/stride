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
 assert page.evaluate("typeof window.strideConsultationBack==='function'")==expected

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
  assert page.evaluate("typeof window.strideConsultationBack==='function'")== (expected==NEW)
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

def cold(ctx,prior,root,cache,mode,route):
 global network_off
 check_cache(prior,cache,root)
 assert prior.evaluate("navigator.serviceWorker.controller?.state==='activated'")
 snapshot=raw(prior);previous_hits=len(hits)
 # Preallocate a blank, touched emulation tab under Chromium while loopback is still up.
 target=ctx.new_page();target.bring_to_front();cdp=ctx.new_cdp_session(target)
 cdp.send('Page.enable');cdp.send('Network.enable')
 events=[];paths={}
 def request(e):
  req=e.get('request',{});u=req.get('url','')
  if not u.startswith(origin):return
  path=u[len(origin):] or '/';paths[e.get('requestId')]=path
  events.append(('request',e.get('type'),path))
 def response(e):
  req=e.get('response',{});u=req.get('url','')
  if u.startswith(origin):events.append(('response',e.get('type'),u[len(origin):] or '/',req.get('status'),req.get('fromServiceWorker')))
 def failed(e):
  key=e.get('requestId')
  if key in paths:events.append(('failed',e.get('type'),paths[key],e.get('errorText'),e.get('blockedReason')))
 cdp.on('Network.requestWillBeSent',request);cdp.on('Network.responseReceived',response)
 cdp.on('Network.loadingFailed',failed)
 cdp.on('Page.frameNavigated',lambda e:events.append(('frame',e['frame']['url'].replace(origin,'/'))))
 worker=prior.evaluate('navigator.serviceWorker.controller.scriptURL')
 network_off=True
 if mode=='context':ctx.set_offline(True)
 else:
  cdp.send('Network.emulateNetworkConditions',{'offline':True,'latency':0,'downloadThroughput':0,'uploadThroughput':0,'connectionType':'none'})
 assert target.evaluate("!navigator.onLine"),mode
 started=time.monotonic()
 result='not-attempted'
 before_rejected=rejected
 try:
  target.goto(origin+route,wait_until='commit',timeout=10000)
  target.wait_for_function("""()=>typeof strideUpcomingSession==='function' && navigator.serviceWorker.controller?.state==='activated' && !navigator.onLine""",timeout=10000)
  assert target.evaluate("typeof window.strideConsultationBack==='function'")== (cache==NEW)
  check_cache(target,cache,root)
  assert target.evaluate("""async()=>{try{await fetch('./qa-offline-witness',{method:'POST'});return false}catch{return true}}""")
  target.locator('nav [data-route="history"]').click()
  assert target.locator('.journalgroup .compactjournal').count()==11
  assert raw(target)==snapshot==raw(prior) and len(hits)==previous_hits
  assert any(e[0]=='response' and e[1]=='Document' and e[4] for e in events),events[:12]
  result='pass'
 except Exception as exc:
  result='not-qualified:'+str(exc).splitlines()[0]
 finally:
  print(json.dumps({'case':os.environ['QA_ARM'],'mode':mode,'path':route or '/', 'result':result,'time':round(time.monotonic()-started,1),
   'earlyWorker':worker.replace(origin,'/'),'earlyCache':cache,'expectedIndexSHA':SHA(root/'index.html'),
   'finalDocument':target.url.replace(origin,'/'),'acceptedHttp':len(hits)-previous_hits,'refusedHttp':rejected-before_rejected,
   'events':[e for e in events if e[0]=='frame' or len(e)>2 and (e[1]=='Document' or 'witness' in e[2])]},ensure_ascii=False),flush=True)
  target.close()
  network_off=False;ctx.set_offline(False)
 return result

def journal_open(pg):
 pg.locator('nav [data-route="home"]').click()
 roadmap=pg.locator('button.routeprogram[data-stride-program-roadmap]')
 if roadmap.count():
  roadmap.click();pg.locator('#strideProgramRoadmap[open]').get_by_role('button',name='Détails du programme et calendrier',exact=True).click()
 else:pg.locator('button[onclick="programDialog()"]').first.click()
 dlg=pg.locator('#programdialog[open]')
 dlg.get_by_role('button',name='Ajuster ou réévaluer mon programme').click()
 dlg.get_by_role('button',name='Réglages manuels').click()
 return dlg

def stale(pg,ctx):
 # Same origin, two actual doc instances; active writer permitted only on an isolated fictitious profile.
 older=pg; old=journal_open(older)
 assert [old.locator('#pweeks').input_value(),old.locator('#pfreq').input_value()]==['5','3']
 new=ctx.new_page();visit(new,False);new.bring_to_front()
 switch_app(new,candidate,NEW,OLD)
 assert older.evaluate("typeof window.strideConsultationBack!=='function'")
 assert new.evaluate("typeof window.strideConsultationBack==='function'")
 nxt=journal_open(new)
 assert [nxt.locator('#pweeks').input_value(),nxt.locator('#pfreq').input_value()]==['8','3']
 nxt.locator('#pweeks').select_option('6');nxt.locator('#pfreq').select_option('2')
 nxt.get_by_role('button',name='Valider',exact=True).click()
 confirmation=new.locator('#strideReviewProgramRhythm[open]');confirmation.wait_for()
 confirmation.locator('button.primary').click()
 new.wait_for_function('d.program.weeks===6&&d.program.frequency===2')
 after=json.loads(raw(new))
 older.bring_to_front()
 old.get_by_role('button',name='Valider',exact=True).click()
 older.wait_for_function('d.program.weeks===5&&d.program.frequency===3')
 final=json.loads(raw(new))
 assert len(final['items']['fixture']['data']['history'])==len(after['items']['fixture']['data']['history'])==11
 assert final['items']['neighbor']==after['items']['neighbor']
 assert final['items']['fixture']['data']['program']['weeks']==5 and final['items']['fixture']['data']['program']['frequency']==3
 assert after['items']['fixture']['data']['program']['weeks']==6 and after['items']['fixture']['data']['program']['frequency']==2
 print('WITNESS: latest native confirmation saved 6×2/7 of 12; already open stock writer overwrote to 5×3/7 of 15. Old doc never reloaded. No change to 11 prior entries or neighbor in THIS fixture.')

def raw(pg):return pg.evaluate('localStorage.getItem(profileKey)')

try:
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=os.environ['STRIDE_CHROMIUM'],args=['--no-sandbox','--no-proxy-server','--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
  ctx=browser.new_context(timezone_id='Europe/Paris',viewport={'width':390,'height':844},has_touch=True,is_mobile=True,device_scale_factor=3)
  pg=ctx.new_page();pg.set_default_timeout(10000);visit(pg,False);fixture(pg,'qa')
  worker(pg,OLD);check_cache(pg,OLD,stock)
  arm=os.environ['QA_ARM']
  if arm=='older-writer':
   stale(pg,ctx)
  else:
   if arm=='composed':
    switch_app(pg,candidate,NEW,OLD);root,cache=candidate,NEW
   else:root,cache=stock,OLD
   result=cold(ctx,pg,root,cache,'context','')
   # Vary the network emulation plane to discriminate transport from cached app execution.
   target_result=cold(ctx,pg,root,cache,'target','')
   if result!='pass' or target_result!='pass':
    alternate=cold(ctx,pg,root,cache,'target','index.html')
    print('Fallback explicit file address only; does not qualify root URL:',alternate)
   if result!='pass' or target_result!='pass':raise RuntimeError('Primary root remains nonqualified in at least one mode')
  browser.close()
finally:srv.shutdown()

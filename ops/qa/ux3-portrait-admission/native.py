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
 assert page.evaluate("window.strideExerciseInfo?.toString().includes('stride-exercise-consultation')")==expected

def worker(page,expected,previous=None):
 page.evaluate("()=>{window.qaPriorController=navigator.serviceWorker.controller}")
 page.evaluate("""async()=>{const r=await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'});await r.update()}""")
 page.wait_for_function("""async({expected,previous})=>{const k=await caches.keys();return !!navigator.serviceWorker.controller&&k.includes(expected)&&(!previous||!k.includes(previous)&&navigator.serviceWorker.controller!==window.qaPriorController);}""",arg={'expected':expected,'previous':previous})
 assert page.evaluate("document.querySelector('meta[name=application-version]').content")== '1.0.213'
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
  assert page.evaluate("window.strideExerciseInfo?.toString().includes('stride-exercise-consultation')")== (expected==NEW)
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
def setup(pg):
 pg.evaluate(r"""()=>{
 const k='hip', gym=d.gym,now=Date.now(),plan=[k,'bike','ergellip'];
 d.active={start:now-180000,programId:d.program.id,sessionNumber:8,sessionName:'Actif fictif',
  gym,originalGym:gym,mins:60,targetMinutes:60,i:0,s:1,plan,originalPlan:plan,
  prescription:{[k]:{sets:3,reps:'8–12',rest:90,minutes:6},bike:{minutes:6},ergellip:{minutes:6}},
  originalPrescription:{[k]:{sets:3,reps:'8–12',rest:90,minutes:6},bike:{minutes:6},ergellip:{minutes:6}},
  logs:[{k,kg:12,reps:10,setNumber:1,date:now-2000,gym,status:'complete',feel:'normal'}],
  skips:[],skipEvents:[],rest:0};
 save();
 }""")
def route(pg):pg.locator('nav [data-route="journey"]').click()
def entry(pg,key):return pg.locator(f"#app .stride-exercise-row[onclick*=\"('{key}'\"]").first
def panel(pg):return pg.locator('#strideExerciseInfo[open]')
def engage(pg,key):
 row=entry(pg,key);row.scroll_into_view_if_needed()
 pos=pg.evaluate("document.scrollingElement.scrollTop");row.tap()
 dlg=panel(pg);dlg.wait_for()
 return row,dlg,pos
def close(pg,dlg):dlg.get_by_role('button',name='Retour à la liste').click();dlg.wait_for(state='hidden')

def cold_portrait(ctx,prior,expected_new):
 global network_off
 current,cache=(candidate,NEW) if expected_new else (stock,OLD)
 check_cache(prior,cache,current)
 state=prior.evaluate("""async()=>{const r=await navigator.serviceWorker.getRegistration();return [navigator.serviceWorker.controller?.state,r?.active?.state,r?.installing?.state,r?.waiting?.state]}""")
 print('CONTROLLER_PRE_OFFLINE',state,flush=True)
 prior.wait_for_function("""async expected=>{
  const r=await navigator.serviceWorker.getRegistration(),c=navigator.serviceWorker.controller,k=await caches.keys();
  return c?.state==='activated'&&r?.active?.state==='activated'&&c===r.active&&k.includes(expected);
 }""",arg=cache,timeout=12000)
 check_cache(prior,cache,current)
 previous=raw(prior);start_hits=len(hits);refused_before=rejected
 page=ctx.new_page();page.bring_to_front();page.set_default_timeout(10000)
 cdp=ctx.new_cdp_session(page);cdp.send('Network.enable');cdp.send('Page.enable');events=[]
 requests=set()
 def requested(e):
  if e.get('type')=='Document' and e['request']['url'].startswith(origin):
   requests.add(e['requestId']);events.append(('DocumentStart',e['request']['url'].replace(origin,'/')))
 def response(e):
  x=e['response']
  if e.get('type')=='Document' and x['url'].startswith(origin):events.append(('DocumentResponse',x['status'],x.get('fromServiceWorker')))
 def failed(e):
  if e.get('requestId') in requests:events.append(('DocumentFailure',e.get('errorText')))
 cdp.on('Network.requestWillBeSent',requested);cdp.on('Network.responseReceived',response);cdp.on('Network.loadingFailed',failed)
 cdp.on('Page.frameNavigated',lambda e:events.append(('Frame',e['frame']['url'].replace(origin,'/'))))
 network_off=True
 cdp.send('Network.emulateNetworkConditions',{'offline':True,'latency':0,'downloadThroughput':0,'uploadThroughput':0,'connectionType':'none'})
 assert page.evaluate("!navigator.onLine"),'blank document offline'
 # Direct CDP navigation on the already allocated target. Queue the same real root load
 # asynchronously so the diagnostics have a hard bound even if no Document commits.
 cdp.send('Runtime.evaluate',{'expression':"void setTimeout(() => window.location.replace("+json.dumps(origin)+"), 0)"})
 try:
  page.wait_for_function("""()=>typeof strideUpcomingSession==='function' && !navigator.onLine && navigator.serviceWorker.controller?.state==='activated'""",timeout=14000)
 except Exception:
  print('COLD_TIMEOUT',json.dumps({'expected_new':expected_new,'url':page.url.replace(origin,'/'),'trace':events,
     'cache':cache,'index':SHA(current/'index.html'),'admitted':len(hits)-start_hits,'refused':rejected-refused_before}),flush=True)
  raise
 assert page.evaluate("window.strideExerciseInfo?.toString().includes('stride-exercise-consultation')")==expected_new
 assert ('DocumentResponse',200,True) in [tuple(e) for e in events],events
 assert page.evaluate("""async()=>{try{await fetch('./qa-witness',{method:'POST'});return false}catch{return true}}""")
 check_cache(page,cache,current)
 assert raw(page)==previous
 route(page)
 if expected_new:check_consult(page,True)
 else:
  _,dlg,_=engage(page,'hip')
  dlg.locator('[data-pose-state="ready"]').first.wait_for()
  assert dlg.locator('.stride-bike-pilot-side:visible').count()==0
  close(page,dlg)
  assert page.evaluate('d.active.sessionNumber===8 && d.active.logs[0].kg===12')
 assert raw(page)==previous==raw(prior) and len(hits)==start_hits
 print('COLD_PASS',json.dumps({'expected_new':expected_new,'url':page.url.replace(origin,'/'),'trace':events,
    'cache':cache,'index':SHA(current/'index.html'),'admitted':len(hits)-start_hits,'refused':rejected-refused_before}),flush=True)
def bounds(d):
 return d.evaluate("""el=>{
 const [f,t,b]=['.stride-bike-pilot-front','.stride-mannequin-track','.stride-bike-pilot-back'].map(x=>el.querySelector(x)?.getBoundingClientRect().toJSON());
 return {f,t,b,scroll:el.scrollHeight-el.clientHeight,width:el.scrollWidth-el.clientWidth};}""")
def check_consult(pg,full):
 before=raw(pg)
 pg.evaluate("""()=>{const keys=[profileKey,key,gymKey];window.qaWrites=[];for(const n of ['setItem','removeItem','clear']){const w=Storage.prototype[n];Storage.prototype[n]=function(...args){if(this===localStorage)qaWrites.push([n,keys.includes(args[0])]);return w.apply(this,args)}}}""")
 for k in ['hip','bike','ergellip']:
  row,d,pos=engage(pg,k)
  track=d.locator('.stride-mannequin-track').first
  assert track.locator('.stride-mannequin-slide').count()>(1 if k=='hip' else 0),k
  if k!='hip':assert track.locator('.stride-mannequin-slide').count()==1
  track.locator('[data-pose-state="ready"]').first.wait_for()
  if full:
   dims=bounds(d); print('candidate geometry',k,dims,flush=True);assert dims['f']['width']>=38 and dims['b']['width']>=38,dims
   assert dims['f']['right']<=dims['t']['left']+1 and dims['b']['left']>=dims['t']['right']-1,dims
   assert dims['width']<=1 and dims['scroll']<=1,dims
   assert d.locator('.stride-consult-guide section:visible').count()>=1
   for button in d.locator('[data-consult-choice]:visible').all():
    button.tap()
    assert button.get_attribute('aria-pressed')=='true'
    assert d.locator('[data-consult-step]:visible').count()==1 and d.locator('[data-consult-step]:visible p').inner_text().strip()
   move=d.get_by_role('button',name='Mouvement',exact=True)
   if move.is_visible():move.tap()
   assert not d.get_by_role('button',name='Valider la série').count()
   if k=='hip':
    pg.wait_for_function("""()=>document.querySelector('#strideExerciseInfo .stride-mannequin-track').scrollLeft>2""",timeout=5000)
    d.locator('.stride-bike-pilot-front').click();zones=pg.locator('#strideBikePilotZones[open]');zones.wait_for()
    assert zones.locator('.stride-bike-pilot-pair svg').count()==2
    zones.get_by_role('button',name='Fermer',exact=True).click();zones.wait_for(state='hidden')
   i=track.evaluate('el=>Math.round(el.scrollLeft/el.clientWidth)')
   current=track.locator('.stride-avatar-frame-button').nth(i)
   current.scroll_into_view_if_needed();current.tap()
   gallery=pg.locator('#strideLargeViewer[open]');gallery.wait_for()
   stage=gallery.locator('.slv-stage')
   stage.locator('[data-pose-state="ready"]').wait_for()
   if k=='hip':
    state=stage.evaluate("el=>el.querySelector('.stride-atlas-pose').style.getPropertyValue('--stride-pose-left')")
    pg.wait_for_function("""then=>document.querySelector('#strideLargeViewer .stride-atlas-pose').style.getPropertyValue('--stride-pose-left')!==then""",arg=state,timeout=5500)
   else:
    assert gallery.locator('button[aria-label="Image suivante"]').is_disabled() or not gallery.locator('button[aria-label="Image suivante"]').is_visible()
   gallery.get_by_role('button',name='Fermer',exact=True).click();gallery.wait_for(state='hidden')
  close(pg,d)
  if full:
   assert row.evaluate('el=>el===document.activeElement')
   assert abs(pg.evaluate('document.scrollingElement.scrollTop')-pos)<=1
 assert raw(pg)==before and pg.evaluate('qaWrites.length===0'),pg.evaluate('qaWrites')
 if full:
  assert pg.evaluate('d.active.sessionNumber===8&&d.active.logs.length===1&&d.active.logs[0].kg===12')
  pg.get_by_role('button',name='Reprendre l’exercice →',exact=True).click();pg.locator('.routeworkhead').wait_for()
  assert raw(pg)==before and pg.evaluate('qaWrites.length===0')
 print('Native consultation: hip / bike / ergellip; no profile storage writes; fixture active intact; full proof',full,flush=True)
try:
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=os.environ['STRIDE_CHROMIUM'],headless=False,args=['--no-sandbox','--no-proxy-server','--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])

  ctx=browser.new_context(timezone_id='Europe/Paris',viewport={'width':320,'height':568},has_touch=True,is_mobile=True,device_scale_factor=2)
  pg=ctx.new_page();pg.set_default_timeout(10000);visit(pg,False);worker(pg,OLD);check_cache(pg,OLD,stock);fixture(pg,'qa');setup(pg)
  is_new=os.environ['QA_ARM']=='candidate'
  if is_new:switch_app(pg,candidate,NEW,OLD)
  route(pg)
  if is_new:check_consult(pg,False)
  else:
   _,dlg,_=engage(pg,'hip')
   dlg.locator('[data-pose-state="ready"]').first.wait_for();close(pg,dlg)
  cold_portrait(ctx,pg,is_new)
  browser.close()
finally:srv.shutdown()

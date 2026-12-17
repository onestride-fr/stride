"""Native Chromium PWA. Both releases isolated on one loopback origin, with no real accounts."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from datetime import datetime,timezone
import hashlib,threading,os,sys,socket,json,re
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
 def do_POST(self):
  # The noncached POST probe must really fail when the origin is cut, not receive HTTP 501.
  global rejected
  if network_off:
   rejected+=1;self.close_connection=True
   try:self.connection.shutdown(socket.SHUT_RDWR)
   except OSError:pass
   return
  self.send_error(405)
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
def open_program(pg):
 existing=pg.locator('#programdialog[open]')
 if existing.count():return existing
 pg.locator('nav [data-route="home"]').click()
 roadmap=pg.locator('button.routeprogram[data-stride-program-roadmap]')
 if roadmap.count():
  roadmap.click()
  overview=pg.locator('#strideProgramRoadmap[open]');overview.wait_for()
  overview.get_by_role('button',name='Détails du programme et calendrier',exact=True).click()
 else:pg.locator('button[onclick="programDialog()"]').first.click()
 return pg.locator('#programdialog[open]')
def open_manual(pg):
 dlg=open_program(pg)
 dlg.get_by_role('button',name='Ajuster ou réévaluer mon programme').click()
 dlg.get_by_role('button',name='Réglages manuels').click()
 return dlg
def state(pg):
 return pg.evaluate("JSON.stringify([d.program,d.programHistory,d.history,d.active,profiles.items.neighbor,d.pendingGoalReview])")
def shape(pg):
 return pg.evaluate("()=>[d.program.weeks,d.program.frequency,d.program.completed,d.program.total]")

def raw(pg):return pg.evaluate('localStorage.getItem(profileKey)')

def button(pg,name):return pg.get_by_role('button',name=name,exact=True)
def programme(pg):return pg.locator('#programdialog[open]')
def entry(pg):return pg.locator('.sessiondetail')
def back_app(pg):pg.locator('.sessionback').click()
def native_read(pg,is_new):
 baseline=raw(pg);before=state(pg)
 pg.evaluate("""()=>{const set=Storage.prototype.setItem;window.qaConsultWrites=0;Storage.prototype.setItem=function(k,v){if(k===profileKey)++window.qaConsultWrites;return set.call(this,k,v)}}""")
 pg.locator('nav [data-route="history"]').click()
 group=pg.locator('.journalgroup').first
 assert group.get_attribute('open') is not None
 group.locator('.sessiontile').last.click();entry(pg).wait_for()
 back_app(pg)
 assert group.count()
 pg.locator('nav [data-route="home"]').click()
 open_program(pg).get_by_role('button',name=re.compile('^S3')).click()
 p=programme(pg);assert 'Semaine 3 / 8' in p.inner_text()
 link=p.get_by_role('button',name='Voir le journal').last
 link.click();entry(pg).wait_for();back_app(pg)
 if not is_new:
  assert programme(pg).count()==0 and pg.locator('.journalgroup').count()>0
  print('STOCK: retour du détail mène au Journal générique et perd la semaine 3')
 else:
  assert 'Semaine 3 / 8' in programme(pg).inner_text()
  p=programme(pg)
  link=p.get_by_role('button',name='Voir le journal').last
  link.scroll_into_view_if_needed()
  before_scroll=p.evaluate('el=>el.scrollTop')
  link.click();entry(pg).wait_for();pg.go_back(wait_until='commit');p.wait_for()
  assert 'Semaine 3 / 8' in p.inner_text()
  assert abs(p.evaluate('el=>el.scrollTop')-before_scroll)<=1,(p.evaluate('el=>el.scrollTop'),before_scroll)
  p.get_by_role('button',name='Semaine suivante ›').click()
  row=p.locator('.stride-exercise-row').last
  row.scroll_into_view_if_needed();pos=p.evaluate('el=>el.scrollTop')
  row.click();info=pg.locator('#strideExerciseInfo[open]');info.wait_for()
  pg.keyboard.press('Escape');info.wait_for(state='detached')
  assert 'Semaine 4 / 8' in p.inner_text()
  assert abs(p.evaluate('el=>el.scrollTop')-pos)<=1
  row.click();info.wait_for();pg.go_back(wait_until='commit');info.wait_for(state='detached')
  assert 'Semaine 4 / 8' in p.inner_text()
  pg.keyboard.press('Escape');p.wait_for(state='hidden')
  pg.locator('nav [data-route="journey"]').click()
  timeline=pg.locator('details[data-stride-program-timeline]')
  if timeline.count() and timeline.get_attribute('open') is None:timeline.locator('summary').click()
  row=pg.locator('.journey-step').filter(has_text='Séance 6 ·').first
  row.scroll_into_view_if_needed();pos=pg.evaluate('document.scrollingElement.scrollTop')
  row.click();entry(pg).wait_for();back_app(pg);row.wait_for()
  assert abs(pg.evaluate('document.scrollingElement.scrollTop')-pos)<=1
  pg.locator('nav [data-route="history"]').click()
  archived=pg.locator('.journalgroup').last
  archived.locator('summary').click();assert archived.get_attribute('open') is not None
  the_old=archived.locator('.sessiontile').last
  the_old.scroll_into_view_if_needed();pos=pg.evaluate('document.scrollingElement.scrollTop')
  the_old.click();entry(pg).wait_for();pg.go_back(wait_until='commit')
  the_old.wait_for();assert archived.get_attribute('open') is not None
  assert abs(pg.evaluate('document.scrollingElement.scrollTop')-pos)<=1
  print('CANDIDATE: Programme S3 via app/browser; exercise S4 via Escape/browser; Parcours and native Journal restored')
 assert raw(pg)==baseline and state(pg)==before and pg.evaluate('window.qaConsultWrites')==0
def guarded_manual(pg):
 snapshot=raw(pg);before=state(pg);writes=pg.evaluate('window.qaConsultWrites')
 pg.locator('nav [data-route="home"]').click()
 if os.environ.get('STRIDE_REQUIRE_ROADMAP')=='1':
  marker=pg.locator('button.routeprogram[data-stride-program-roadmap]')
  assert marker.count()==1
  marker.click();overview=pg.locator('#strideProgramRoadmap[open]');overview.wait_for()
  assert overview.locator('h2').count()==1 and 'Objectif principal' in overview.inner_text()
  pg.keyboard.press('Escape');overview.wait_for(state='hidden')
  assert marker.evaluate('el=>el===document.activeElement')
 dlg=open_program(pg)
 dlg.get_by_role('button',name='Ajuster ou réévaluer mon programme').click()
 dlg.get_by_role('button',name='Réglages manuels').click()
 assert dlg.locator('#pweeks').input_value()=='8' and dlg.locator('#pfreq').input_value()=='3'
 dlg.get_by_role('button',name='Valider',exact=True).click()
 assert raw(pg)==snapshot and state(pg)==before
 assert not pg.locator('#strideReviewProgramRhythm[open]').count()
 pg.keyboard.press('Escape')
 pg.locator('nav [data-route="journey"]').click()
 timeline=pg.locator('details[data-stride-program-timeline]')
 if os.environ.get('STRIDE_REQUIRE_ROADMAP')=='1':
  assert timeline.count()==1 and timeline.get_attribute('open') is None
  assert 'Voir toutes les semaines et les séances' in timeline.locator('summary').inner_text()
 if timeline.count() and timeline.get_attribute('open') is None:timeline.locator('summary').click()
 row=pg.locator('.journey-step').filter(has_text='Séance 6 ·').first
 assert 'Partielle' in row.inner_text() and 'étape validée' in row.inner_text()
 assert raw(pg)==snapshot and state(pg)==before and pg.evaluate('window.qaConsultWrites')==writes
 print('Manual and credited partial: true current figures, no save, partial classification remains visible')

def cold_portrait(ctx,pg,cache,root):
 # Preflight on an already-controlled document; then test a newly allocated DOM, no copied state.
 global network_off
 check_cache(pg,cache,root);assert pg.evaluate("""()=>!!navigator.serviceWorker.controller && navigator.serviceWorker.controller.state==='activated'""")
 snapshot=raw(pg);initial=len(hits);prior=pg
 tab=ctx.new_page();tab.bring_to_front()
 network_off=True
 # Differential: the server rejects every request; Chromium transport remains enabled so a real
 # network failure can be seen separately from the CDP/Playwright offline navigation timeout.
 from time import monotonic
 events=[]
 cdp=ctx.new_cdp_session(tab)
 cdp.send('Network.enable')
 cdp.on('Network.loadingFailed',lambda e:events.append({'failed':e.get('errorText'),'type':e.get('type')}))
 cdp.on('Network.responseReceived',lambda e:events.append({'url':str(e.get('response',{}).get('url',''))[:180],'sw':e.get('response',{}).get('fromServiceWorker')}))
 try:
  start=monotonic();visit(tab,cache==NEW)
  print('GPT_DIFFERENTIAL_ORIGIN_REFUSED',cache,'seconds',round(monotonic()-start,2),'events',json.dumps(events[-20:]),flush=True)
 except Exception:
  print('Cold navigation timed out after controller and cached SHA proved on the previous tab:',cache)
  print('New tab',tab.url,'Server GETs',hits[initial:],'rejected GETs',rejected)
  raise
 assert tab.evaluate("!!navigator.serviceWorker.controller")
 assert any(ev.get('sw') is True for ev in events),events
 check_cache(tab,cache,root)
 assert tab.evaluate("""async()=>{try{await fetch('./qa-cold-unavailable',{method:'POST'});return false}catch{return true}}""")
 assert len(hits)==initial and raw(tab)==raw(prior)==snapshot
 tab.locator('nav [data-route="history"]').click()
 assert tab.locator('.journalgroup .compactjournal').count()==11
 assert raw(tab)==snapshot
 print('ORIGIN-REFUSED new tab controls, same cache digest, zero requests admitted, existing Journal opens',cache,'refused GETs',rejected)

try:
 with sync_playwright() as pw:
  browser=pw.chromium.launch(executable_path=os.environ['STRIDE_CHROMIUM'],args=['--no-sandbox','--no-proxy-server','--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
  dims=(390,844) if os.environ['STRIDE_MODE']=='portrait' else (844,390)
  cold=os.environ.get('STRIDE_COLD','')
  ctx=browser.new_context(timezone_id='Europe/Paris',viewport={'width':dims[0],'height':dims[1]},has_touch=bool(cold),is_mobile=bool(cold),device_scale_factor=3 if cold else 1)
  pg=ctx.new_page();pg.set_default_timeout(10000);visit(pg,False);fixture(pg,'qa')
  worker(pg,OLD);check_cache(pg,OLD,stock);native_read(pg,False)
  if cold=='stock':
   cold_portrait(ctx,pg,OLD,stock);browser.close();sys.exit(0)
  if cold=='candidate':
   switch_app(pg,candidate,NEW,OLD);cold_portrait(ctx,pg,NEW,candidate);browser.close();sys.exit(0)
  pending=raw(pg)
  switch_app(pg,candidate,NEW,OLD);pg=go_offline(ctx,pg,NEW)
  assert raw(pg)==pending
  native_read(pg,True)
  if os.environ.get('STRIDE_REQUIRE_MANUAL')=='1':guarded_manual(pg)
  reconnect(ctx,pg);switch_app(pg,stock,OLD,NEW);pg=go_offline(ctx,pg,OLD)
  assert raw(pg)==pending
  pg.locator('nav [data-route="history"]').click()
  assert pg.locator('.journalgroup .compactjournal').count()==11,(pg.locator('.journalgroup .compactjournal').count(),pg.locator('#sessionpage').inner_text())
  assert pg.evaluate('d.history.length')==11 and not pg.evaluate('!!d.active')
  reconnect(ctx,pg);switch_app(pg,candidate,NEW,OLD)
  active_fixture(pg);existing=raw(pg);pg=go_offline(ctx,pg,NEW);active_read(pg)
  reconnect(ctx,pg);switch_app(pg,stock,OLD,NEW);pg=go_offline(ctx,pg,OLD)
  assert raw(pg)==existing and pg.evaluate('d.active.sessionNumber===8 && d.active.logs.length===1 && d.history.length===11')
  print('PWA r265 -> candidate -> r265, offline each arm, original stored profile/Journal exactly preserved')
  browser.close()
finally:srv.shutdown()

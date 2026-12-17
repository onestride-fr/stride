"""Native Chromium PWA. Both releases isolated on one loopback origin, with no real accounts."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from datetime import datetime,timezone
import hashlib,threading,os,sys,socket,json,re
stock,candidate=map(lambda x:Path(x).resolve(),sys.argv[1:3])
BONUS_ONLY=os.environ.get('CH14_TEST')=='bonus'
version=candidate if BONUS_ONLY else stock; network_off=False; hits=[]; rejected=0
def actual_cache(root):return re.search(r"const C='([^']+)'",(root/'sw.js').read_text())[1]
OLD=actual_cache(stock);NEW=actual_cache(candidate)
assert re.fullmatch(r'coach-demo2-v1\.0\.212-r265-catalogue-5-[a-f0-9]{16}',OLD),OLD
assert re.fullmatch(r'coach-demo2-v1\.0\.212-r265-ch14-dose-pwa-qa-[a-f0-9]{16}',NEW),NEW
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
 page.wait_for_function("e=>Boolean(window.strideDoseContext)===e",arg=expected)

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
 network_off=True;c0=len(hits);ctx.set_offline(True);page.close()
 page=ctx.new_page();page.set_default_timeout(15000)
 visit(page,expected==NEW)
 assert page.evaluate("!navigator.onLine && !!navigator.serviceWorker.controller")
 assert page.evaluate("""async()=>{try{await fetch('./qa-unavailable',{method:'POST'});return false}catch{return true}}""")
 assert len(hits)==c0,(hits[c0:],expected)
 return page
def reconnect(ctx,page):
 global network_off
 network_off=False;ctx.set_offline(False)
 page.wait_for_function('navigator.onLine')
from datetime import timedelta
lt=45
A='Salle A fictive';B='Salle B fictive'
rest='button[onclick="strideFinishExerciseRest(d.active)"]'
def date(page,day):page.clock.set_fixed_time(t0+timedelta(days=day))
def advance(page,ms):page.clock.set_fixed_time(datetime.fromtimestamp(ms/1000,timezone.utc))
def identity(page):return page.evaluate('JSON.stringify([d.program.id,d.program.focus,d.program.secondary,d.program.frequency,d.program.weeks])')
def history(page):return page.evaluate('JSON.stringify(d.history)')
def prep(page):
 page.on('dialog',lambda dialog:dialog.accept())
 page.goto(origin,wait_until='domcontentloaded')
 date(page,0)
 page.evaluate("""({A,B,lt})=>{
 const present=['bike','hip','abduct','leg','ham','row','press','incline','shoulder','rear','calf','pec','curl','eq_latbar','lat','eq_handle','eq_highpulley','eq_rope','eq_singlepulley','eq_mat','pal','dead','tri','eq_dumbbells','eq_bench'];
 d={gym:A,birthDate:'1984-07-01',strideGymConfirmed:true,strideGoalsConfirmed:true,focus:'glutes',secondary:['upper'],preferredFrequency:3,stridePreferredWeekdays:[1,3,5],lastDuration:lt,level:'regular',strideResistanceExperience:'new',sports:'Padel',sportFrequency:1,coachScreen:'none',history:[],health:[],photos:[],readiness:[],settings:{}};
 profiles={current:'synthetic',items:{synthetic:{name:'Témoin fictif',data:d}}};gyms={
  [A]:{present:[...present],absent:[]},
  [B]:{present:present.filter(k=>k!=='hip'),absent:['hip']}
 }; show('home');save();programDialog();programSetup();
 }""",{'A':A,'B':B,'lt':lt})
 page.locator('#pfreq').select_option('3')
 page.get_by_role('button',name='Accepter mon programme').click()
 assert page.evaluate("d.program.focus==='glutes' && d.program.secondary.includes('upper') && d.program.frequency===3 && d.program.completed===0")
def planned(page):
 p=datetime.fromisoformat('2026-01-05T18:00:00+00:00')
 before=page.evaluate('JSON.stringify([d.program,d.history,d.active])')
 page.evaluate("show('journey')")
 page.locator('button[onclick="strideUpcomingSession()"]').click()
 dlg=page.locator('#strideUpcomingSession[open]');dlg.wait_for()
 assert before==page.evaluate('JSON.stringify([d.program,d.history,d.active])')
 target=page.evaluate('strideRouteTarget()')
 displayed=dlg.locator('.stride-route-preview-row').all_inner_texts()
 desired=page.evaluate("""n=>{const p=d.program;const raw=strideRouteProgramAt(p,p.completed,n);const ordinary=strideQaOrdinaryChoice(raw,n,p);const v=ordinary?strideRouteOrdered(ordinary,strideRouteProgramKey(p,n),strideRouteFull(ordinary)):raw;return {plan:v.plan,details:v.details,rawPlan:raw.plan,ordinary:!!ordinary};}""",target)
 dlg.evaluate('(x)=>x.close()')
 page.evaluate("show('home')")
 launch_target=page.locator('#duration').input_value()
 assert int(launch_target)==target==lt,(launch_target,target,lt)
 page.get_by_role('button',name='C’est parti',exact=False).first.click()
 page.wait_for_function('!!d.active')
 seen=page.evaluate("""()=>({plan:d.active.plan,details:d.active.prescription,gym:gymName(),coach:d.active.coachRevision,pt:cyclePhase(d.program,d.program.completed),minutes:d.active.plan.map(k=>d.active.prescription[k]?.minutes||0).reduce((a,b)=>a+b,0),unsafe:d.active.plan.filter(k=>!safeAvailable(k)),roles:Object.fromEntries(d.active.plan.map(k=>[k,muscleFor(k)]))})""")
 seen['preview']={'plan':desired['plan'],'rawPlan':desired['rawPlan'],'displayed':displayed,'ordinary':desired['ordinary'],'exact':desired['plan']==seen['plan'] and desired['details']==seen['details']}
 print(json.dumps({'observation':'preview','i':page.evaluate('d.program.completed'),'venue':seen['gym'],'target':target,'actual':seen['plan'],'preview':seen['preview']},ensure_ascii=False),flush=True)
 assert not seen['unsafe'],seen
 return seen
def complete(page,idx,venue):
 recalls={}; resumed=False
 for attempt in range(125):
  st=page.evaluate("""()=>({now:Date.now(),i:d.active.i,s:d.active.s,n:d.active.plan.length,rest:d.active.rest,k:d.active.plan[d.active.i],timed:!!document.querySelector('#strideCardioAction')})""")
  if st['i']>=st['n']:break
  if st['rest']:
   advance(page,max(st['rest'],st['now'])+1000)
   if page.evaluate('!!d.active.rest'):page.locator(rest).click()
   continue
  if st['timed']:
   btn=page.locator('#strideCardioAction');btn.click()
   end=page.evaluate('d.active.cardioTimer.end')
   advance(page,end+1000);page.evaluate("strideUpdateCardioAction()");btn.click();continue
  k=st['k'];kg=page.locator('#kg')
  if not st['s'] and k not in recalls:
   recalls[k]=page.evaluate("""k=>({kg:document.querySelector('#kg').value,station:!!strideStationMemoryVenue(d.active,k),foreign:document.querySelector('[data-stride-foreign-load]')?.textContent||'',dose:d.active.prescription[k],same:d.history.filter(h=>(h.logs||[]).some(z=>z.k===k&&z.gym===gymName()&&z.status==='complete')).length,any:d.history.filter(h=>(h.logs||[]).some(z=>z.k===k&&z.status==='complete')).length})""",k)
   r=recalls[k]
   if r['station'] and not r['same'] and r['any'] and venue==B:
    assert r['kg'] in ('','0') and not (r['dose'].get('cycleTarget') or {}).get('kg'),(idx,k,r)
  kg.fill('33' if venue==A else '19')
  page.locator('#reps').fill('10');page.locator('#strideWorkSetAction').click()
  if idx in (3,12) and not resumed:
   before=page.evaluate("JSON.stringify([d.active.plan,d.active.prescription,d.active.logs])")
   page.reload(wait_until='domcontentloaded')
   assert before==page.evaluate("JSON.stringify([d.active.plan,d.active.prescription,d.active.logs])")
   page.get_by_role('button',name=re.compile(r'^Reprendre\s*→$')).click()
   resumed=True
 assert page.evaluate('d.active.i>=d.active.plan.length')
 assert (idx not in (3,12)) or resumed
 page.locator('button[onclick="finish()"]').click()
 page.get_by_role('button',name='Enregistrer mon bilan').click()
 page.wait_for_function('!d.active')
 assert page.evaluate("d.program.completed===d.history.length && d.history.at(-1).closureKind==='finished'")
 return recalls,resumed
def bonus(page):
 before=page.evaluate("({plan:d.active.plan, history:JSON.stringify(d.history)})")
 trigger=page.locator('button[onclick="strideOpenBonusGroups(this)"]')
 for group in ('arms','core','shoulders','back','chest','legs','glutes'):
  trigger.click()
  page.locator('[data-end-bonus-group="'+group+'"]').click()
  picks=page.locator('[data-end-bonus-choice]')
  if picks.count()>=2:break
  page.locator('[data-end-bonus-close]').first.click()
  page.locator('#strideEndBonusDialog').wait_for(state='detached')
 assert 2<=picks.count()<=5, group
 picks.nth(0).check();picks.nth(1).check()
 assert page.locator('[data-end-bonus-choice]:checked').count()==2
 page.locator('[data-end-bonus-keep]').click()
 page.locator('#strideEndBonusDialog').wait_for(state='detached')
 assert page.evaluate("d.active.plan")==before['plan']
 page.get_by_role('button',name='Continuer la séance',exact=True).click()
 plan=page.evaluate("d.active.plan")
 assert plan[:len(before['plan'])]==before['plan']
 assert len(set(plan))==len(plan)==len(before['plan'])+2
 assert page.evaluate("JSON.stringify(d.history)")==before['history']
 return plan[-2:]
def disk(page):
 return page.evaluate("JSON.stringify(JSON.parse(localStorage.getItem(profileKey)).items)")
def mirror(ctx,expected,snapshot):
 # Open the same origin as a second native tab, never write from it.
 sibling=ctx.new_page()
 visit(sibling,expected==NEW)
 assert disk(sibling)==snapshot
 assert sibling.evaluate("localStorage.getItem(profileKey).includes('Voisin fictif')")
 return sibling
try:
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=os.environ['STRIDE_CHROMIUM'],args=['--no-sandbox','--no-proxy-server','--disable-dev-shm-usage','--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1, EXCLUDE localhost'])
  ctx=browser.new_context(viewport={'width':390,'height':844},timezone_id='Europe/Paris')
  # Host-resolver blocks all external hosts. Avoid Playwright intercepting
  # loopback navigation while native service worker fallback is being measured.
  page=ctx.new_page();page.set_default_timeout(12000);prep(page);worker(page,NEW if BONUS_ONLY else OLD);check_cache(page,NEW if BONUS_ONLY else OLD,version)
  page.evaluate("""()=>{d.strideSeriesPreference='two';profiles.items.neighbor={name:'Voisin fictif',data:{history:[],marker:'intact'}};save()}""")
  before=disk(page)
  if not BONUS_ONLY:
   switch_app(page,candidate,NEW,OLD)
   print('Cold candidate: confirmed worker/hash, testing true offline navigation',flush=True)
   page=go_offline(ctx,page,NEW)
   assert disk(page)==before and page.evaluate("d.program.completed===0 && !d.active && d.strideSeriesPreference==='two'")
   sibling=mirror(ctx,NEW,before);sibling.close()
   reconnect(ctx,page)
  for i,day in enumerate((0,2,4)):
   date(page,day);planned(page);complete(page,i,A)
  date(page,7);planned(page)
  s=page.evaluate("d.active.plan[0]")
  if page.locator('#strideCardioAction').count():
   btn=page.locator('#strideCardioAction');btn.click()
   advance(page,page.evaluate('d.active.cardioTimer.end')+1000);page.evaluate('strideUpdateCardioAction()');btn.click()
  if page.evaluate('!!d.active.rest'):
   advance(page,page.evaluate('d.active.rest')+1000)
   if page.evaluate('!!d.active.rest'):page.locator(rest).click()
  page.locator('#kg').fill('18');page.locator('#reps').fill('9');page.locator('#strideWorkSetAction').click()
  assert page.evaluate("d.program.completed===3&&d.history.length===3&&d.active.logs.some(z=>z.kg===18)")
  before=disk(page)
  stale=mirror(ctx,NEW,before)
  for dst,rev,prior in (() if BONUS_ONLY else ((stock,OLD,NEW),(candidate,NEW,OLD))):
   switch_app(page,dst,rev,prior)
   print('Cold resume '+rev,flush=True)
   page=go_offline(ctx,page,rev);date(page,7)
   assert disk(page)==before
   page.get_by_role('button',name=re.compile(r'^Reprendre\s*→$')).click()
   assert disk(page)==before
   assert disk(stale)==before
   sibling=mirror(ctx,rev,before)
   assert sibling.evaluate("!!d.active && d.history.length===3")
   sibling.close()
   print('PWA_SECOND_TAB: native mirror read & stale window observed intact',flush=True)
   reconnect(ctx,page)
  date(page,7)
  for _ in range(100):
   st=page.evaluate("""()=>({i:d.active.i,n:d.active.plan.length,rest:d.active.rest,now:Date.now(),timed:!!document.querySelector('#strideCardioAction')})""")
   if st['i']>=st['n']:break
   if st['rest']:
    advance(page,max(st['rest'],st['now'])+1000)
    if page.evaluate('!!d.active.rest'): page.locator(rest).click()
   elif st['timed']:
    btn=page.locator('#strideCardioAction');btn.click()
    advance(page,page.evaluate('d.active.cardioTimer.end')+1000);page.evaluate('strideUpdateCardioAction()');btn.click()
   else:
    page.locator('#kg').fill('18');page.locator('#reps').fill('9');page.locator('#strideWorkSetAction').click()
  assert page.evaluate("d.active.i===d.active.plan.length")
  added=bonus(page)
  complete(page,4,A)
  assert set(added).issubset(page.evaluate("d.history.at(-1).logs.filter(z=>z.status==='complete').map(z=>z.k)"))
  print("EVIDENCE mode="+("BONUS only" if BONUS_ONLY else "PWA cycle")+"; 4 Journal closures; bonus="+str(added),flush=True)
  browser.close()
finally:srv.shutdown()

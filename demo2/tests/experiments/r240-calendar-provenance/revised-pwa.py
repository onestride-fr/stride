"""Same-origin Pages r238 -> loopback variant -> exact r238; actual offline active workout."""
from playwright.sync_api import sync_playwright
from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
import sys,threading,json,hashlib
stock,candidate,binary=map(Path,sys.argv[1:4])
state={'directory':stock,'network':True}
class Handler(SimpleHTTPRequestHandler):
 def __init__(self,*args,**kwargs):super().__init__(*args,directory=str(state['directory']),**kwargs)
 def do_GET(self):
  if not state['network']:
   self.close_connection=True
   return
  super().do_GET()
 def log_message(self,*args):pass
 def end_headers(self):
  self.send_header('Cache-Control','no-store')
  self.send_header('Content-Security-Policy',"connect-src 'self'")
  super().end_headers()
server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=server.serve_forever,daemon=True).start()
host='localhost'
origin=f'http://{host}:{server.server_port}'
url=origin+'/'
stock_cache='stride-demo-current-v1.0.186-r239-catalogue-5'
candidate_cache='stride-demo-current-v1.0.187-r240-catalogue-5'
digest=lambda path: hashlib.sha256(path.read_bytes()).hexdigest()
cache_hash="""async key=>{const cache=await caches.open(key);const r=await cache.match('./index.html');const b=await crypto.subtle.digest('SHA-256',await r.arrayBuffer());return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}"""
reports=[]

def verify_cache(folder,key):
 page.wait_for_function("key=>caches.keys().then(keys=>keys.includes(key))",arg=key,timeout=20000)
 value=page.evaluate(cache_hash,key)
 assert value==digest(folder/'index.html'),(folder,key,value,digest(folder/'index.html'))
 active=page.evaluate('caches.keys()').copy()
 assert key in active,active
 return active

seed="""()=>{let x={birthDate:'1984-05-21',gym:'Salle fictive',strideGymConfirmed:true,level:'regular',strideResistanceExperience:'familiar',coachScreen:'none',lastDuration:45,history:[],settings:{},health:[],photos:[],readiness:[],program:{id:'salle-test',name:'Cycle témoin',gym:'Salle fictive',started:Date.now(),completed:0,total:24,sessions:[],partialSessions:[],changes:[],weeks:8,frequency:3,focus:'balanced',secondary:[],strideWeekdays:[1,3,5]}}; gyms[x.gym]={present:['bike','press','lat','row','leg','pec','shoulder','ham','hip','tri','curl','pal','calf','dead'],absent:[]}; d=x;profiles={current:'test',items:{test:{name:'Témoin synthétique',data:d}}}; page='home';save();render()}"""
snapshot='()=>JSON.stringify([profiles.current,d.program,d.history,d.active])'
def transition(folder,key,expected_active):
 old=page.evaluate(snapshot)
 page.evaluate("()=>{window.swChanges=0;navigator.serviceWorker.addEventListener('controllerchange',()=>++window.swChanges)}")
 state['directory']=folder
 page.evaluate("(async()=>{const reg=await navigator.serviceWorker.getRegistration(); await reg.update()})()")
 page.wait_for_function('window.swChanges===1',timeout=20000)
 verify_cache(folder,key)
 assert page.evaluate(snapshot)==old
 state['network']=False
 ctx.set_offline(True)
 res=page.reload(wait_until='domcontentloaded',timeout=20000)
 assert res.from_service_worker
 assert page.evaluate("fetch('./__uncached_offline_probe__').then(()=>false,()=>true)")
 assert page.evaluate("typeof strideQaColdFullBody==='function'")== (folder==candidate)
 assert page.evaluate(snapshot)==old
 assert page.evaluate("!!d.active")==expected_active
 verified=verify_cache(folder,key)
 reports.append({'build':'candidate' if folder==candidate else 'rollback','cache':key,'html':digest(folder/'index.html'),'active':expected_active,'offlineFromServiceWorker':True,'exactSnapshot':True,'originMarker':page.evaluate("!!d.program?.strideColdFullBodyV1"),'cacheKeys':verified})
 ctx.set_offline(False)
 state['network']=True
def start(expect_marker):
 page.evaluate("show('home')")
 page.get_by_role('button',name='C’est parti',exact=False).first.click()
 page.wait_for_function('!!d.active',timeout=10000)
 assert page.evaluate("!!d.program.strideColdFullBodyV1")==expect_marker
 assert page.evaluate("d.active.sessionKind==='fullA' && d.active.plan.includes('press') && d.active.plan.includes('row') && d.active.plan.includes('leg')")
 # Start the real timed warm-up. The snapshot now includes timer state.
 page.locator('#strideCardioAction').click()
 page.wait_for_function('!!d.active.cardioTimer',timeout=10000)

 # Finish the warm-up on the real controls, with a synthetic fast-forward,
 # then validate one actual strength set. Rest is now the active phase.
 page.evaluate("""()=>{const Native=Date,until=d.active.cardioTimer.end+1000;window.Date=class extends Native{constructor(...a){super(...(a.length?a:[until]));}static now(){return until;}};try{strideUpdateCardioAction();document.querySelector('#strideCardioAction').click();}finally{window.Date=Native;}}""")
 page.wait_for_function("!d.active.cardioTimer",timeout=10000)
 if page.evaluate("d.active.rest>0"):
  page.locator('button[onclick="strideFinishExerciseRest(d.active)"]').click()
 page.wait_for_function("d.active.plan[d.active.i]==='press' && !!document.querySelector('#strideWorkSetAction')",timeout=10000)
 page.locator('#reps').fill('8')
 page.locator('#kg').fill('20')
 page.locator('#strideWorkSetAction').click()
 page.wait_for_function("d.active.logs.some(z=>z.k==='press'&&z.kg===20&&z.setNumber===1)",timeout=10000)
 reports.append({'startEntered':True,'manualSet':True,'currentRest':bool(page.evaluate('d.active.rest')),'originMarker':expect_marker,
  'plan':page.evaluate("d.active.plan"),'sets':page.evaluate("d.active.prescription.press.sets")})
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=str(binary.resolve()),args=['--no-sandbox','--no-proxy-server','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1'])
 for mode in ('already active in stock','candidate enters cycle'):
  state['directory']=stock
  ctx=b.new_context(viewport={'width':390,'height':844},timezone_id='Europe/Paris',service_workers='allow')
  page=ctx.new_page()
  page.goto(url,wait_until='domcontentloaded')
  page.wait_for_function('!!navigator.serviceWorker.controller',timeout=20000)
  verify_cache(stock,stock_cache)
  assert page.evaluate('location.hostname')==host and page.evaluate('isSecureContext')
  page.evaluate(seed)
  reports.append({'scenario':mode,'build':'stock','cache':stock_cache,'html':digest(stock/'index.html')})
  if mode=='already active in stock':
   start(False)
   transition(candidate,candidate_cache,True)
   transition(stock,stock_cache,True)
  else:
   transition(candidate,candidate_cache,False)
   assert page.evaluate("strideUntouchedProgram(d.program) && !d.program.strideColdFullBodyV1")
   start(True)
   transition(stock,stock_cache,True)
   assert page.evaluate("typeof strideQaColdFullBody==='undefined' && !!d.program.strideColdFullBodyV1")
  # Opening after rollback must preserve every persisted byte of the workout, including clock.
  frozen=page.evaluate(snapshot)
  page.evaluate("show('home')")
  page.get_by_role('button',name='Reprendre',exact=False).first.click()
  page.wait_for_function("page==='train'",timeout=10000)

  assert page.evaluate(snapshot)==frozen
  assert page.locator('#clock[role=timer]').is_visible()
  rest=page.evaluate("({at:d.active.rest, plannedSeconds:d.active.prescription.press.rest,revision:d.active.coachRevision,plan:d.active.plan})")
  assert rest['at']>0 and rest['plannedSeconds']>0 and rest['revision']=='0.3.127'
  # The exact underlying rest remains open even on an already-expired clock
  # until the user continues. This fails if runtime makes the old revision an auto-advance.
  after=page.evaluate("""()=>{const Native=Date,to=d.active.rest+2000; window.Date=class extends Native{constructor(...a){super(...(a.length?a:[to]));}static now(){return to;}};try{show('train');return JSON.stringify([profiles.current,d.program,d.history,d.active]);}finally{window.Date=Native;}}""")
  assert after==frozen
  assert page.locator('button[onclick="strideFinishExerciseRest(d.active)"]').count()>0
  reports.append({'scenario':mode,'nativeResume':True,'exactSnapshot':True,'plannedRestSeconds':rest['plannedSeconds'],'clockVisible':True,'elapsedRestStillRequiresContinue':True})
  if mode=='candidate enters cycle':
   # With the exact older app still controlling, finish the active candidate
   # using existing native controls. Then check the next untouched slot.
   for attempt in range(90):
    status=page.evaluate("({i:d.active.i,len:d.active.plan.length,rest:!!d.active.rest,timer:!!document.querySelector('#strideCardioAction')})")
    if status['i']>=status['len']:break
    if status['rest']:
     page.locator('button[onclick="strideFinishExerciseRest(d.active)"]').click();continue
    if status['timer']:
     page.locator('#strideCardioAction').click()
     page.evaluate("""()=>{const Native=Date,until=d.active.cardioTimer.end+1000;window.Date=class extends Native{constructor(...a){super(...(a.length?a:[until]));}static now(){return until;}};try{strideUpdateCardioAction();document.querySelector('#strideCardioAction').click();}finally{window.Date=Native;}}""")
     continue
    page.locator('#reps').fill('8')
    page.locator('#kg').fill('20')
    page.locator('#strideWorkSetAction').click()
   assert page.evaluate('d.active.i>=d.active.plan.length')
   page.locator('button[onclick="finish()"]').click()
   page.locator('#feedbackdialog button[onclick="commitFeedback()"]').click()
   summary=page.evaluate("""()=>{const next=strideRouteProgramAt(d.program,d.program.completed,45);return {after:d.program.completed,journal:d.history.length,origin:!!d.program.strideColdFullBodyV1,reserveApplied:!!next.qaColdVolume,closureWitnessFinished:!!d.history.at(-1)?.strideColdScheduleWitnessV1?.finished,next:next.plan}}""")
   assert summary['after']==1 and summary['journal']==1 and summary['origin'] and not summary['reserveApplied'] and not summary['closureWitnessFinished']
   reports.append({'scenario':mode,'oldVersionContinuesCompletedWorkout':summary})

  ctx.close()
 print(json.dumps(reports,indent=2))
 b.close()
server.shutdown()

from playwright.sync_api import sync_playwright
from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
import sys,threading,json
base,candidate,bin=map(Path,sys.argv[1:4])
state={'directory':base,'network':True,'paths':[]}
class Handler(SimpleHTTPRequestHandler):
 def __init__(self,*args,**kwargs):super().__init__(*args,directory=str(state['directory']),**kwargs)
 def do_GET(self):
  if not state['network']:
   self.close_connection=True
   return
  state['paths'].append(self.path)
  super().do_GET()
 def log_message(self,*args):pass
 def end_headers(self):
  self.send_header('Cache-Control','no-store')
  self.send_header("Content-Security-Policy", "connect-src " + chr(39) + "self" + chr(39))
  super().end_headers()
server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=server.serve_forever,daemon=True).start()
url='http://127.0.0.1:%s/demo2/'%server.server_port
oldcache='stride-demo-current-v1.0.184-r237-catalogue-5'
newcache=oldcache.replace('-catalogue-5','-salle-draft-c784a38d-catalogue-5')
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=str(bin),args=['--no-sandbox','--no-proxy-server','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1'])
 ctx=b.new_context(viewport={'width':390,'height':844},service_workers='allow')
 page=ctx.new_page()
 diagnostics=[]
 page.on('pageerror',lambda e:diagnostics.append(str(e)))
 page.on('requestfailed',lambda r: diagnostics.append([r.url,r.failure]))
 page.goto(url,wait_until='domcontentloaded')
 page.wait_for_function('!!navigator.serviceWorker.controller',timeout=20000)
 print('cached',page.evaluate('caches.keys()'),page.evaluate('navigator.serviceWorker.controller.scriptURL'))
 assert oldcache in page.evaluate('caches.keys()')
 print('r237 SW active',page.evaluate('navigator.serviceWorker.controller.state'),page.evaluate('caches.keys()'))
 page.evaluate("""()=>{let x={birthDate:'1984-05-21',gym:'ON AIR Pessac',strideGymConfirmed:true,level:'regular',coachScreen:'none',lastDuration:45,history:[],settings:{},health:[],photos:[],program:{id:'salle-test',name:'Cycle témoin',started:Date.now(),completed:0,total:12,sessions:[],partialSessions:[],changes:[],weeks:6,frequency:2,focus:'chest',secondary:[],coachSplit:'full'}}; d=x;profiles={current:'test',items:{test:{name:'Témoin synthétique',data:d}}}; page='home';save();render()}""")
 page.get_by_role('button',name='C’est parti',exact=False).first.click()
 page.wait_for_function('!!d.active',timeout=10000)
 old=page.evaluate('()=>JSON.stringify(d.active)')
 assert page.evaluate("!Object.hasOwn(d,'strideResistanceExperience')")
 assert page.evaluate('d.history.length')==0
 page.evaluate("""()=>{window.swChanges=0;onControllerChange=()=>++window.swChanges;navigator.serviceWorker.addEventListener('controllerchange',onControllerChange)}""".replace('onControllerChange=','const onControllerChange='))
 state['directory']=candidate
 page.evaluate("(async()=>{const reg=await navigator.serviceWorker.getRegistration(); await reg.update()})()")
 page.wait_for_function('window.swChanges===1',timeout=20000)
 for _ in range(80):
  keys=page.evaluate('caches.keys()')
  if newcache in keys and oldcache not in keys:break
  page.wait_for_timeout(250)
 else: raise AssertionError(keys)
 assert page.evaluate('()=>JSON.stringify(d.active)')==old
 print('same-origin worker activated; old core cache pruned',page.evaluate('caches.keys()'))
 state['network']=False
 ctx.set_offline(True)
 count=len(state['paths'])
 res=page.reload(wait_until='domcontentloaded',timeout=20000)
 print('offline loaded',res.from_service_worker,page.evaluate('navigator.onLine'),diagnostics[-12:])
 assert res.from_service_worker
 assert page.evaluate("fetch('./__uncached_offline_probe__').then(()=>false,()=>true)")
 assert page.evaluate("strideSeriesBudget.toString().includes('techniqueGuidance')")
 assert page.evaluate('caches.keys()') and oldcache not in page.evaluate('caches.keys()')
 assert page.evaluate('typeof d')=='object'
 assert page.evaluate('()=>JSON.stringify(d.active)')==old
 assert page.evaluate("!Object.hasOwn(d,'strideResistanceExperience')")
 assert page.evaluate("typeof window.OneStrideCoachResistanceExperience")== 'object'
 assert page.evaluate("safeAvailable('press')")
 assert page.evaluate("strideResistanceExperienceField().includes('value=\"unspecified\" selected')")
 assert not page.evaluate("Object.values(d.active.prescription).some(x=>x.techniqueGuidance)")
 page.evaluate("()=>show('train')")
 # Real log() gates and state writes, exercised with synthetic weight/reps and an elapsed cardio clock.
 page.on("dialog",lambda d:(print("unexpected browser dialog",d.message),d.dismiss()))
 total=page.evaluate('()=>d.active.plan.reduce((n,k)=>n+exerciseDose(k).sets,0)')
 for i in range(total):
  k=page.evaluate('()=>d.active.plan[d.active.i]')
  assert k
  page.evaluate("""()=>{const a=d.active,k=a.plan[a.i];a.rest=0;render();
  if(strideUsesEffortClock(k)){
   cardio();
   const secs=strideEffortSeconds(k),shift=(secs+1)*1000;
   a.cardioTimer.start-=shift; a.cardioTimer.end-=shift;
  }else{
   document.getElementById('kg').value='15'; document.getElementById('reps').value='10';
  }
  log();
  }""")
  assert page.evaluate('d.active.logs.length')==i+1,(i,k,page.evaluate('d.active.cardioTimer'))
  print("offline logged",i+1,k)
 assert page.evaluate("d.active.logs.every(x=>x.status==='complete')")
 if not page.locator('#feedbackdialog').is_visible(): page.evaluate('()=>finish()')
 page.get_by_role('button',name='Enregistrer mon bilan',exact=True).click()
 page.wait_for_function('!d.active && d.history.length===1 && d.program.completed===1',timeout=8000)
 history=page.evaluate('JSON.stringify(d.history)')
 page.evaluate('()=>commitFeedback()') # stale duplicate submission must be a no-op
 assert page.evaluate('JSON.stringify(d.history)')==history
 page.reload(wait_until='domcontentloaded',timeout=20000)
 assert page.evaluate('d.history.length===1 && d.program.completed===1 && !d.active')
 assert page.evaluate("!Object.hasOwn(d,'strideResistanceExperience')")
 assert page.evaluate('JSON.stringify(d.history)')==history
 assert len(state['paths'])==count
 print('offline completed once with %s logs, journal=1, increment=1; legacy setting remains absent; native SW response verified'%total)
 print('diagnostics',json.dumps(diagnostics[-25:],ensure_ascii=False))

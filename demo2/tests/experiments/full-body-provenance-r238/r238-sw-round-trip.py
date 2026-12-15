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
url='http://127.0.0.1:%s/'%server.server_port
stock_cache='stride-demo-current-v1.0.185-r238-catalogue-5'
candidate_cache=stock_cache+'-qa-optional-curl-local'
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
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=str(binary.resolve()),args=['--no-sandbox','--no-proxy-server','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1'])
 ctx=b.new_context(viewport={'width':390,'height':844},timezone_id='Europe/Paris',service_workers='allow')
 page=ctx.new_page()
 page.goto(url,wait_until='domcontentloaded')
 page.wait_for_function('!!navigator.serviceWorker.controller',timeout=20000)
 verify_cache(stock,stock_cache)
 page.evaluate("""()=>{let x={birthDate:'1984-05-21',gym:'Salle fictive',strideGymConfirmed:true,level:'regular',coachScreen:'none',lastDuration:45,history:[],settings:{},health:[],photos:[],program:{id:'salle-test',name:'Cycle témoin',started:Date.now(),completed:0,total:12,sessions:[],partialSessions:[],changes:[],weeks:6,frequency:2,focus:'chest',secondary:[],coachSplit:'full'}}; gyms[x.gym]={present:['bike','press','lat','row','leg','pec','shoulder','ham','tri','pal'],absent:[]}; d=x;profiles={current:'test',items:{test:{name:'Témoin synthétique',data:d}}}; page='home';save();render()}""")
 page.get_by_role('button',name='C’est parti',exact=False).first.click()
 page.wait_for_function('!!d.active',timeout=10000)
 snapshot='()=>JSON.stringify([profiles.current,d.program,d.history,d.active])'
 old=page.evaluate(snapshot)
 reports.append({'build':'stock','cache':stock_cache,'html':digest(stock/'index.html'),'active':True})
 for folder,key in [(candidate,candidate_cache),(stock,stock_cache)]:
  page.evaluate("""()=>{window.swChanges=0;sendControllerChange=()=>++window.swChanges;navigator.serviceWorker.addEventListener('controllerchange',sendControllerChange)}""".replace('sendControllerChange=','const sendControllerChange='))
  state['directory']=folder
  page.evaluate("(async()=>{const reg=await navigator.serviceWorker.getRegistration(); await reg.update()})()")
  page.wait_for_function('window.swChanges===1',timeout=20000)
  keys=verify_cache(folder,key)
  assert page.evaluate(snapshot)==old
  state['network']=False
  ctx.set_offline(True)
  res=page.reload(wait_until='domcontentloaded',timeout=20000)
  assert res.from_service_worker
  assert page.evaluate("fetch('./__uncached_offline_probe__').then(()=>false,()=>true)")
  assert page.evaluate("typeof strideQaOriginalHamDose==='function'")== (folder==candidate)
  assert page.evaluate(snapshot)==old
  verify_cache(folder,key)
  reports.append({'build':'candidate' if folder==candidate else 'rollback','cache':key,'html':digest(folder/'index.html'),'active':True,'offlineFromServiceWorker':True,'profileProgramHistoryWorkoutUnchanged':True,'cacheKeys':verify_cache(folder,key)})
  ctx.set_offline(False)
  state['network']=True
 print(json.dumps(reports,indent=2))
 b.close()
server.shutdown()

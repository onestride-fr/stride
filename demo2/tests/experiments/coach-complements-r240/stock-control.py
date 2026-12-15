from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from datetime import datetime,timezone,timedelta
import threading,sys,json,hashlib,os
root=Path(sys.argv[1]).resolve()
focus=sys.argv[2]
expect=sys.argv[3]=='1'
dialogs=[]
from shutil import copyfile
current=['stock']
outage=[False]
proven=[]
stock=(root/'index.html').read_bytes()
stock_sw=(root/'sw.js').read_bytes()
candidate=stock
candidate_sw=stock_sw.replace(b'r240-catalogue-5',b'r240-catalogue-5-qa-rotation')
assert hashlib.sha256(stock).hexdigest()=='908b65cbb98e1f0e25ae6f5455ee28c57cd3d4b4dcbd549191204d68f21edbed'
assert hashlib.sha256(stock_sw).hexdigest()=='73a31963e5fc43f2dd2352c3ca089c118aeacb030617f38d81fc4ba77c9cfe6f'
stock_key='stride-demo-current-v1.0.187-r240-catalogue-5'
def sha(buf):return hashlib.sha256(buf).hexdigest()
class Handler(SimpleHTTPRequestHandler):
 def __init__(self,*a,**kw):super().__init__(*a,directory=str(root),**kw)
 def log_message(self,*a):pass
 def do_GET(self):
  if outage[0]:
   self.connection.shutdown(2);self.connection.close();return
  f=self.path.split('?')[0]
  data=(candidate if current[0]=='candidate' else stock) if f in ('/','/index.html') else (candidate_sw if current[0]=='candidate' else stock_sw) if f=='/sw.js' else None
  if data is None:return super().do_GET()
  self.send_response(200)
  self.send_header('Content-Type','text/javascript' if f=='/sw.js' else 'text/html; charset=utf-8')
  self.send_header('Cache-Control','no-store')
  self.send_header('Content-Length',str(len(data)))
  self.end_headers()
  self.wfile.write(data)
srv=ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=srv.serve_forever,daemon=True).start()
origin=f'http://127.0.0.1:{srv.server_port}/'
cases=[]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ['STRIDE_CHROMIUM'],args=['--no-sandbox','--no-proxy-server','--disable-dev-shm-usage'])
 ctx=b.new_context(timezone_id='Europe/Paris',viewport={'width':390,'height':844},service_workers='allow')
 ctx.route('**/*',lambda route:route.continue_() if route.request.url.startswith(origin) else route.abort())
 page=ctx.new_page()
 page.on('dialog',lambda d:(dialogs.append(d.message),d.accept()))
 page.goto(origin,wait_until='domcontentloaded')
 def verify(mode, offline=False):
  current[0]=mode
  k=stock_key+('-qa-rotation' if mode=='candidate' else '')
  h=sha(candidate if mode=='candidate' else stock)
  if not offline:page.evaluate("async()=>{const r=await navigator.serviceWorker.ready;await r.update()}")
  page.wait_for_function('async ([k,h])=>{if(!navigator.serviceWorker.controller)return false;const cs=await caches.keys();if(!cs.includes(k)||cs.filter(x=>x.startsWith("stride-demo-current-")).length!==1)return false;const c=await caches.open(k),r=await c.match("/index.html");if(!r)return false;const raw=await r.arrayBuffer(),digest=new Uint8Array(await crypto.subtle.digest("SHA-256",raw));return Array.from(digest,b=>b.toString(16).padStart(2,"0")).join("")===h}',arg=[k,h])
  assert page.evaluate("navigator.serviceWorker.controller.scriptURL")==origin+'sw.js'
  proven.append([mode,k,h,offline])
 verify('stock')
 verify('candidate')
 page.reload(wait_until='domcontentloaded')
 def versions():
  out=[]
  for w in ctx.service_workers:
   try:out.append((w.url,w.evaluate('C')))
   except Exception as e:out.append((w.url,type(e).__name__))
  return out
 for mode in ('stock','candidate','stock'):
  page.evaluate("window.qaChanges=0;navigator.serviceWorker.addEventListener('controllerchange',()=>window.qaChanges++)")
  verify(mode)
  print('settled',mode,versions(),page.evaluate("window.qaChanges"),flush=True)
  outage[0]=True
  ctx.set_offline(True)
  other=ctx.new_page()
  response=other.goto(origin+'index.html',wait_until='domcontentloaded')
  print('offline',mode,response.from_service_worker,sha(response.body()),other.evaluate("navigator.serviceWorker.controller?.state"),versions(),flush=True)
  other.close()
  outage[0]=False
  ctx.set_offline(False)
 b.close()

from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
import threading,sys,json,hashlib,os
tests=Path(os.environ.get('STRIDE_GOAL_SUITE','demo2/tests/goal-intent.cjs')).read_text().split("const cases=",1)[1].split("let before=",1)[0].strip().rstrip(';')
code="""cases=>{let errors=[];let score=0;for(const [input,expected,family,medical] of cases){let x=localGoalSuggestions(input),s=typeof strideSportIntent==='function'?strideSportIntent(input):null;
if(JSON.stringify(x)===JSON.stringify(expected)&&(!family||s?.family===family)&&strideGoalRequiresReview(input)===!!medical)score++;else errors.push({input,expected,actual:x,family,actualFamily:s?.family,medical:strideGoalRequiresReview(input)});}
return {cases:cases.length,score,errors};}"""
class Handler(SimpleHTTPRequestHandler):
 def __init__(self,*a,**kw):super().__init__(*a,directory=str(root),**kw)
 def log_message(self,*a):pass
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ['STRIDE_CHROMIUM'],args=['--no-sandbox','--no-proxy-server','--disable-dev-shm-usage'])
 outputs=[]
 for source in sys.argv[1:]:
  root=Path(source).resolve()
  srv=ThreadingHTTPServer(('127.0.0.1',0),Handler)
  threading.Thread(target=srv.serve_forever,daemon=True).start()
  origin=f'http://127.0.0.1:{srv.server_port}/'
  ctx=b.new_context(service_workers='block')
  ctx.route('**/*',lambda route:route.continue_() if route.request.url.startswith(origin) else route.abort())
  page=ctx.new_page();page.goto(origin,wait_until='domcontentloaded')
  result=page.evaluate('('+code+')('+tests+')')
  outputs.append({'hash':hashlib.sha256((root/'index.html').read_bytes()).hexdigest(),**result})
  ctx.close();srv.shutdown()
 b.close()
 print(json.dumps(outputs,ensure_ascii=False))
 assert {k:v for k,v in outputs[0].items() if k!='hash'}=={k:v for k,v in outputs[1].items() if k!='hash'}

from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
import threading,sys,json,hashlib,os
root=Path(sys.argv[1]).resolve()
class Handler(SimpleHTTPRequestHandler):
 def __init__(self,*a,**kw):super().__init__(*a,directory=str(root),**kw)
 def log_message(self,*a):pass
srv=ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=srv.serve_forever,daemon=True).start()
origin=f'http://127.0.0.1:{srv.server_port}/'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ['STRIDE_CHROMIUM'],args=['--no-sandbox','--no-proxy-server','--disable-dev-shm-usage'])
 ctx=b.new_context(service_workers='block')
 ctx.route('**/*',lambda route:route.continue_() if route.request.url.startswith(origin) else route.abort())
 page=ctx.new_page();page.goto(origin,wait_until='domcontentloaded')
 runner="""(patched)=>{
 const now=Date.now(),A='A fictive',B='B fictive',t='tri',h='assistpull',free='dbpress',x={program:{id:'fixture'},history:[],gym:B};
 d=x;
 const make=(k,gym,kg,extra={})=>({k,gym,kg,feel:'normal',status:'complete',reps:10,setNumber:2,date:now-10000,...extra});
 const active=(k,extra={})=>({programId:'fixture',coachRevision:'0.3.127',gym:B,s:1,logs:[make(k,A,17)],resumeEvents:[{fromGym:A,toGym:B,date:now}],prescription:{[k]:{reps:'10–15',sets:3}},...extra});
 const read=(a,k)=>stridePrefillWorkSet(a,k)?.kg??null;
 const actual={};const expect=(name,value,need)=>{if(value!==need)throw Error(name+' expected '+need+' got '+value);actual[name]=value;};
 expect('legacy-no-coach-revision-cross',read(active(t,{coachRevision:undefined}),t),patched?null:17);
 expect('modern-cross-foreign-only',read(active(t),t),patched?null:17);
 expect('modern-cross-missing-set-venue',read(active(t,{logs:[make(t,undefined,17)]}),t),patched?null:17);
 expect('modern-cross-explicit-destination-current',read(active(t,{logs:[make(t,A,17),make(t,B,13.5)]}),t),13.5);
 expect('unbound-exercise-stays-unchanged',read(active(free),free),17);
 expect('same-venue-current-preserved',read(active(t,{gym:A,resumeEvents:[{fromGym:A,toGym:A}]}),t),17);
 const destination={programId:'earlier',gym:B,originalPrescription:{tri:{sets:3,reps:'10–15'}},logs:[make(t,B,11)]};
 x.history=[destination];
 expect('destination-history-exact-slot',read(active(t),t),11);
 x.history=[];const assist=active(h,{logs:[make(h,A,28,{loadKind:'assistance'})]});
 expect('assist-foreign-not-reused',read(assist,h),patched?null:28);
 assist.logs.push(make(h,B,18,{loadKind:'assistance'}));
 expect('assist-destination-current-retained',read(assist,h),18);
 expect('completed-logs-preserved',assist.logs.length,2);
 return actual;
 }"""
 patched='strideQaResumedVenueLoad' in (root/'index.html').read_text()
 print(json.dumps({'sha':hashlib.sha256((root/'index.html').read_bytes()).hexdigest(),'cases':page.evaluate(runner,patched)},ensure_ascii=False))
 b.close()
srv.shutdown()

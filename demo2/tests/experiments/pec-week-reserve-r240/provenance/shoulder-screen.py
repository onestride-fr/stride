from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
import threading,sys,json,hashlib,os
root=Path(sys.argv[1]).resolve()
class Handler(SimpleHTTPRequestHandler):
 def __init__(self,*a,**kwargs):super().__init__(*a,directory=str(root),**kwargs)
 def log_message(self,*a):pass
srv=ThreadingHTTPServer(('127.0.0.1',0),Handler);threading.Thread(target=srv.serve_forever,daemon=True).start()
origin=f'http://127.0.0.1:{srv.server_port}/'
src=Path('matrix.cjs').read_text()
src=src[src.index('const H=harness,'):]
ending=src.index('console.log(JSON.stringify')
src=src[:ending]+'return {trajectories:out.length,slots:out.reduce((n,p)=>n+p.slots.length,0),out};'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ['STRIDE_CHROMIUM'],args=['--no-sandbox','--no-proxy-server','--disable-dev-shm-usage'])
 ctx=b.new_context(timezone_id='Europe/Paris',viewport={'width':390,'height':844},service_workers='block')
 ctx.route('**/*',lambda route:route.continue_() if route.request.url.startswith(origin) else route.abort())
 page=ctx.new_page();page.goto(origin,wait_until='domcontentloaded')
 code="""(()=>{
 const harness={E,weekKinds,cyclePhase,coachPrescription,isTimed,muscleFor,muscleCredits,goalCap,safeAvailable,exercisePresent,weeklyCounts,strideGymTargetWeeklyCounts,
 set(x,gear){d=x;gyms={[x.gym]:gear};},weeklyStrategy:strideRuntimeGymStrategy,movement:k=>movementPatterns[k]};
 const filter=FILTER;
 const assert={equal:(a,b)=>{if(a!==b)throw Error('assert equal failed')},call(){}};
 const check=(x)=>{if(!x)throw Error('invariant failed')};check.equal=assert.equal;
 """+src.replace('assert(', 'check(').replace('assert.equal','check.equal')+'})()'
 if os.getenv("PLAN"): page.evaluate("""(rules)=>{const original=strideSeriesBudget;strideSeriesBudget=(p,pool,now,opts={})=>{const kind=sessionKind(p,p.completed);if(d.level==='regular'&&d.strideResistanceExperience==='new'&&p.frequency===3&&p.focus==='chest'&&p.secondary?.length===1&&p.secondary[0]==='fat'&&opts.factor===1&&!opts.protectRecent&&!d.active&&p.gym===gymName()&&['press','row','lat','leg','pec','tri','shoulder'].every(k=>exercisePresent(k)&&safeAvailable(k))) opts={...opts,qaColdCeil:{...opts.qaColdCeil,...(((rules[kind]||{}).threshold??0)<=(opts.counts?.triceps||0)?{tri:rules[kind]?.tri}:{} )}};return original(p,pool,now,opts)}}""",json.loads(os.environ["PLAN"]))
 data=page.evaluate(code.replace("FILTER",json.dumps(bool(os.getenv("FILTER")))).replace("const venue=", "if(filter && (level!=='regular'||experience!=='new'||freq!==3||mins!==60||gear!=='complete'))continue; const venue="));data['hash']=hashlib.sha256((root/'index.html').read_bytes()).hexdigest()
 print(json.dumps(data,ensure_ascii=False))
 b.close()
srv.shutdown()

from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from functools import partial
from playwright.sync_api import sync_playwright
import threading,sys,os,json
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
s=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=sys.argv[1]))
threading.Thread(target=s.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ['CHROME'],args=['--no-sandbox','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
 p=b.new_page();p.goto(f'http://127.0.0.1:{s.server_port}',wait_until='domcontentloaded')
 out=p.evaluate("""()=>{
 const variants={large:Object.keys(E).filter(k=>!k.startsWith('strideVid_')),compact:['bike','press','row','leg','ham','hip','lat','shoulder','calf','adduct','curl','tri'],twoLower:['bike','leg','ham','hip','calf','adduct','press','row','lat']};
 const rest=[];
 for(const request of Object.keys(variants))for(const focus of ['balanced','legs','glutes'])for(const freq of [3,4])for(const mins of [75,90,105])for(const level of ['regular','advanced']){
  const now=Date.now(); d={gym:'QA',birthDate:'1994-01-01',level,strideResistanceExperience:'familiar',coachScreen:'none',focus,secondary:[],lastDuration:mins,history:[],health:[],readiness:[],strideGymConfirmed:true,strideGoalsConfirmed:true,settings:{},photos:[],active:null};
  profiles={current:'qa',items:{qa:{name:'Fictif',data:d}}};gyms={QA:{present:variants[request],absent:Object.keys(E).filter(k=>!variants[request].includes(k))}};
  const p=strideProgramDraft(8,freq,undefined,now,'qa');d.program=p;
  const slots=Array.from({length:Math.min(3*freq,12)},(_,i)=>{
   p.completed=i;const q=strideRouteProgramAt(p,i,mins), n=strideQaOrdinaryChoice(q,mins,p), v=n?strideRouteOrdered(n,strideRouteProgramKey(p,mins),strideRouteFull(n)):q;
   return [i,v.kind,v.plan.filter(k=>['calf','adduct'].includes(k)).map(k=>[k,v.details[k]?.sets,v.details[k]?.reps,v.details[k]?.rest]),cyclePhase(p).phase];
  });
  const lower=slots.filter(x=>x[2].length);if(lower.some(x=>x[2].some(z=>z[0]==='adduct')))rest.push([request,focus,freq,mins,level,lower]);
 }
 return rest;
 }""")
 assert out,'No eligible native adductor schedule found'
 for x in out[:24]:print('TOPOLOGY',json.dumps(x),flush=True)
 print('TOPOLOGY_COUNT',len(out))
 b.close()

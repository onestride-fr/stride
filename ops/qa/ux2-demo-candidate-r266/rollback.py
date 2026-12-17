from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright,expect
import os,threading,sys,re
roots=tuple(map(Path,sys.argv[1:3]))
mode=0
class Handler(SimpleHTTPRequestHandler):
 def __init__(self,*a,**kw): super().__init__(*a,directory=str(roots[mode]),**kw)
 def log_message(self,*a): pass
 def end_headers(self):
  self.send_header('Cache-Control','no-store')
  super().end_headers()
srv=ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=srv.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{srv.server_port}/'
keys=[re.search(r"const C='([^']+)'",(x/'sw.js').read_text())[1] for x in roots]
expected=['1.0.212','1.0.213']; tab=0
def snap(p):return p.evaluate("""()=>({raw:localStorage.getItem(profileKey),d:JSON.stringify({plan:d.program,active:d.active,log:d.history}),owner:profiles.current})""")
def transition(p,ctx,new):
 global mode
 mode=new
 p.evaluate("""()=>{window.qaControllerChanged=0;navigator.serviceWorker.addEventListener('controllerchange',()=>window.qaControllerChanged++,{once:true});return navigator.serviceWorker.getRegistration().then(r=>r.update());}""")
 p.wait_for_function('window.qaControllerChanged===1',timeout=18000)
 p.wait_for_function("""async ([key,ver])=>{
  if(!navigator.serviceWorker.controller)return false;
  const entries=(await caches.keys()).filter(k=>k.startsWith('stride-demo-current-'));
  if(entries.length!==1||entries[0]!==key)return false;
  const c=await caches.open(key),r=await c.match(new URL('./index.html',location.href));if(!r)return false;
  return (await r.text()).includes('name="application-version" content="'+ver+'"');
 }""",arg=[keys[new],expected[new]],timeout=18000)
 ctx.set_offline(True);p.reload(wait_until='domcontentloaded')
 expect(p.locator('meta[name="application-version"]')).to_have_attribute('content',expected[new])
 print('offline verified',expected[new],keys[new])
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ['STRIDE_CHROMIUM'],args=['--no-sandbox','--no-proxy-server','--disable-dev-shm-usage','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
 ctx=b.new_context(service_workers='allow',viewport={'width':390,'height':844})
 p=ctx.new_page();p.set_default_timeout(8000)
 p.goto(url,wait_until='domcontentloaded')
 p.evaluate("""()=>{
   d={gym:'QA',birthDate:'1990-07-01',strideGymConfirmed:true,strideGoalsConfirmed:true,strideProgramRemoved:true,level:'regular',focus:'glutes',secondary:['upper'],theme:'purple',lastDuration:55,history:[],health:[],photos:[],readiness:[],settings:{},coachScreen:'none',active:null};
   gyms={QA:{present:['hip','leg','row','press'],absent:[]}};
   profiles={current:'synthetic',items:{synthetic:{name:'Fictif test r266',data:d}}};
   d.program=strideProgramDraft(4,3,undefined,Date.now(),'qa-pack');
   d.active={plan:['hip','leg'],i:0,s:1,sessionName:'Bas du corps',programId:d.program.id,sessionNumber:1,logs:[{k:'hip',kg:18,reps:9,feel:'normal'}],skipEvents:[],skips:[],deferred:[],prescription:{hip:{sets:3,reps:'8–12'},leg:{sets:3,reps:'8–12'}},start:Date.now(),rest:0};
   save();bootProfile();
 }""")
 p.wait_for_function('!!navigator.serviceWorker.controller',timeout=18000)
 before=snap(p)
 transition(p,ctx,1);assert snap(p)==before
 p.locator('button[data-stride-program-roadmap]').click()
 expect(p.locator('#strideProgramRoadmap[open]')).to_contain_text('55 min')
 p.locator('#strideProgramRoadmap[open] [aria-label="Retour"]').click()
 p.locator('nav [data-route=journey]').click()
 expect(p.get_by_text('Itinéraire de la séance')).to_be_visible()
 p.locator('button.journey-step.current').click()
 expect(p.locator('#strideExerciseInfo[open]')).to_be_visible()
 assert snap(p)==before
 ctx.set_offline(False)
 transition(p,ctx,0);assert snap(p)==before
 expect(p.locator('button[data-stride-program-roadmap]')).to_have_count(0)
 p.locator('nav [data-route=journey]').click()
 expect(p.get_by_text('Itinéraire de la séance')).to_be_visible()
 assert snap(p)==before and len(ctx.pages)==1
 b.close()

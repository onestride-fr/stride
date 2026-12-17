from playwright.sync_api import sync_playwright
from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from datetime import datetime,timezone
import os,sys,threading,json,re
root=Path(sys.argv[1]).resolve();mode=sys.argv[2]
class H(SimpleHTTPRequestHandler):
 def __init__(self,*a,**k):super().__init__(*a,directory=str(root),**k)
 def log_message(self,*a):pass
srv=ThreadingHTTPServer(('127.0.0.1',0),H);threading.Thread(target=srv.serve_forever,daemon=True).start()
origin=f'http://127.0.0.1:{srv.server_port}/'
def fixture(pg,mode):
 pg.clock.set_fixed_time(datetime(2026,1,28,18,tzinfo=timezone.utc))
 pg.evaluate(r"""mode=>{
 const gym='Salle fictive A',now=Date.now(),p={id:'manual-proof-fictif',name:'Cycle fictif 8×3',focus:'glutes',secondary:['upper'],
  weeks:8,frequency:3,total:24,completed:7,started:now-21*86400000,changes:[],sessions:[],gym};
 d={name:'Fictif A',birthDate:'1984-07-01',gym,program:p,programHistory:[],health:[],photos:[],settings:{},focus:'glutes',secondary:['upper'],
  history:[],readiness:[],active:null,lastDuration:60,preferredFrequency:3,strideGymConfirmed:true,strideGoalsConfirmed:true,level:'regular',
  strideResistanceExperience:'familiar',coachScreen:'none'};
 const work=(k,n,end,full)=>({id:'record-'+n,programId:p.id,sessionNumber:n,start:end-240000,end,gym,originalGym:gym,
   originalPlan:[k],plan:[k],originalPrescription:{[k]:{sets:2,reps:'8–12',rest:90,minutes:6}},
   prescription:{[k]:{sets:2,reps:'8–12',rest:90,minutes:6}},i:1,mins:60,targetMinutes:60,s:0,
   closureKind:full?'finished':'interrupted',partial:!full,progressionAdvanced:true,
   logs:Array.from({length:full?2:1},(_,i)=>({k,kg:12+i,reps:10,setNumber:i+1,date:end-500,gym,status:'complete',feel:'normal'})),
   feedback:{difficulty:'normal',fatigue:'medium'},skips:[],skipEvents:[]});
 d.history=[work('hip',6,now-3*86400000,false),work('hip',7,now-2*86400000,true)];
 gyms={[gym]:{present:['bike','hip','row','press','lat','leg','ham','shoulder','eq_mat','eq_latbar'],absent:[]}};
 profiles={current:'fixture',items:{fixture:{name:d.name,data:d},neighbor:{name:'Voisin fictif',data:{marker:'intact',history:[]}}}};
 document.querySelector('nav').style.visibility='';show('home');save();
 }""",mode)
def open_program(pg):
 pg.locator('nav [data-route="home"]').click()
 pg.locator('button[onclick="programDialog()"]').first.click()
 return pg.locator('#programdialog[open]')
def open_manual(pg):
 dlg=open_program(pg)
 dlg.get_by_role('button',name='Ajuster ou réévaluer mon programme').click()
 dlg.get_by_role('button',name='Réglages manuels').click()
 return dlg
def state(pg):
 return pg.evaluate("JSON.stringify([d.program,d.programHistory,d.history,d.active,profiles.items.neighbor,d.pendingGoalReview])")
def shape(pg):
 return pg.evaluate("()=>[d.program.weeks,d.program.frequency,d.program.completed,d.program.total]")
try:
 with sync_playwright() as pw:
  browser=pw.chromium.launch(executable_path=os.environ['STRIDE_CHROMIUM'],args=['--no-sandbox','--disable-dev-shm-usage','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
  for dims in ((390,844),(844,390)):
   ctx=browser.new_context(timezone_id='Europe/Paris',viewport={'width':dims[0],'height':dims[1]},service_workers='block')
   ctx.route('**/*',lambda r:r.continue_() if r.request.url.startswith(origin) else r.abort())
   pg=ctx.new_page();pg.set_default_timeout(9000);pg.goto(origin,wait_until='domcontentloaded');fixture(pg,mode)
   pg.locator('nav [data-route="journey"]').click()
   row=pg.locator('.journey-step').filter(has_text=re.compile(r'^Séance 6 ·')).first
   label=pg.locator('.journey-step').filter(has_text=re.compile(r'Séance 6 ·')).first.inner_text()
   before=shape(pg)
   dlg=open_manual(pg);opened=[dlg.locator('#pweeks').input_value(),dlg.locator('#pfreq').input_value()]
   dlg.get_by_role('button',name='Valider',exact=True).click()
   after=shape(pg)
   print('STOCK_MANUAL',mode,dims,before,opened,after,label.replace('\n',' | '),flush=True)
   assert before==[8,3,7,24]
   if mode=='demo-stock':assert after==[5,3,7,15]
   ctx.close()
  browser.close()
finally:srv.shutdown()

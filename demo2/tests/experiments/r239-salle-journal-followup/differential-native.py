from playwright.sync_api import sync_playwright
from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
import sys,threading,json
stock,candidate,bin=map(Path,sys.argv[1:4])
state={'directory':stock,'network':True,'paths':[]}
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
  self.send_header('Content-Security-Policy',"connect-src 'self'")
  super().end_headers()
server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=server.serve_forever,daemon=True).start()
url='http://127.0.0.1:%s/demo2/'%server.server_port
oldcache='stride-demo-current-v1.0.185-r238-catalogue-5'
newcache='stride-demo-current-v1.0.186-r239-catalogue-5'
fixtures="""({m='normal',phase=0})=>{
 document.querySelectorAll('dialog[open]').forEach(x=>x.close());
 const t=Date.now(),g='Salle témoin admission',D=86400000;
 const h={programId:phase?'admission-cycle':'cycle-ancien',start:t-11*D,end:t-11*D+600000,gym:g,logs:[{k:'row',kg:20,reps:9,status:'complete'}]};
 const program={id:'admission-cycle',name:'Cycle témoin',started:t-20*D,created:t-20*D,completed:phase,total:10,sessions:phase?[{start:h.start,end:h.end,feedback:{difficulty:'normal'}}]:[],changes:[],partialSessions:[],weeks:5,frequency:2,focus:'muscle',secondary:['balanced']};
 if(m==='sessions_object')program.sessions={note:'legacy corrupted'};
 if(m==='sessions_string')program.sessions='legacy corrupted';
 if(m==='changes_string')program.changes='legacy corrupted';
 if(m==='partial_string')program.partialSessions='legacy corrupted';
 if(m==='partial_object')program.partialSessions={note:'legacy corrupted'};
 if(m==='missing')for(const k of ['sessions','changes','partialSessions'])delete program[k];
 if(m==='sessions_null')program.sessions=null;
 if(m==='changes_row_object')program.changes=[{text:'unknown'}];
 if(m==='sessions_row_number')program.sessions=[7];
 if(m==='partial_row_null')program.partialSessions=[null];
 if(m==='dateonly'){program.sessions=[{date:'2026-12-10',start:null}];program.changes=['Note antérieure'];}
 d={birthDate:'1984-05-21',gym:g,strideGymConfirmed:true,level:'regular',coachScreen:'none',lastDuration:45,history:[h],settings:{},gymSettings:{[g]:{row:{note:'Repère fictif',values:{0:4}}}},waterLog:{legacy:[{ml:350}]},strideHomeGear:{mat:true},health:[],photos:[],program};
 gyms[g]={present:['bike','press','row','leg','lat','ham','hip','curl','calf','pal'],absent:['hack'],displayName:g};
 profiles={current:'test',items:{test:{name:'Témoin synthétique',data:d}}}; page='home';save();render();
}"""
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=str(bin),args=['--no-sandbox','--no-proxy-server','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1'])
 for version,directory in [('control',stock),('followup',candidate)]:
  state['directory']=directory
  ctx=b.new_context(viewport={'width':390,'height':844},service_workers='block')
  page=ctx.new_page();page.goto(url,wait_until='domcontentloaded');page.on('dialog',lambda a:a.accept())
  fields="JSON.stringify([d.program,d.history,d.active,d.gymSettings])"
  def snapshot():return page.evaluate(fields)
  def data():return page.evaluate('localStorage.getItem(profileKey)')
  # First real archived partial, then remove the missing legacy ordinal only.
  page.evaluate(fixtures,{'m':'missing'})
  page.get_by_role('button',name='C’est parti',exact=False).first.click(timeout=6500)
  assert page.evaluate('!!d.active')
  page.evaluate("()=>{d.active.i=d.active.plan.indexOf('row');render()}")
  page.locator('#kg').fill('37')
  page.locator('#reps').fill('10')
  page.locator('#strideWorkSetAction').click(timeout=6500)
  page.evaluate("()=>show('home')")
  page.locator('#app button[onclick="stopSession()"]').click(timeout=6500)
  page.get_by_role('button',name='Enregistrer mon bilan',exact=True).click(timeout=6500)
  page.wait_for_function('!d.active && d.history.length===2 && d.history[1].partial===true')
  page.evaluate('()=>{delete d.history[1].sessionNumber;save();show("history");}')
  assert page.evaluate('journalSessionNumber(d.history[1])===1')
  before=snapshot();before_disk=data()
  page.locator('#app button[onclick="sessionDetail(1)"]').click(timeout=6500)
  page.get_by_role('button',name='Reprendre cette séance',exact=True).click(timeout=6500)
  active=page.evaluate('!!d.active')
  if version=='control':
   assert not active and before==snapshot() and before_disk==data()
  else:
   assert active and page.evaluate("d.active.sessionNumber===1 && d.active.logs.some(x=>x.k==='row' && x.kg===37 && x.reps===10) && d.history.length===1 && !Object.hasOwn(d.program,'sessions') && !Object.hasOwn(d.program,'changes')")
  print(json.dumps({'version':version,'case':'first archived partial without ordinal','resumed':active,'ordinal':1},ensure_ascii=False),flush=True)

  for scheme in ['valid-empty','corrupt-before-preview','corrupt-after-preview','medical-review']:
   page.evaluate(fixtures,{'phase':1})
   page.evaluate("""scheme=>{
    const q=d.program;Object.assign(q,{frequency:4,weeks:4,total:16,focus:'chest',secondary:[],completed:2,sessions:[],changes:[],partialSessions:[]});
    d.focus=q.focus;d.secondary=[];d.history=[];
    if(scheme==='corrupt-before-preview')q.partialSessions='illisible';
    if(scheme==='medical-review')d.coachScreen='review';
    save();show('journey');
   }""",scheme)
   assert page.evaluate("stridePlannedRecovery(d.program,d.program.completed)")
   before=snapshot();disk=data()
   page.locator('#app button[onclick="strideUpcomingSession()"]').click(timeout=6500)
   assert before==snapshot() and disk==data()
   button=page.locator('#strideUpcomingSession[open] [data-stride-pass-recovery]')
   present=button.count()==1
   if scheme=='corrupt-after-preview':
    assert present
    page.evaluate("()=>{d.program.partialSessions='illisible';save()}")
    before=snapshot();disk=data()
   if present:button.click(timeout=6500)
   now=page.evaluate('d.program.completed')
   should_pass=scheme=='valid-empty' or version=='control' and scheme in ['corrupt-before-preview','corrupt-after-preview']
   assert now==(3 if should_pass else 2),(version,scheme,present,now)
   if not should_pass:assert before==snapshot() and disk==data()
   else:
    assert page.evaluate("d.history.length===0 && JSON.stringify(d.program.stridePassedRecovery)==='[2]' && JSON.stringify(d.program.sessions)==='[]' && JSON.stringify(d.program.changes)==='[]'")
   if version=='followup' and scheme in ['corrupt-before-preview','medical-review']:assert not present
   print(json.dumps({'version':version,'case':scheme,'visible':present,'completed':now,'passed':should_pass},ensure_ascii=False),flush=True)
  ctx.close()
 b.close();server.shutdown()


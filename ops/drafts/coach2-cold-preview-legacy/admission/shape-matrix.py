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
newcache='stride-demo-current-v1.0.185-r238-legacy-cold-admission-local-catalogue-5'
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
 d={birthDate:'1984-05-21',gym:g,strideGymConfirmed:true,level:'regular',coachScreen:'none',lastDuration:45,history:[h],settings:{},gymSettings:{[g]:{row:{note:'Repère fictif',values:{0:4}}}},waterLog:{legacy:[{ml:350}]},strideHomeGear:{mat:true},health:[],photos:[],program};
 gyms[g]={present:['bike','press','row','leg','lat','ham','hip','curl','calf','pal'],absent:['hack'],displayName:g};
 profiles={current:'test',items:{test:{name:'Témoin synthétique',data:d}}}; page='home';save();render();
}"""
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=str(bin),args=['--no-sandbox','--no-proxy-server','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1'])
 ctx=b.new_context(viewport={'width':390,'height':844},service_workers='block')
 page=ctx.new_page()
 errors=[]
 page.on('pageerror',lambda e: errors.append(str(e)))
 page.goto(url,wait_until='domcontentloaded')
 def launch():
  page.get_by_role('button',name='C’est parti',exact=False).first.click(timeout=6500)
  page.wait_for_function('!!d.active || !launchingSession',timeout=8500)
  page.wait_for_timeout(170)
 for root in (stock,candidate):
  state['directory']=root
  page.goto(url,wait_until='domcontentloaded')
  print(root.name,flush=True)
  outcomes={}
  for item in [{'m':'sessions_object'},{'m':'sessions_string'},{'m':'changes_string'},{'m':'partial_object'},{'m':'partial_string'},{'phase':1},{'phase':1,'m':'missing'}]:
   errors.clear()
   page.evaluate(fixtures,item)
   snap=page.evaluate('JSON.stringify([d.program,d.history])')
   launch()
   active=page.evaluate('d.active')
   text=page.locator('#launchadvice[open]').all_text_contents()
   result={'mode':item,'open':bool(active),'unchanged':snap==page.evaluate('JSON.stringify([d.program,d.history])'),'warning':text,'errors':errors.copy()}
   outcomes[(item.get('m','normal')+str(item.get('phase',0)))]=result
   print(json.dumps(result,ensure_ascii=False),flush=True)
  blockers=[r for r in outcomes.values() if r['mode'].get('phase',0)==0 and (r['open'] or r['errors'] or not r['warning'] or not r['unchanged'])]
  print('ADMISSION', 'BLOCKED' if blockers else 'PASS', len(blockers),'cold corrupted cases',flush=True)

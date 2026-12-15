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
 for version,directory in [('stock',stock),('candidate',candidate)]:
  state['directory']=directory
  ctx=b.new_context(viewport={'width':390,'height':844},service_workers='block')
  page=ctx.new_page()
  page.goto(url,wait_until='domcontentloaded')
  for case in ['empty-no-history','empty-other-program-only','empty-with-current-journal','dated-session-only','documented-partial-advance']:
   page.evaluate(fixtures,{'phase':1})
   page.evaluate("""kind=>{
    const p=d.program; p.completed=1;
    p.sessions=[];p.changes=[];p.partialSessions=[];
    if(kind==='empty-no-history')d.history=[];
    if(kind==='empty-other-program-only')d.history[0].programId='other-cycle';
    if(kind==='empty-with-current-journal'){d.history[0].programId=p.id;d.history[0].sessionNumber=1;d.history[0].closureKind='finished';}
    if(kind==='dated-session-only'){d.history=[];p.sessions=[{date:'2026-12-10',start:null}];}
    if(kind==='documented-partial-advance'){
     const h=d.history[0];h.programId=p.id;h.sessionNumber=1;h.partial=true;h.progressionAdvanced=true;
     p.partialSessions=[{start:h.start,end:h.end}];p.changes=['Séance partielle : passage à la suite choisi, sans hausse automatique de difficulté.'];
    }
    save();render();
   }""",case)
   before=page.evaluate('JSON.stringify([d.program,d.history])')
   preview=page.evaluate("""()=>{
    const s=strideRouteProgramAt(d.program,d.program.completed,45);
    return {valid:s.valid,keys:s.plan,reason:s.reason||null,issue:typeof strideGymJournalIssue==='function'?strideGymJournalIssue(d.program):null};
   }""")
   assert before==page.evaluate('JSON.stringify([d.program,d.history])')
   page.get_by_role('button',name='C’est parti',exact=False).first.click(timeout=6500)
   page.wait_for_timeout(450)
   actual=page.evaluate("""()=>({active:!!d.active,programIndex:d.program.completed,plannedIndex:d.active?.sessionNumber??null,historical:d.history.length,
     gate:typeof strideGymJournalIssue==='function'?strideGymJournalIssue(d.program):null,plan:d.active?.plan||null})""")
   alert=page.locator('dialog[open]').all_text_contents()
   print(json.dumps({'version':version,'case':case,'preview':preview,'actual':actual,'before_retained':before==page.evaluate('JSON.stringify([d.program,d.history])'),'alert':alert},ensure_ascii=False),flush=True)
  ctx.close()
 b.close();server.shutdown()


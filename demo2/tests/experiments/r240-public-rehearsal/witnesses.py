"""Same-origin Pages r238 -> loopback variant -> exact r238; actual offline active workout."""
from playwright.sync_api import sync_playwright
from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
import sys,threading,json,hashlib
stock,candidate,binary=map(Path,sys.argv[1:4])
state={'directory':stock,'network':True}
class Handler(SimpleHTTPRequestHandler):
 def __init__(self,*args,**kwargs):super().__init__(*args,directory=str(state['directory']),**kwargs)
 def do_GET(self):
  if not state['network']:
   self.close_connection=True
   return
  super().do_GET()
 def log_message(self,*args):pass
 def end_headers(self):
  self.send_header('Cache-Control','no-store')
  self.send_header('Content-Security-Policy',"connect-src 'self'")
  super().end_headers()
server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=server.serve_forever,daemon=True).start()
host='localhost'
origin=f'http://{host}:{server.server_port}'
url=origin+'/'
stock_cache='stride-demo-current-v1.0.186-r239-catalogue-5'
candidate_cache='stride-demo-current-v1.0.187-r240-catalogue-5'
digest=lambda path: hashlib.sha256(path.read_bytes()).hexdigest()
cache_hash="""async key=>{const cache=await caches.open(key);const r=await cache.match('./index.html');const b=await crypto.subtle.digest('SHA-256',await r.arrayBuffer());return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}"""
reports=[]

def verify_cache(folder,key):
 page.wait_for_function("key=>caches.keys().then(keys=>keys.includes(key))",arg=key,timeout=20000)
 value=page.evaluate(cache_hash,key)
 assert value==digest(folder/'index.html'),(folder,key,value,digest(folder/'index.html'))
 active=page.evaluate('caches.keys()').copy()
 assert key in active,active
 return active


seed="""(mode)=>{let now=Date.now(),x={birthDate:'1984-05-21',gym:'Salle fictive',strideGymConfirmed:true,strideGoalsConfirmed:true,
level:'regular',strideResistanceExperience:'familiar',coachScreen:'none',lastDuration:45,history:[],settings:{},health:[],photos:[],readiness:[],program:
{id:'salle-test',name:'Cycle témoin',gym:'Salle fictive',started:now-7*864e5,completed:0,total:24,sessions:[],partialSessions:[],changes:[],weeks:8,frequency:3,focus:'balanced',secondary:[],strideWeekdays:[1,3,5]}};
 const p=x.program;gyms[x.gym]={present:['bike','press','lat','row','leg','pec','shoulder','ham','hip','tri','curl','pal','calf','dead'],absent:[]};d=x;
 profiles={current:'test',items:{test:{name:'Témoin synthétique',data:d}}};
 if(mode==='genuinely empty lists absent'){delete p.sessions;delete p.changes;}
 if(mode==='prior activity outside cycle'){
  x.history.push({programId:p.id,sessionNumber:1,once:true,gym:x.gym,start:now-10*864e5,end:now-10*864e5+120000,logs:[{k:'bike',status:'complete',durationSeconds:120}]});
 }
 if(mode==='unrelated past course'){
  x.history.push({programId:'programme-fictif-archive',sessionNumber:3,closureKind:'finished',gym:x.gym,start:now-10*864e5,end:now-10*864e5+120000,logs:[{k:'bike',status:'complete',durationSeconds:120}]});
 }
 if(mode==='attempt at zero without memory'){
  delete p.sessions;
  x.history.push({programId:p.id,sessionNumber:1,partial:true,closureKind:'interrupted',gym:x.gym,start:now-10*864e5,end:now-10*864e5+120000,logs:[{k:'bike',status:'complete',durationSeconds:120}]});
 }
 if(mode==='unreadable memory'){p.completed=1;delete p.sessions;}
 if(mode==='established date-only legacy'){
  p.completed=2;p.sessions=[{date:'2026-03-16'},{date:'2026-03-18'}];p.changes=['Texte hérité'];p.strideWeekStrategy='full-paired';
 }
 if(mode==='planned recovery pass'){
  x.level='beginner';x.strideResistanceExperience='new';p.frequency=5;p.total=40;p.strideWeekdays=[1,2,3,5,6];p.strideWeekStrategy='gym-lifting-intro';
  p.completed=weekKinds(p).indexOf('recovery');
  if(p.completed<0)throw Error('Missing fixture recovery');
 }
 page='home';save();render();
}"""
cases=['genuinely empty lists absent','prior activity outside cycle','unrelated past course','attempt at zero without memory','unreadable memory','established date-only legacy','planned recovery pass']
snapshot='()=>JSON.stringify([d.program,d.history,d.active])'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=str(binary.resolve()),args=['--no-sandbox','--no-proxy-server','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1'])
 for label,folder in [('stock',stock),('candidate',candidate)]:
  state['directory']=folder
  for case in cases:
   ctx=b.new_context(viewport={'width':390,'height':844},timezone_id='Europe/Paris',service_workers='allow')
   page=ctx.new_page()
   page.goto(url,wait_until='domcontentloaded')
   page.wait_for_function('!!navigator.serviceWorker.controller',timeout=20000)
   assert page.evaluate('location.hostname')==host and page.evaluate('isSecureContext')
   assert page.evaluate(cache_hash,candidate_cache if label=='candidate' else stock_cache)==digest(folder/'index.html')
   page.evaluate(seed,case)
   old=page.evaluate(snapshot)
   memory=page.evaluate("JSON.stringify([d.program.id,d.program.completed,Object.hasOwn(d.program,'sessions'),d.program.sessions,Object.hasOwn(d.program,'changes'),d.program.changes,d.history])")
   page.evaluate("show('journey')")
   page.locator('button[onclick="strideUpcomingSession()"]').click()
   page.locator('#strideUpcomingSession[open]').wait_for(timeout=10000)
   assert page.evaluate(snapshot)==old
   if case=='planned recovery pass':
    cursor=page.evaluate('d.program.completed')
    memory=page.evaluate("JSON.stringify([d.history,d.program.sessions,d.program.changes])")
    page.locator('[data-stride-pass-recovery]').click()
    assert page.evaluate('d.program.completed')==cursor+1
    assert page.evaluate('d.program.stridePassedRecovery')==[cursor]
    assert page.evaluate("JSON.stringify([d.history,d.program.sessions,d.program.changes])")==memory
    assert page.evaluate('!d.active && !d.program.strideColdFullBodyV1')
    reports.append({'build':label,'case':case,'advanced':True,'wroteWorkoutOrJournal':False})
   else:
    page.locator('#strideUpcomingSession[open]').evaluate("(d)=>d.close()")
    page.evaluate("show('home')")
    page.get_by_role('button',name='C’est parti',exact=False).first.click()
    if case in ('unreadable memory','attempt at zero without memory'):
     page.locator('#launchadvice[open]').wait_for(timeout=10000)
     assert 'incomplet' in page.locator('#launchadvice[open]').text_content()
     assert page.evaluate(snapshot)==old
     reports.append({'build':label,'case':case,'launched':False,'stateUnchanged':True})
    else:
     page.wait_for_function('!!d.active',timeout=10000)
     marked=page.evaluate('!!d.program.strideColdFullBodyV1')
     assert marked==(label=='candidate' and case in cases[:3]),(label,case,marked)
     assert page.evaluate('d.active.programId===d.program.id')
     assert page.evaluate("JSON.stringify([d.program.id,d.program.completed,Object.hasOwn(d.program,'sessions'),d.program.sessions,Object.hasOwn(d.program,'changes'),d.program.changes,d.history])")==memory
     active=page.evaluate("({plan:d.active.plan,prescription:d.active.prescription,journal:d.history,progress:d.program.completed})")
     reports.append({'build':label,'case':case,'launched':True,'marked':marked,'sameCycleAndMemory':True,'active':active})
   ctx.close()
 print(json.dumps(reports,indent=2))
 b.close()
server.shutdown()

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
 ctx=b.new_context(viewport={'width':390,'height':844},service_workers='allow')
 page=ctx.new_page()
 errors=[]
 page.on('pageerror',lambda e: errors.append(str(e)))
 page.goto(url,wait_until='domcontentloaded')
 page.wait_for_function('!!navigator.serviceWorker.controller',timeout=20000)
 assert oldcache in page.evaluate('caches.keys()')
 def launch():
  page.get_by_role('button',name='C’est parti',exact=False).first.click(timeout=6500)
  page.wait_for_function('!!d.active || !launchingSession',timeout=8500)
  page.wait_for_timeout(170)
 def swap(root,cache,other,cold):
  state['network']=True
  ctx.set_offline(False)
  page.evaluate("""()=>{window.swChanges=0;
   navigator.serviceWorker.addEventListener('controllerchange',()=>++window.swChanges,{once:true});}""")
  state['directory']=root
  page.evaluate("(async()=>{const reg=await navigator.serviceWorker.getRegistration(); await reg.update()})()")
  page.wait_for_function('window.swChanges===1',timeout=20000)
  for _ in range(80):
   keys=page.evaluate('caches.keys()')
   if cache in keys and other not in keys:break
   page.wait_for_timeout(250)
  else:raise AssertionError(keys)
  count=len(state['paths'])
  state['network']=False
  ctx.set_offline(True)
  res=page.reload(wait_until='domcontentloaded',timeout=20000)
  assert res.from_service_worker
  assert page.evaluate("fetch('./__uncached_offline_probe__').then(()=>false,()=>true)")
  assert page.evaluate("String(window.strideGymJournalIssue).includes('A missing legacy ordinal')")==cold
  assert len(state['paths'])==count
  # Verify the exact body in the active Cache API, not only a same-version marker.
  sha=page.evaluate("""async cache=>{
    const c=await caches.open(cache),r=await c.match('./index.html');
    return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await r.arrayBuffer()))).map(x=>x.toString(16).padStart(2,'0')).join('');
  }""",cache)
  import hashlib
  assert sha==hashlib.sha256((root/'demo2'/'index.html').read_bytes()).hexdigest()
  assert hashlib.sha256(res.body()).hexdigest()==sha
  sw_sha=hashlib.sha256((root/'demo2'/'sw.js').read_bytes()).hexdigest()
  assert page.evaluate('navigator.serviceWorker.controller.scriptURL')==url+'sw.js'
  print('controller script, served document and cache match; source SW',sw_sha,flush=True)
  print('genuine SW takeover and offline cached HTML',cache,sha,flush=True)
 fields="JSON.stringify([d.program,d.history,d.active,d.gymSettings,d.waterLog,d.strideHomeGear,gyms[d.gym]])"
 page.evaluate(fixtures,{})
 launch()
 assert page.evaluate('!!d.active')
 # Import-shaped fixture only: stock cannot naturally launch this legacy schema.
 page.evaluate("""()=>{
  for(const k of ['sessions','changes','partialSessions'])delete d.program[k];
  save();
 }""")
 original=page.evaluate(fields)
 swap(candidate,newcache,oldcache,True)
 assert original==page.evaluate(fields)
 page.evaluate("()=>show('home')")
 page.get_by_role('button',name='Reprendre',exact=False).first.click(timeout=6500)
 assert original==page.evaluate(fields)
 assert page.evaluate("!Object.hasOwn(d.program,'sessions') && !Object.hasOwn(d.program,'changes')")
 print('legacy active resume and storage unchanged; no backfill',flush=True)
 swap(stock,oldcache,newcache,False)
 assert original==page.evaluate(fields)
 print('exact stock rollback with legacy active and missing fields intact',flush=True)
 swap(candidate,newcache,oldcache,True)
 assert original==page.evaluate(fields)
 page.evaluate("()=>show('train')")
 total=page.evaluate('()=>d.active.plan.reduce((n,k)=>n+exerciseDose(k).sets,0)')
 for i in range(total):
  page.evaluate("""()=>{const a=d.active,k=a.plan[a.i];a.rest=0;render();
  if(strideUsesEffortClock(k)){
   cardio();const shift=(strideEffortSeconds(k)+1)*1000;
   a.cardioTimer.start-=shift;a.cardioTimer.end-=shift;
  }else{
   document.getElementById('kg').value='15'; document.getElementById('reps').value='10';
  }
  log();
  }""")
  assert page.evaluate('d.active.logs.length')==i+1
  assert page.evaluate("!Object.hasOwn(d.program,'sessions') && !Object.hasOwn(d.program,'changes')")
 assert page.evaluate("d.active.logs.every(x=>x.status==='complete')")
 if not page.locator('#feedbackdialog').is_visible():page.evaluate('()=>finish()')
 page.get_by_role('button',name='Enregistrer mon bilan',exact=True).click(timeout=6500)
 page.wait_for_function('!d.active && d.history.length===2 && d.program.completed===1')
 assert page.evaluate('d.program.sessions.length===1 && d.program.changes.length===1')
 assert page.evaluate('d.history[0]')==json.loads(original)[1][0]
 committed=page.evaluate(fields)
 page.evaluate('()=>commitFeedback()')
 assert committed==page.evaluate(fields)
 res=page.reload(wait_until='domcontentloaded',timeout=20000)
 assert res.from_service_worker and committed==page.evaluate(fields)
 print('real offline validation exactly once',total,'logs; previous entry unaffected; candidate offline reload retained new valid entry',flush=True)
 # Isolate cases to test the candidate's actual native launch path.
 outcomes={}
 for item in [{'m':'sessions_object'},{'m':'sessions_string'},{'m':'changes_string'},{'m':'partial_object'},{'m':'partial_string'},
              {'m':'sessions_null'},{'m':'changes_row_object'},{'m':'sessions_row_number'},{'m':'partial_row_null'},
              {'phase':1},{'phase':1,'m':'dateonly'},{'phase':1,'m':'missing'},
              {'phase':1,'m':'sessions_string'},{'phase':1,'m':'partial_string'}]:
  errors.clear()
  page.evaluate(fixtures,item)
  snap=page.evaluate('JSON.stringify([d.program,d.history])')
  page.locator('#duration').select_option('50')
  old_storage=page.evaluate('localStorage.getItem(profileKey)')
  before_minutes=page.evaluate('d.lastDuration')
  launch()
  active=page.evaluate('d.active')
  text=page.locator('#launchadvice[open]').all_text_contents()
  result={'mode':item,'open':bool(active),'unchanged':snap==page.evaluate('JSON.stringify([d.program,d.history])'),
   'storage_unchanged':old_storage==page.evaluate('localStorage.getItem(profileKey)'),
   'minutes_unchanged':page.evaluate('d.lastDuration')==before_minutes,'warning':text,'errors':errors.copy()}
  outcomes[(item.get('m','normal')+str(item.get('phase',0)))]=result
  print(json.dumps(result,ensure_ascii=False),flush=True)
 blockers=[]
 for r in outcomes.values():
  legal=r['mode'].get('phase')==1 and r['mode'].get('m','normal') in ('normal','dateonly')
  if legal:
   if not r['open'] or r['errors'] or not r['unchanged']:blockers.append(r)
  elif r['open'] or r['errors'] or not r['warning'] or not r['unchanged'] or not r['storage_unchanged'] or not r['minutes_unchanged']:blockers.append(r)
 print('ADMISSION', 'BLOCKED' if blockers else 'PASS', len(blockers),'shape/advanced cases among',len(outcomes),flush=True)
 if blockers:raise SystemExit(2)
 # Route the refusal to the real, read-only backup menu; no file selected.
 page.get_by_role('button',name='Sauvegarde et restauration',exact=True).click(timeout=6500)
 assert page.locator('#healthbackup[open]').is_visible()
 assert not page.evaluate('d.active')
 assert page.evaluate("d.program.partialSessions==='legacy corrupted'")
 page.locator('#healthbackup').get_by_role('button',name='Fermer',exact=True).click(timeout=6500)
 # An advanced open workout can resume untouched, but an invalid journal
 # cannot be silently closed. The real Save button must leave it untouched.
 page.evaluate(fixtures,{'phase':1})
 launch()
 assert page.evaluate('!!d.active')
 page.evaluate("()=>{delete d.program.sessions;save();show('home')}")
 before=page.evaluate(fields)
 before_disk=page.evaluate('localStorage.getItem(profileKey)')
 page.get_by_role('button',name='Reprendre',exact=False).first.click(timeout=6500)
 assert before==page.evaluate(fields)
 alerts=[]
 page.on('dialog',lambda a:(alerts.append(a.message),a.accept() if a.type=='confirm' else a.dismiss()))
 page.evaluate('()=>finish()')
 page.get_by_role('button',name='Enregistrer mon bilan',exact=True).click(timeout=6500)
 assert alerts and 'Ta séance reste ouverte' in alerts[-1]
 assert before==page.evaluate(fields) and before_disk==page.evaluate('localStorage.getItem(profileKey)')
 print('actual backup menu exposed without import; advanced open resume preserved; incompatible closure safely refused with export recovery and untouched record',flush=True)
 if blockers: raise SystemExit(2)
 def partial_fixture():
  page.evaluate(fixtures,{'m':'missing'})
  launch()
  page.evaluate("()=>{d.active.i=d.active.plan.indexOf('row');render()}")
  page.locator('#kg').fill('37')
  page.locator('#reps').fill('10')
  page.locator('#strideWorkSetAction').click(timeout=6500)
  page.evaluate("()=>show('home')")
  page.locator('#app button[onclick="stopSession()"]').click(timeout=6500)
  page.get_by_role('button',name='Enregistrer mon bilan',exact=True).click(timeout=6500)
  page.wait_for_function('!d.active && d.history.length===2 && d.history[1].partial===true')
  assert page.evaluate("d.history[1].logs.some(x=>x.k==='row' && x.kg===37 && x.reps===10)")
 def reopen_from_journal():
  page.evaluate("()=>show('history')")
  page.locator('#app button[onclick="sessionDetail(1)"]').click(timeout=6500)
  page.get_by_role('button',name='Reprendre cette séance',exact=True).click(timeout=6500)
 partial_fixture()
 page.evaluate("()=>{delete d.history[1].sessionNumber;save()}")
 assert page.evaluate("journalSessionNumber(d.history[1])===1")
 reopen_from_journal()
 assert page.evaluate("d.active && d.active.logs.some(x=>x.k==='row' && x.kg===37 && x.reps===10) && d.history.length===1 && !Object.hasOwn(d.program,'sessions') && !Object.hasOwn(d.program,'changes')")
 print('real first archived partial resumes from Journal with original 37×10; first-session legacy arrays remain absent',flush=True)
 partial_fixture()
 page.evaluate("()=>{d.program.partialSessions='broken legacy';save()}")
 partial_before=page.evaluate(fields)
 before_disk=page.evaluate('localStorage.getItem(profileKey)')
 reopen_from_journal()
 assert page.locator('#launchadvice[open]').get_by_role('button',name='Sauvegarde et restauration').is_visible()
 assert partial_before==page.evaluate(fields) and before_disk==page.evaluate('localStorage.getItem(profileKey)')
 print('real archived partial with invalid memory remains in Journal unchanged; guided recovery',flush=True)

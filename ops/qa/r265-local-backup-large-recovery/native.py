"""Synthetic isolated native end-to-end r265 fixture. The calendar is simulated; UI and saves are native."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from datetime import datetime,timezone,timedelta
import threading,sys,json,hashlib,os,re
root=Path(sys.argv[1]).resolve(); candidate=Path(sys.argv[2]).resolve(); scenario='gym-lower-pair'
arm=sys.argv[3]
assert arm in ('stock','candidate')
activeRoot=root; cut=False; networkFailed=0
configs={
 'glutes-legs2-loaded':('glutes',['legs'],'light',60,'regular','new',2,2),
 'legs-glutes2-mat':('legs',['glutes'],'mat',45,'beginner','new',0,2),
 'glutes-legs3-poor':('glutes',['legs'],'body',45,'beginner','new',0,3),
 'legs-glutes3-fatigue':('legs',['glutes'],'light',60,'regular','returning',2,3),
 'glutes-legs4-loaded':('glutes',['legs'],'light',60,'regular','new',0,4),
 'legs-glutes4-loaded':('legs',['glutes'],'light',60,'regular','new',0,4),
 'glutes-legs5-box':('glutes',['legs'],'box',60,'regular','new',0,5),
 'glutes-legs4-legacy':('glutes',['legs'],'light',60,'regular','new',0,4),
 'gym-lower-pair':('glutes',['legs'],'gym',30,'regular','new',0,4),
 'pecs-dos4':('chest',['back'],'light',60,'regular','new',0,4),
 'useful-dose3':('glutes',['upper'],'light',60,'regular','new',2,3),
 'multi4':('upper',['legs','back'],'light',60,'regular','new',0,4),
}
focus,secondary,mode,lt,level,experience,sportfreq,freq=configs[scenario]
A='Maison';B='Maison'
class Handler(SimpleHTTPRequestHandler):
 def __init__(self,*a,**kw):super().__init__(*a,directory=str(activeRoot),**kw)
 def end_headers(self):
  self.send_header('Cache-Control','no-store');super().end_headers()
 def do_GET(self):
  global networkFailed
  if cut:
   networkFailed+=1;self.close_connection=True;return
  super().do_GET()
 def log_message(self,*a):pass
srv=ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=srv.serve_forever,daemon=True).start()
origin=f'http://127.0.0.1:{srv.server_port}/'
t0=datetime(2026,1,5,18,tzinfo=timezone.utc)
rest='button[onclick="strideFinishExerciseRest(d.active)"]'
def date(page,day):page.clock.set_fixed_time(t0+timedelta(days=day))
def advance(page,ms):page.clock.set_fixed_time(datetime.fromtimestamp(ms/1000,timezone.utc))
def identity(page):return page.evaluate('JSON.stringify([d.program.id,d.program.focus,d.program.secondary,d.program.frequency,d.program.weeks])')
def history(page):return page.evaluate('JSON.stringify(d.history)')
def prep(page,owner='synthetic',first=True):
 if first:
  pass # native dialogs are handled by the writer fixture
  page.goto(origin,wait_until='domcontentloaded')
 date(page,0)
 page.evaluate("""({mode,lt,experience,owner,first})=>{
 d={gym:mode==='gym'?'QA':strideHome,birthDate:'1994-07-01',strideGymConfirmed:true,strideGoalsConfirmed:false,
  strideHomeGear:['light','box'].includes(mode)?{items:['mat','dumbbells','bench','kettlebell',...(mode==='box'?['box']:[])],details:{dumbbells:[5],kettlebell:[6]}}:mode==='band'?{items:['mat','bands'],details:{}}:mode==='mat'?{items:['mat'],details:{}}:{items:[],details:{}},
  homeMode:'classic',lastDuration:lt,level:'regular',strideResistanceExperience:experience,coachScreen:'none',history:[],health:[],photos:[],readiness:[],settings:{}};
 profiles={current:owner,items:{...(first?{}:profiles.items),[owner]:{name:'Témoin fictif '+owner,data:d}}};gyms=mode==='gym'?{QA:{present:['press','row','leg','lat','ham','hip','shoulder','curl','legext'],absent:[]}}:{}; show('home');save();goalEditor(true);
 }""",{'mode':mode,'lt':lt,'experience':experience,'owner':owner,'first':first})
 dlg=page.locator('#goaldialog[open]');dlg.wait_for()
 for sel,value in [('#focus',focus),('#level',level),('#preferredfreq',str(freq)),('#sportfreq',str(sportfreq))]:
  dlg.locator(sel).select_option(value)
 for value in secondary:dlg.locator('#secondaryPicker').select_option(value)
 if sportfreq:dlg.locator('#sports').fill('Handball et course à pied')
 pick=dlg.locator('#strideIntakeDuration')
 if pick.count() and pick.is_visible():pick.select_option(str(lt))
 dlg.locator('button[onclick="saveGoals()"]').click()
 page.wait_for_function('!!d.program')
 if page.locator('#duration').input_value()!=str(lt):page.locator('#duration').select_option(str(lt))
 assert page.evaluate("""({focus,secondary,sportfreq,level,freq})=>
  d.program.focus===focus && JSON.stringify(d.program.secondary)===JSON.stringify(secondary) &&
  d.program.frequency===freq && d.program.completed===0 && d.program.sportFrequency===sportfreq && d.level===level""",{'focus':focus,'secondary':secondary,'sportfreq':sportfreq,'level':level,'freq':freq})
def add_fatigue(page):
 page.evaluate('readinessDialog(false)')
 pane=page.locator('#readydialog[open]')
 pane.locator('#readyenergy').select_option('low')
 pane.locator('#readystress').select_option('high')
 pane.locator('#readysymptoms').select_option('no')
 pane.get_by_role('button',name='Enregistrer',exact=True).click()
 assert page.evaluate("readinessState().level==='low'")
def planned(page,idx):
 p=datetime.fromisoformat('2026-01-05T18:00:00+00:00')
 before=page.evaluate('JSON.stringify([d.program,d.history,d.active])')
 page.evaluate("show('journey')")
 page.locator('button[onclick="strideUpcomingSession()"]').click()
 dlg=page.locator('#strideUpcomingSession[open]');dlg.wait_for()
 assert before==page.evaluate('JSON.stringify([d.program,d.history,d.active])')
 target=page.evaluate('strideRouteTarget()')
 displayed=dlg.locator('.stride-route-preview-row').all_inner_texts()
 gap=dlg.locator('[data-stride-home-role-gap]').all_inner_texts()
 warnings=dlg.locator('p').all_inner_texts()
 warnings=[s for s in warnings if re.search(r'tirage|directement|inventaire|estim',s,re.I)][:14]
 desired=page.evaluate("""n=>{const p=d.program;const raw=strideRouteProgramAt(p,p.completed,n);const ordinary=strideQaOrdinaryChoice(raw,n,p);const v=ordinary?strideRouteOrdered(ordinary,strideRouteProgramKey(p,n),strideRouteFull(ordinary)):raw;return {plan:v.plan,details:v.details,rawPlan:raw.plan,ordinary:!!ordinary,estimate:strideEstimateTarget(v,n).planned};}""",target)
 dlg.evaluate('(x)=>x.close()')
 page.evaluate("show('home')")
 launch_target=page.locator('#duration').input_value()
 assert int(launch_target)==target==lt,(launch_target,target,lt)
 page.get_by_role('button',name='C’est parti',exact=False).first.click()
 advisory=None
 if not page.evaluate('!!d.active'):
  page.wait_for_function("!!d.active || !!document.querySelector('dialog[open]')")
  if not page.evaluate('!!d.active'):
   dlg=page.locator('dialog[open]').last
   advisory=dlg.inner_text()
   actions=dlg.locator('button').all_inner_texts()
   print('RECOVERY',advisory,actions,flush=True)
   choices=dlg.locator('[data-stride-ordinary-launch]')
   if not choices.count():choices=dlg.get_by_role('button',name=re.compile('maintenir ma séance|séance habituelle|séance normale|séance prévue|continuer quand même|démarrer le renforcement adapté',re.I))
   assert choices.count(),(idx,advisory,actions)
   choices.first.click()
 page.wait_for_function('!!d.active')
 seen=page.evaluate("""()=>({plan:d.active.plan,details:d.active.prescription,gym:gymName(),coach:d.active.coachRevision,pt:cyclePhase(d.program,d.program.completed),unsafe:d.active.plan.filter(k=>!safeAvailable(k)),roles:Object.fromEntries(d.active.plan.map(k=>[k,muscleFor(k)]))})""")
 seen['preview']={'plan':desired['plan'],'rawPlan':desired['rawPlan'],'displayed':displayed,'ordinary':desired['ordinary'],'exact':desired['plan']==seen['plan'] and desired['details']==seen['details']}
 print(json.dumps({'observation':'preview','i':page.evaluate('d.program.completed'),'venue':seen['gym'],'target':target,'actual':seen['plan'],'preview':seen['preview'],'recovery':advisory},ensure_ascii=False),flush=True)
 assert not seen['unsafe'],seen
 seen['advisory']=advisory;seen['gap']=gap;seen['warnings']=warnings;seen['estimate']=desired['estimate']
 return seen
def complete(page,idx):
 prefills={}; skipped=[]; resumed=False
 for attempt in range(125):
  st=page.evaluate("""()=>({now:Date.now(),i:d.active.i,s:d.active.s,n:d.active.plan.length,rest:d.active.rest,k:d.active.plan[d.active.i],timed:!!document.querySelector('#strideCardioAction')})""")
  if st['i']>=st['n']:break
  if st['rest']:
   advance(page,max(st['rest'],st['now'])+1000)
   if page.evaluate('!!d.active.rest'):page.locator(rest).click()
   continue
  if idx%2==0 and st['k']=='strideCool':
   opt=page.get_by_role('button',name='Passer cette phase')
   assert opt.count()==1;opt.click();skipped.append(st['k']);continue
  if st['timed']:
   btn=page.locator('#strideCardioAction');btn.click()
   end=page.evaluate('d.active.cardioTimer.end')
   advance(page,end+1000);page.evaluate("strideUpdateCardioAction()");btn.click();continue
  k=st['k'];kg=page.locator('#kg')
  load=0 if mode not in ('light','box','gym') or k.startswith('stride') or k in ['glutebridge','pushup','pushupknee','bird','stepup'] else 5
  if not st['s'] and k not in prefills:
   value=kg.input_value()
   if value:assert float(value)<=load,(idx,k,value,load)
   prefills[k]=value
  kg.fill(str(load));page.locator('#reps').fill('10');page.locator('#strideWorkSetAction').click()
  if idx in (3,6) and not resumed:
   before=page.evaluate("JSON.stringify([d.active.plan,d.active.prescription,d.active.logs])")
   page.reload(wait_until='domcontentloaded')
   assert before==page.evaluate("JSON.stringify([d.active.plan,d.active.prescription,d.active.logs])")
   page.get_by_role('button',name=re.compile(r'^Reprendre\s*→$')).click()
   resumed=True
 assert page.evaluate('d.active.i>=d.active.plan.length')
 page.locator('button[onclick="finish()"]').click()
 page.get_by_role('button',name='Enregistrer mon bilan').click()
 page.wait_for_function('!d.active')
 return prefills,skipped,resumed
import re
def key_of(folder): return re.search("const C='([^']+)'",(folder/'sw.js').read_text()).group(1)
def snap(page): return page.evaluate("JSON.stringify([d.program,d.history,d.active])")
def disk(page): return page.evaluate("localStorage.getItem(profileKey)")
def sha(folder): return hashlib.sha256((folder/'index.html').read_bytes()).hexdigest()
def one_set(page):
 for attempt in range(10):
  st=page.evaluate("""()=>({now:Date.now(),i:d.active.i,s:d.active.s,n:d.active.plan.length,rest:d.active.rest,k:d.active.plan[d.active.i],timed:!!document.querySelector('#strideCardioAction')})""")
  if st['rest']:
   advance(page,max(st['rest'],st['now'])+1000)
   if page.evaluate('!!d.active.rest'):page.locator(rest).click()
  elif st['timed']:
   btn=page.locator('#strideCardioAction');btn.click()
   end=page.evaluate('d.active.cardioTimer.end')
   advance(page,end+1000);page.evaluate("strideUpdateCardioAction()");btn.click()
  else:
   page.locator('#kg').fill('0');page.locator('#reps').fill('10');page.locator('#strideWorkSetAction').click();return st['k']
 raise RuntimeError('No real work set')
def practice_resume(page):
 page.get_by_role('button',name=re.compile(r'^Reprendre\s*→$')).click()
def backup_dlg(page):
 old=page.locator('#healthbackup[open]')
 if old.count():return old
 page.locator('nav [data-route="home"]').click()
 page.locator('button[onclick="routeMenu()"]').click()
 page.get_by_role('button',name='Sauvegarde et restauration',exact=True).click()
 dlg=page.locator('#healthbackup[open]');dlg.wait_for();return dlg
def read_file(page,dlg,val):
 with page.expect_file_chooser() as wait:
  dlg.get_by_role('button',name='Restaurer une sauvegarde').click()
 files=[] if val is None else {'name':'sauvegarde-fictive.json','mimeType':'application/json','buffer':json.dumps(val).encode()}
 wait.value.set_files(files)
 page.wait_for_function("!document.getElementById('restorefile')?.value")
def state(page):return page.evaluate("JSON.stringify([profiles,d])")
def install_faults(page):
 page.evaluate("""()=>{
  const raw=Storage.prototype.setItem, make=URL.createObjectURL;
  window.qaFault={key:null,url:false,write:0,downloads:0,blocked:0};
  Storage.prototype.setItem=function(k,v){
   if(this===localStorage&&k===profileKey){qaFault.write++;if(qaFault.key){qaFault.blocked++;throw new DOMException('Refus QA',qaFault.key)}}
   return raw.call(this,k,v);
  };
  URL.createObjectURL=function(b){qaFault.downloads++;if(qaFault.url)throw new DOMException('Blob local indisponible QA','QuotaExceededError');return make.call(URL,b)}
 }""")
def real_download(page,dlg,label,confirm_all=False):
 with page.expect_download() as obs:
  dlg.get_by_role('button',name=label,exact=True).click()
 dl=obs.value
 assert dl.failure() is None and dl.suggested_filename.endswith('.json')
 return json.loads(dl.path().read_bytes())

def worker_state(page,folder):
 k=key_of(folder)
 assert k.startswith('coach-demo2-qa-backup-'),k
 page.wait_for_function("""async k=>{const r=await navigator.serviceWorker.getRegistration();
 return r?.active?.state==='activated'&&navigator.serviceWorker.controller?.state==='activated'&&
 !r.installing&&!r.waiting&&JSON.stringify((await caches.keys()).filter(x=>x.startsWith('coach-demo2-')))===JSON.stringify([k]);}""",arg=k)

def offline_load(page,folder,query):
 anchor=page.evaluate('Date.now()')
 res=page.goto(origin+'?qa_cache_probe='+query,wait_until='domcontentloaded')
 assert res.from_service_worker
 assert hashlib.sha256(res.body()).hexdigest()==sha(folder)
 advance(page,anchor)
 worker_state(page,folder)

def flip(page,folder,retirement):
 global activeRoot,cut
 cut=False;ctx.set_offline(False)
 saved=snap(page);raw=disk(page);activeRoot=folder
 served=page.request.get(origin+'sw.js').body()
 assert hashlib.sha256(served).digest()==hashlib.sha256((folder/'sw.js').read_bytes()).digest()
 page.evaluate("async ()=>{window.previousWorker=navigator.serviceWorker.controller;const r=await navigator.serviceWorker.getRegistration();await r.update()}")
 page.wait_for_function("navigator.serviceWorker.controller!==window.previousWorker&&window.previousWorker.state==='redundant'")
 worker_state(page,folder)
 retirement.append({'retired':'redundant','active':key_of(folder),'workerSHA':hashlib.sha256(served).hexdigest(),'htmlSHA':sha(folder)})
 assert snap(page)==saved and disk(page)==raw
 cut=True
 assert not page.evaluate("fetch('/qa-sentinel-uncached').then(()=>true,()=>false)")
 ctx.set_offline(True)

def neighbor(page):
 return page.evaluate("JSON.stringify(profiles.items.neighbor)")

# Shell uses only downloaded local files; native application requests cannot reach outside the test origin.
def big_history(page):
 return page.evaluate("""()=>{
  const template=d.history[0], interval=2.6*86400000, base=template.end-1090*86400000;
  const prefix=Array.from({length:410},(_,i)=>{
   const at=Math.floor(base+i*interval);
   return {...structuredClone(template),programId:'cycle-fictif-'+Math.floor(i/24),sessionNumber:i%24+1,programNumber:i%24+1,start:at-55*60000,end:at,
    logs:template.logs.map((z,j)=>({...z,date:at-60000*(template.logs.length-j)}))};
  });
  d.history=[...prefix,d.history[0]];
  d.health=Array.from({length:145},(_,i)=>({date:base+i*7*86400000,weight:77+i%4,waist:83+i%5,hips:97+i%4}));
  d.readiness=Array.from({length:48},(_,i)=>({day:new Date(base+i*15*86400000).toISOString().slice(0,10),sleep:8,sleepQuality:'good',stress:'low',energy:'normal',soreness:'none',symptoms:'no'}));
  // Tiny synthetic image, never a real profile photo or uploaded content.
  const pixel='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jhosAAAAASUVORK5CYII=';
  d.photos=Array.from({length:17},(_,i)=>({date:'Fictif '+i,data:pixel}));
  profiles.items.neighbor={name:'Fictif secondaire',data:{gym:'QA',birthDate:'1998-07-14',strideGymConfirmed:true,history:prefix.slice(0,18).map(h=>({...structuredClone(h),programId:'autre-cycle'})),health:[{date:base,weight:66,waist:74}],photos:[{date:'Fictif voisin',data:pixel}],settings:{},active:null}};
  save();
  return {entries:d.history.length,sets:d.history.reduce((n,h)=>n+h.logs.length,0),from:d.history[0].start,to:template.end,photos:d.photos.length};
 }""")
def fill_real_quota(page):
 return page.evaluate("""()=>{let lo=0,hi=7*1024*1024,refused=null;
  while(hi-lo>2048){
   const n=Math.floor((lo+hi)/2);
   try{localStorage.setItem('qa-filler','x'.repeat(n));lo=n}
   catch(e){if(e.name!=='QuotaExceededError')throw e;refused=e.name;hi=n}
  }
  const actual=localStorage.getItem('qa-filler')?.length||0
  return {actual,refused,marginBound:hi-lo,stored:localStorage.getItem(profileKey).length};
 }""")
def assert_profiles_exact(page,snap0,disk0):
 assert disk(page)==disk0 and snap(page)==snap0
def find_app_backup(page):return backup_dlg(page)
def send_file_bytes(page,dlg,body):
 with page.expect_file_chooser() as c:dlg.get_by_role('button',name='Restaurer une sauvegarde',exact=True).click()
 c.value.set_files({'name':'sauvegarde-fictive-verifiee.json','mimeType':'application/json','buffer':body})
 page.wait_for_function("!document.getElementById('restorefile')?.value")
def native_down(page,dlg,label):
 with page.expect_download() as sig:dlg.get_by_role('button',name=label,exact=True).click()
 dl=sig.value
 assert dl.failure() is None and dl.suggested_filename.endswith('.json')
 return dl.path().read_bytes()
try:
 with sync_playwright() as pw:
  activeRoot=root if arm=='stock' else candidate
  b=pw.chromium.launch(executable_path=os.environ['STRIDE_CHROMIUM'],args=['--no-sandbox','--no-proxy-server','--disable-dev-shm-usage','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
  ctx=b.new_context(timezone_id='Europe/Paris',viewport={'width':390,'height':844},accept_downloads=True)
  page=ctx.new_page();page.set_default_timeout(12000)
  notes=[];refuse=[False];errors=[]
  def dialogs(x):
   notes.append((x.type,x.message))
   if x.type=='confirm' and refuse[0]:x.dismiss()
   else:x.accept()
  page.on('dialog',dialogs)
  page.on('pageerror',lambda e:errors.append(str(e)))
  prep(page)
  planned(page,0);complete(page,0)
  sample=big_history(page)
  assert sample['entries']==411 and sample['sets']>=1600 and (sample['to']-sample['from'])/86400000>=1090,sample
  other=neighbor(page)
  date(page,2);planned(page,1);first=one_set(page)
  snap_active=snap(page);disk_before= disk(page)
  worker_state(page,activeRoot)
  # Download both kinds natively with true browser handoff, never upload.
  cut=True
  assert not page.evaluate("fetch('/qa-sentinel-uncached').then(()=>true,()=>false)")
  ctx.set_offline(True)
  offline_load(page,activeRoot,'source-active')
  assert disk(page)==disk_before and snap(page)==snap_active
  dlg=find_app_backup(page)
  multi_bytes=native_down(page,dlg,'Exporter tous les profils')
  single_bytes=native_down(page,dlg,'Exporter le profil actif')
  both=json.loads(multi_bytes);one=json.loads(single_bytes)
  assert len(both['items'])==2
  firstrow=next(x for x in both['items'] if x['name']=='Témoin fictif synthetic')
  neighborrow=next(x for x in both['items'] if x['name']=='Fictif secondaire')
  assert one['data']==firstrow['data'] and one['data']['active']['logs'][-1]['k']==first
  assert one['data']['history']==json.loads(snap_active)[1] and len(one['data']['photos'])==17
  assert neighborrow['data']==json.loads(other)['data']
  assert len(multi_bytes)>350000 and len(single_bytes)>350000,(len(multi_bytes),len(single_bytes))
  assert disk(page)==disk_before
  dlg.get_by_role('button',name='Fermer',exact=True).click()
  practice_resume(page);complete(page,1)
  after_close=snap(page);before_import=disk(page)
  assert page.evaluate('d.program.completed===2 && d.history.length===412')
  dlg=find_app_backup(page)
  read_file(page,dlg,None)
  assert_profiles_exact(page,after_close,before_import)
  idx=len(notes);refuse[0]=True
  send_file_bytes(page,dlg,multi_bytes)
  refuse[0]=False
  assert any(k=='confirm' for k,_ in notes[idx:])
  assert_profiles_exact(page,after_close,before_import)
  incomplete=json.loads(multi_bytes);del incomplete['items'][1]['data']['history'];idx=len(notes)
  send_file_bytes(page,dlg,json.dumps(incomplete,ensure_ascii=False).encode())
  assert any(k=='alert' and 'incompatible' in m for k,m in notes[idx:]),notes[idx:]
  assert_profiles_exact(page,after_close,before_import)
  quota=fill_real_quota(page)
  assert quota['refused']=='QuotaExceededError' and quota['actual']>0 and quota['marginBound']<2049,quota
  idx=len(notes)
  # Same multi-profile file, now a genuine browser quota rejection on commit.
  send_file_bytes(page,dlg,multi_bytes)
  qmsg=notes[idx:]
  assert any(k=='alert' and 'Stockage plein' in m for k,m in qmsg),qmsg
  assert_profiles_exact(page,after_close,before_import)
  # While storage is still saturated a download remains possible, without false positives.
  while_full=native_down(page,dlg,'Exporter le profil actif')
  assert json.loads(while_full)['data']['history']==json.loads(after_close)[1]
  page.evaluate("localStorage.removeItem('qa-filler')")
  # A separate policy/storage error is simulated only on the backup commit key.
  install_faults(page)
  page.evaluate("qaFault.key='SecurityError'")
  idx=len(notes)
  send_file_bytes(page,dlg,multi_bytes)
  security_alerts=[m for kind,m in notes[idx:] if kind=='alert']
  expected='Stockage indisponible' if arm=='candidate' else 'Sauvegarde incompatible'
  assert len(security_alerts)==1 and expected in security_alerts[0] and page.evaluate('qaFault.blocked')==1,security_alerts
  assert_profiles_exact(page,after_close,before_import)
  page.evaluate('qaFault.key=null')
  send_file_bytes(page,dlg,multi_bytes)
  assert page.evaluate('Object.keys(profiles.items).length')==4
  all_after=json.loads(disk(page));serialized_before=json.loads(before_import)
  assert all_after['current']==serialized_before['current']
  assert all(all_after['items'][k]==v for k,v in serialized_before['items'].items())
  newcomer=next(k for k,v in all_after['items'].items() if k not in serialized_before['items'] and v['name']=='Témoin fictif synthetic')
  restored=all_after['items'][newcomer]['data']
  assert restored==one['data']
  clone=next(v['data'] for k,v in all_after['items'].items() if k not in serialized_before['items'] and v['name']=='Fictif secondaire')
  assert clone==neighborrow['data']
  # Local native profile picker; a separately named fixture remains unchanged.
  page.evaluate('profilePicker()')
  choose=page.get_by_role('button',name=re.compile(r'Témoin fictif synthetic'))
  assert choose.count()==2,[x for x in page.get_by_role('button').all_inner_texts() if 'fictif' in x.lower()]
  choose.last.click()
  page.wait_for_function('x=>profiles.current===x',arg=newcomer)
  assert snap(page)==snap_active
  save_exact=disk(page)
  offline_load(page,activeRoot,'large-restore')
  assert disk(page)==save_exact and snap(page)==snap_active
  practice_resume(page);complete(page,1)
  assert page.evaluate('d.program.completed===2 && d.history.length===412')
  assert page.evaluate('d.history.filter(h=>h.programId===d.program.id && h.sessionNumber===2).length')==1
  result=json.loads(disk(page))
  assert all(result['items'][k]==v for k,v in serialized_before['items'].items()) and neighbor(page)==other
  assert not errors,errors
  print(json.dumps({'arm':arm,'measurements':sample,'localDownloadBytes':[len(single_bytes),len(multi_bytes)],'actualQuota':quota,'quotaAlerts':qmsg,'securityAlerts':security_alerts,'chooserCanceled':True,'confirmationCanceled':True,'copyCount':len(result['items'])-len(serialized_before['items']),'realJournal':412,'currentCycleClosures':2,'duplicateSession':False,'networkDrops':networkFailed,'firstSetPreserved':first},ensure_ascii=False),flush=True)
  ctx.close();b.close()
finally:srv.shutdown()

"""Synthetic isolated native end-to-end r265 fixture. The calendar is simulated; UI and saves are native."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from datetime import datetime,timezone,timedelta
import threading,sys,json,hashlib,os,re,socket
from urllib.request import urlopen
from uuid import uuid4
root=Path(sys.argv[1]).resolve(); trial='paired'
activeRoot=root; candidate=Path(sys.argv[2]).resolve(); cut=False; networkFailed=0
name={0:'dimanche',1:'lundi',2:'mardi',3:'mercredi',4:'jeudi',5:'vendredi',6:'samedi'}
class Handler(SimpleHTTPRequestHandler):
 def __init__(self,*a,**kw):super().__init__(*a,directory=str(activeRoot),**kw)
 def end_headers(self):
  self.send_header('Cache-Control','no-store');super().end_headers()
 def do_GET(self):
  global networkFailed
  if cut:
   networkFailed+=1;self.connection.shutdown(socket.SHUT_RDWR);self.connection.close();return
  if 'If-Modified-Since' in self.headers:del self.headers['If-Modified-Since']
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
  page.on('dialog',lambda dialog:dialog.accept())
  page.goto(origin,wait_until='domcontentloaded')
 date(page,0)
 page.evaluate("""({mode,lt,experience,level,owner,first})=>{
 d={gym:mode==='gym'?'QA':strideHome,birthDate:'1994-07-01',strideGymConfirmed:true,strideGoalsConfirmed:false,
  strideHomeGear:['light','box'].includes(mode)?{items:['mat','dumbbells','bench','kettlebell',...(mode==='box'?['box']:[])],details:{dumbbells:[5],kettlebell:[6]}}:mode==='band'?{items:['mat','bands'],details:{}}:mode==='dbonly'?{items:['mat','dumbbells'],details:{dumbbells:[5]}}:mode==='trx'?{items:['mat','trx'],details:{}}:mode==='mat'?{items:['mat'],details:{}}:{items:[],details:{}},
  homeMode:'classic',lastDuration:lt,level:level,strideResistanceExperience:experience,coachScreen:'none',history:[],health:[],photos:[],readiness:[],settings:{}};
 profiles={current:owner,items:{...(first?{}:profiles.items),[owner]:{name:'Témoin fictif '+owner,data:d}}};gyms=mode==='gym'?{QA:{present:Object.keys(E).filter(k=>!k.startsWith('strideVid_')),absent:[]}}:{}; show('home');save();goalEditor(true);
 }""",{'mode':mode,'lt':lt,'experience':experience,'level':level,'owner':owner,'first':first})
 dlg=page.locator('#goaldialog[open]');dlg.wait_for()
 for sel,value in [('#focus',focus),('#level',level),('#preferredfreq',str(freq))]:
  dlg.locator(sel).select_option(value)
 dlg.locator('#focus').select_option(focus)
 # The local goal text may have inferred another focus, then its native options
 # are deliberately replaced by the user’s separately chosen exact goals.
 for remove in dlg.locator('#secondaryList button').all():remove.click()
 for value in secondary:dlg.locator('#secondaryPicker').select_option(value)
 if sportfreq:dlg.locator('#sports').fill('Handball et course à pied')
 pick=dlg.locator('#strideIntakeDuration')
 if pick.count() and pick.is_visible():pick.select_option(str(lt))
 dlg.locator('button[onclick="saveGoals()"]').click()
 page.wait_for_function('!!d.program')
 if page.locator('#duration').input_value()!=str(lt):page.locator('#duration').select_option(str(lt))
 if page.evaluate('d.program.weeks')!=5:
  page.evaluate("show('journey');programDialog();manualProgram()")
  page.locator('#pweeks').select_option('5')
  page.locator('#pfreq').select_option(str(freq))
  page.locator('button[onclick="confirmProgram()"]').click()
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
 warnings=[s for s in warnings if re.search(r'tirage|direct|inventaire|estim',s,re.I)][:14]
 desired=page.evaluate("""n=>{const p=d.program;const raw=strideRouteProgramAt(p,p.completed,n);const ordinary=strideQaOrdinaryChoice(raw,n,p);const v=ordinary?strideRouteOrdered(ordinary,strideRouteProgramKey(p,n),strideRouteFull(ordinary)):raw;return {plan:v.plan,details:v.details,rawPlan:raw.plan,ordinary:!!ordinary,estimate:strideEstimateTarget(v,n).planned};}""",target)
 dlg.evaluate('(x)=>x.close()')
 page.evaluate("show('home')")
 launch_target=page.locator('#duration').input_value()
 date_view=page.evaluate('localDay(Date.now())')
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
 seen['day']=date_view
 seen['advisory']=advisory;seen['gap']=gap;seen['warnings']=warnings;seen['estimate']=desired['estimate']
 return seen
def snapshot(page):
 return page.evaluate("""()=>JSON.stringify([d.program,d.active,d.history,d.lastDuration,d.strideHomeGear,
   Object.fromEntries(['dbpress','dbrow','glutebridge','strideSquat'].map(k=>[k,Array.from(strideSetMemory(k,false,gymName())||[])]))])""")
def resume(page):page.get_by_role('button',name=re.compile(r'^Reprendre\s*→$')).click()
def batch(page,stop_after_set=False,until_variant=False):
 out=page.evaluate("""({mode,stop,base,variant,until})=>{
  const Clock=Date;let now=Date.now(),sets=0,before={};
  window.Date=class extends Clock{constructor(...args){super(...(args.length?args:[now]));}static now(){return now;}};
  function click(el){if(!el||el.disabled)throw Error('Native control unavailable');el.click();}
  try{
   for(let n=0;n<130;n++){
    const a=d.active;
    if(a.i>=a.plan.length)break;
    const recover=document.querySelector('button[onclick="strideFinishExerciseRest(d.active)"]');
    if(recover){now=Math.max(now,a.rest||now)+1000;click(recover);continue;}
    const timer=document.getElementById('strideCardioAction');
    if(timer){click(timer);now=a.cardioTimer.end+1000;strideUpdateCardioAction();click(document.getElementById('strideCardioAction'));continue;}
    const k=a.plan[a.i],kg=document.getElementById('kg'),rep=document.getElementById('reps'),feel=document.getElementById('feel');
    if(!kg||!rep)throw Error('Native fields unavailable: '+k);
    if(!a.s)before[k]=kg.value;
    const role=a.prescription[k].strideForceRole;const load=k===base?31:k===variant?7:20;
    kg.value=String(load);
    const nums=[...String(a.prescription[k].reps||'').matchAll(/\\d+/g)].map(Number);
    rep.value=String(nums.length?Math.min(20,Math.max(...nums)):10);
    if(feel)feel.value='easy';
    click(document.querySelector('button[onclick="log()"]'));sets++;
    if(stop&&(!until||k===variant))break;
   }
   const finished=d.active.i>=d.active.plan.length;
   if(!stop&&!finished||stop&&!sets)throw Error('Native actions incomplete, '+sets+' sets');
   return {now,sets,before,finished};
  }finally{window.Date=Clock;}
 }""",{'mode':mode,'stop':stop_after_set,'base':base,'variant':to,'until':until_variant})
 advance(page,out['now'])
 return out
def finish(page,feedback='medium'):
 page.locator('button[onclick="finish()"]').click(force=True)
 page.locator('#fd').select_option('easy');page.locator('#ff').select_option(feedback)
 page.get_by_role('button',name='Enregistrer mon bilan').click(force=True)
 page.wait_for_function('!d.active')
 



focus,secondary,mode,lt,level,experience,sportfreq,freq=os.environ.get('QA_GOAL','chest'),[],'gym',90,'regular','experienced',0,3
base,to=('pec','cableflylow') if focus=='chest' else ('kick','cablekick')
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.environ['STRIDE_CHROMIUM'],args=['--no-sandbox','--no-proxy-server','--disable-dev-shm-usage','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
  ctx=b.new_context(timezone_id='Europe/Paris',viewport={'width':390,'height':844},service_workers='allow')
  ctx.route('**/*',lambda r:r.continue_() if r.request.url.startswith(origin) else r.abort())
  page=ctx.new_page();page.set_default_timeout(12000);err=[];page.on('pageerror',lambda e:err.append(str(e)))
  prep(page)
  page.wait_for_function('!!navigator.serviceWorker.controller')
  assert page.evaluate('d.program.weeks')==5
  def state():return page.evaluate("JSON.stringify([d.program,d.history,d.active])")
  def date_i(i):date(page,7*(i//3)+[0,2,4][i%3])
  def switch(next_root,offline=True):
   global activeRoot,cut
   activeRoot=next_root;cut=False;ctx.set_offline(False)
   page.evaluate("""async()=>{const r=await navigator.serviceWorker.getRegistration();window.qaWorker=navigator.serviceWorker.controller;await r.update()}""")
   page.wait_for_function('navigator.serviceWorker.controller!==window.qaWorker')
   if offline:
    cut=True;ctx.set_offline(True)
    try:urlopen(origin+uuid4().hex,timeout=4)
    except OSError:pass
    else:raise AssertionError('test origin still online')
   for _ in range(2):
    rp=page.reload(wait_until='domcontentloaded')
    assert rp.from_service_worker and rp.body()==(next_root/'index.html').read_bytes()
  # Local familiarity is prepared on a separate historic programme explicitly;
  # the six same-slot observations on this programme are natively closed.
  page.evaluate("""({to})=>{
   for(const offset of [-3,-5]){
    const end=Date.now()+offset*86400000;
    d.history.push({programId:'older-practice',sessionNumber:offset+6,sessionKind:'fullA',gym:gymName(),originalGym:gymName(),start:end-3600000,end,closureKind:'finished',
     originalPlan:[to],originalPrescription:{[to]:{sets:2,rest:90,reps:'10–15'}},feedback:{fatigue:'medium',difficulty:'easy'},skips:[],skipEvents:[],
     logs:[1,2].map(setNumber=>({k:to,gym:gymName(),kg:7,reps:12,feel:'easy',status:'complete',setNumber,date:end}))});
   }
   save();
  }""",{'to':to})
  reference=identity(page);old=None
  for i in range(9):
   date_i(i);s=planned(page,i);assert s['preview']['exact']
   if i==8:
    batch(page,stop_after_set=True)
    old=ctx.new_page();old.set_default_timeout(6000);oldDialog=[]
    old.on('dialog',lambda x:(oldDialog.append(x.message),x.accept()))
    old.goto(origin,wait_until='domcontentloaded');date(old,18)
    assert old.evaluate("typeof strideR84PhaseComplement==='undefined'")
    resume(old)
    print('OLD_STOCK_OPEN',old.evaluate('d.active.sessionNumber'),flush=True)
   batch(page);finish(page)
   assert identity(page)==reference
  assert page.evaluate("k=>d.history.flatMap(h=>h.logs||[]).filter(x=>x.k===k).some(x=>x.kg===31)",base)

  def disk(pg):
   return pg.evaluate("""()=>{const raw=JSON.parse(localStorage.getItem(profileKey));const u=raw.items[raw.current].data;
    return {p:u.program,active:u.active,h:u.history,marks:u.strideRestartedAttempts||[]};}""")
  def restart(page,only):
   # Moving out of the rest screen doesn't write a series.
   rest=page.get_by_role('button',name='Reprendre maintenant',exact=True)
   if rest.count() and rest.first.is_visible():rest.first.click()
   page.get_by_role('button',name='Options de la séance',exact=True).first.click()
   dlg=page.locator('#optionsdialog[open]');dlg.wait_for()
   dlg.get_by_role('button',name='Recommencer l’exercice' if only else 'Recommencer la séance',exact=True).click()
   dlg.wait_for(state='detached')
  snapshots=history(page);assert old is not None
  date_i(9);switch(candidate,offline=False)
  assert history(page)==snapshots and identity(page)==reference
  assert old.evaluate("typeof strideR84PhaseComplement==='undefined'")
  s=planned(page,9)
  assert to in s['plan'] and base not in s['plan'] and s['preview']['exact']
  batch(page,stop_after_set=True,until_variant=True)
  before=disk(page);a=before['active']
  assert a['plan'][a['i']]==to and any(x['k']==to for x in a['logs'])
  old_view=old.evaluate("()=>({plan:d.active?.originalPlan,i:d.active?.sessionNumber,jour:d.program.completed})")
  assert old_view['i']==9 and to not in old_view['plan'],old_view
  restart(page,True)
  ex=disk(page)
  assert ex['p']==before['p'] and ex['h']==before['h']
  assert ex['active']['originalPlan']==a['originalPlan']
  assert ex['active']['originalPrescription']==a['originalPrescription']
  assert ex['active']['logs']==[z for z in a['logs'] if z['k']!=to]
  assert ex['active']['s']==0
  restart(page,False)
  full=disk(page)
  assert full['p']==before['p'] and full['h']==before['h']
  assert full['active']['originalPlan']==a['originalPlan']
  assert full['active']['originalPrescription']==a['originalPrescription']
  assert full['active']['logs']==[] and full['active']['i']==full['active']['s']==0
  print('RESET_ACTUAL',focus,to,'exercise_and_full',len(full['marks']),flush=True)
  # The stale stock tab tries to record a real work-set using its own old UI.
  old_attempt=None
  try:old_attempt=batch(old,stop_after_set=True)
  except Exception as e:old_attempt=str(e)[:300]
  disk_after=disk(page)
  if disk_after!=full:
   print('HOLD_OLD_WRITER',json.dumps({'old_view':old_view,'attempt':old_attempt,'dialogs':oldDialog,
      'before':{'p':full['p']['completed'],'h':len(full['h']),'i':full['active']['sessionNumber'],'plan':full['active']['originalPlan']},
      'after':{'p':disk_after['p']['completed'],'h':len(disk_after['h']),'i':disk_after['active']['sessionNumber'],'plan':disk_after['active']['originalPlan']}},ensure_ascii=False),flush=True)
   raise SystemExit(3)
  print('OLD_WRITER_NATIVE_NO_OVERWRITE',old_attempt,oldDialog,flush=True)
  cut=True;ctx.set_offline(True)
  rp=page.reload(wait_until='domcontentloaded')
  assert rp.from_service_worker and rp.body()==(candidate/'index.html').read_bytes() and disk(page)==full
  resume(page);batch(page);finish(page)
  fin=disk(page)
  assert fin['p']['completed']==10 and len(fin['h'])==len(full['h'])+1 and fin['h'][:-1]==full['h'] and not fin['active']
  assert fin['h'][-1]['originalPlan']==a['originalPlan']
  print('ADMISSION_PASS',focus,to,networkFailed,flush=True)
  b.close()
finally:srv.shutdown()

"""Synthetic isolated native end-to-end r265 fixture. The calendar is simulated; UI and saves are native."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from datetime import datetime,timezone,timedelta
import threading,sys,json,hashlib,os,re,socket
from urllib.request import urlopen
from uuid import uuid4
root=Path(sys.argv[1]).resolve(); trial='paired'
activeRoot=root; cut=False; networkFailed=0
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
def batch(page,stop_after_set=False):
 out=page.evaluate("""({mode,stop,base,variant})=>{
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
    if(stop)break;
   }
   const finished=d.active.i>=d.active.plan.length;
   if(!stop&&!finished||stop&&!sets)throw Error('Native actions incomplete, '+sets+' sets');
   return {now,sets,before,finished};
  }finally{window.Date=Clock;}
 }""",{'mode':mode,'stop':stop_after_set,'base':base,'variant':to})
 advance(page,out['now'])
 return out
def finish(page,feedback='medium'):
 page.locator('button[onclick="finish()"]').click(force=True)
 page.locator('#fd').select_option('easy');page.locator('#ff').select_option(feedback)
 page.get_by_role('button',name='Enregistrer mon bilan').click(force=True)
 page.wait_for_function('!d.active')
 




def projection(p):
 return p.evaluate("""()=>{
  const p=d.program;
  if(!p||p.trial||p.onceKind||p.closed||d.active||p.completed!==0||
     p.sessions?.length||p.partialSessions?.length||
     (d.history||[]).some(h=>h.programId===p.id)||!strideQaOrdinaryEligible(p,Date.now())||strideAtHome()||
     (d.gym&&p.gym&&d.gym!==p.gym))return {reason:'programme absent, déjà entamé ou contexte non admissible'};
  const kinds = p.focus==='chest'&&d.level==='beginner'&&p.frequency===3?['fullA','upperA','fullB']:
    p.focus==='glutes'&&d.level==='regular'&&p.frequency===4?['lowerA','fullA','recovery','lowerB']:null;
  if(!kinds)return {reason:'pas de stratégie QA pour ce profil'};
  const at=Date.now(),old=sessionKind,template=weekKinds(p),original=JSON.stringify([d,localStorage.getItem(profileKey)]);
  if(template.some((x,j)=>(x==='recovery')!==(kinds[j]==='recovery')))return {reason:'ce brouillon changerait un créneau de récupération existant'};
  const preflight=()=>{
   return [0,Math.floor(p.weeks/2),p.weeks-1].flatMap(w=>Array.from({length:p.frequency},(_,j)=>{
    const i=w*p.frequency+j,s=strideRouteProgramAt(p,i,p.focus==='chest'?75:90);
    const atLeastOne=s.plan?.some(k=>!isTimed(k)),available=s.plan?.every(k=>safeAvailable(k));
    if(!s.valid||(!atLeastOne&&s.kind!=='recovery')||!available)throw Error('projection incompatible: '+i+': '+s.reason);
    return {w,kind:s.kind,plan:s.plan,details:s.details}; 
   }));
  };
  const stock=preflight();let proposed;
  try {
   sessionKind=(q,i=q.completed)=>q?.id===p.id?kinds[i%kinds.length]:old(q,i);
   proposed=preflight();
  }finally{sessionKind=old;}
  if(original!==JSON.stringify([d,localStorage.getItem(profileKey)]))throw Error('projection wrote state');
  return {id:p.id,at,focus:p.focus,frequency:p.frequency,weeks:p.weeks,template,kinds,stock,proposed,
    reason:'Candidat de prévisualisation uniquement. Aucun programme enregistré ni appliqué.',persistence:false};
 }""")
def sig(pg):return pg.evaluate("""()=>JSON.stringify([d.program,d.history,d.active,Object.keys(localStorage).sort().map(k=>[k,localStorage.getItem(k)])])""")
def state(pg):return pg.evaluate("""()=>JSON.stringify([d.program,d.history,d.active])""")
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.environ['STRIDE_CHROMIUM'],args=['--no-sandbox','--no-proxy-server','--disable-dev-shm-usage','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
  for row in [('chest',3,'beginner',75),('glutes',4,'regular',90)]:
   focus,freq,level,lt=row
   base,to=('pec','cableflylow') if focus=='chest' else ('kick','cablekick')
   secondary=[];mode='gym';experience='new' if level=='beginner' else 'experienced';sportfreq=0;from_ui=[]
   ctx=b.new_context(timezone_id='Europe/Paris',viewport={'width':390,'height':844},service_workers='allow')
   ctx.route('**/*',lambda r:r.continue_() if r.request.url.startswith(origin) else r.abort())
   pg=ctx.new_page();pg.set_default_timeout(10000);errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
   pg.goto(origin,wait_until='domcontentloaded');pg.wait_for_function('!!navigator.serviceWorker.controller')
   empty=projection(pg)
   assert not empty.get('stock'),empty
   # Native Objectifs produces the untouched program, never the manual editor.
   prep(pg)
   date(pg,28)
   pg.evaluate("""({days,movement})=>{
    d.stridePreferredWeekdays=days;
    const gym=gymName(),end=Date.now()-15*86400000;
    d.history.push({programId:'ancien-programme-fixture',sessionNumber:1,sessionKind:'fullA',gym,originalGym:gym,start:end-3600000,end,
     closureKind:'finished',originalPlan:[movement],originalPrescription:{[movement]:{sets:2,rest:90,reps:'8–12'}},feedback:{fatigue:'medium',difficulty:'easy'},
     skips:[],skipEvents:[],logs:[1,2].map(setNumber=>({k:movement,gym,kg:17,reps:9,feel:'easy',status:'complete',setNumber,date:end}))});save();
   }""",{'days':[1,3,5] if freq==3 else [1,2,4,6],'movement':'press' if focus=='chest' else 'hip'})
   prior=pg.evaluate("JSON.stringify([d.history[0],d.stridePreferredWeekdays,d.lastDuration,d.gym,d.focus,d.secondary])")
   assert pg.evaluate('d.program.completed===0&&!d.active&&d.history.length===1')
   pg.evaluate("show('journey')")
   pg.locator('button[onclick="strideUpcomingSession()"]').click()
   dlg=pg.locator('#strideUpcomingSession[open]');dlg.wait_for()
   before=sig(pg)
   as_if=projection(pg)
   assert as_if['stock']!=as_if['proposed'] and as_if['template']!=as_if['kinds'],as_if
   for a,z in zip(as_if['stock'],as_if['proposed'],strict=True):
    assert len(a['plan']) and len(z['plan'])
   assert sig(pg)==before
   dlg.get_by_role('button',name='Fermer').click()
   assert sig(pg)==before
   frozen=state(pg)
   global_sums=[]
   for _ in range(2):
    rp=pg.reload(wait_until='domcontentloaded')
    assert rp.from_service_worker and rp.body()==(root/'index.html').read_bytes()
    date(pg,28);assert state(pg)==frozen
    again=projection(pg)
    assert {k:v for k,v in again.items() if k!='at'}=={k:v for k,v in as_if.items() if k!='at'}
   s=planned(pg,0)
   assert pg.evaluate('!!d.active') and not projection(pg).get('stock')
   batch(pg);finish(pg)
   assert pg.evaluate('d.program.completed===1&&d.history.length===2&&!d.active')
   assert pg.evaluate("JSON.stringify([d.history[0],d.stridePreferredWeekdays,d.lastDuration,d.gym,d.focus,d.secondary])")==prior
   after=state(pg)
   assert not projection(pg).get('stock') and state(pg)==after
   assert not errors,errors
   print('QA_COLD_PROJECTION',json.dumps({'focus':focus,'level':level,'weeks':as_if['weeks'],'frequency':freq,
     'stock':as_if['template'],'proposed':as_if['kinds'],'stockPlans':[x['plan'] for x in as_if['stock']],
     'proposedPlans':[x['plan'] for x in as_if['proposed']],'emptyRejection':empty['reason'],
     'realStockLaunch':s['plan'],'closureStockOnly':True,'afterGated':True},ensure_ascii=False),flush=True)
   ctx.close()
  b.close()
finally:srv.shutdown()

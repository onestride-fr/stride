"""Synthetic isolated native end-to-end r265 fixture. The calendar is simulated; UI and saves are native."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from datetime import datetime,timezone,timedelta
import threading,sys,json,hashlib,os,re,socket
from urllib.request import urlopen
from uuid import uuid4
root=Path(sys.argv[1]).resolve(); weeks=int(sys.argv[2]); trial=sys.argv[3]
activeRoot=root; cut=False; networkFailed=0
assert weeks in [4,8]
level=os.environ['QA_LEVEL'];freq=2;focus,secondary,mode,lt,experience,sportfreq='strength',[],'gym',90,('new' if level=='beginner' else 'familiar'),0
weekdays=[1,4]
name={1:'lundi',4:'jeudi'}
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
 for sel,value in [('#focus',focus),('#level',level),('#preferredfreq',str(freq)),('#sportfreq',str(sportfreq))]:
  dlg.locator(sel).select_option(value)
 words=[name[i] for i in weekdays]
 text='Je veux progresser en force. Je peux m’entraîner '+', '.join(words[:-1])+' et '+words[-1]+'.'
 dlg.locator('#goaltext').fill(text)
 dlg.locator('#aibutton').click()
 choice=dlg.locator('[data-stride-days-draft] button');choice.wait_for();choice.click()
 assert json.loads(dlg.get_attribute('data-stride-weekdays'))==weekdays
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
 if page.evaluate('d.program.weeks')!=weeks:
  page.evaluate("show('journey');programDialog();manualProgram()")
  page.locator('#pweeks').select_option(str(weeks))
  page.locator('#pfreq').select_option(str(freq))
  page.locator('button[onclick="confirmProgram()"]').click()
 assert page.evaluate('d.program.weeks')==weeks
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
 cue=' '.join(dlg.locator('[data-stride-progression]').all_inner_texts())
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
 seen['cue']=cue;seen['day']=date_view
 seen['advisory']=advisory;seen['gap']=gap;seen['warnings']=warnings;seen['estimate']=desired['estimate']
 return seen
def snapshot(page):
 return page.evaluate("""()=>JSON.stringify([d.program,d.active,d.history,d.lastDuration,d.strideHomeGear,
   Object.fromEntries(['dbpress','dbrow','glutebridge','strideSquat'].map(k=>[k,Array.from(strideSetMemory(k,false,gymName())||[])]))])""")
def resume(page):page.get_by_role('button',name=re.compile(r'^Reprendre\s*→$')).click()
def batch(page,stop_after_set=False,style='normal'):
 out=page.evaluate("""({mode,stop,style})=>{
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
    const load=20;
    kg.value=String(load);
    const nums=[...String(a.prescription[k].reps||'').matchAll(/\\d+/g)].map(Number);
    const g=k==='press'&&style==='under';
    rep.value=String(g?Math.max(1,Math.min(...nums)-1):(nums.length?Math.min(20,Math.max(...nums)):10));
    if(feel)feel.value=g?'hard':'easy';
    click(document.getElementById('strideWorkSetAction'));sets++;
    if(stop)break;
   }
   const finished=d.active.i>=d.active.plan.length;
   if(!stop&&!finished||stop&&!sets)throw Error('Native actions incomplete, '+sets+' sets');
   return {now,sets,before,finished};
  }finally{window.Date=Clock;}
 }""",{'mode':mode,'stop':stop_after_set,'style':style})
 advance(page,out['now'])
 return out
def finish(page,feedback='medium'):
 page.locator('button[onclick="finish()"]').click(force=True)
 page.locator('#fd').select_option('easy');page.locator('#ff').select_option(feedback)
 page.get_by_role('button',name='Enregistrer mon bilan').click(force=True)
 page.wait_for_function('!d.active')
 

try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.environ['STRIDE_CHROMIUM'],args=['--no-sandbox','--no-proxy-server','--disable-dev-shm-usage','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
  ctx=b.new_context(timezone_id='Europe/Paris',viewport={'width':390,'height':844},service_workers='block')
  pg=ctx.new_page();pg.set_default_timeout(10000);errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
  prep(pg);p_id=identity(pg)
  for i in range(min(weeks*freq,14)):
   date(pg,(i//2)*7+[0,3][i%2])
   h=history(pg)
   seen=planned(pg,i)
   assert seen['preview']['exact'],seen
   k='press'
   dose=seen['details'].get(k)
   if dose:
    prev=pg.evaluate("""k=>strideRecentAttemptDays(k,Date.now()).map(({h,logs,hard,interrupted})=>({hard,interrupted,kind:h.sessionKind,feedback:h.feedback,range:h.originalPrescription?.[k]?.reps,sets:h.originalPrescription?.[k]?.sets,rest:h.originalPrescription?.[k]?.rest,reps:logs.map(z=>z.reps)}))""",k)
    print('CH17_NATIVE_FORCED_PATTERN',i,dose.get('reps'),dose.get('sets'),dose.get('rest'),dose.get('cycleTarget'),prev,flush=True)
   if i in (4,5,6):
    assert dose and dose['reps']==('8–12' if level=='beginner' else '6–8'),(i,dose)
    if i in (4,5):
     reason='force_reestablish' if trial=='candidate' else 'recover'
     assert dose.get('cycleTarget',{}).get('reason')==reason,(i,dose,seen['cue'])
     if trial=='candidate':assert ('Deux passages comparables difficiles' if i==4 else 'Premier passage de reprise confirmé') in seen['cue'],(i,seen['cue'])
    else:assert dose.get('cycleTarget',{}).get('reason')!='force_reestablish'
    if i==4 and trial=='candidate':
     denied=pg.evaluate("""dose=>{
       const key='press',gym=gymName(),program=d.program,now=Date.now(),attempts=strideRecentAttemptDays(key,now);
       const run=f=>{const a=structuredClone(attempts);f(a.at(-1));return strideCycleWorkTarget({attempts:a,dose,key,gym,program,now,phase:cyclePhase(program).phase,decision:{state:'recover'}}).reason;};
       return [run(x=>x.h.partial=true),run(x=>x.h.originalPlan=[]),run(x=>x.h.strideRestInserted=[key]),run(x=>x.h.gym='Autre salle'),run(x=>x.logs[0].kg=99),run(x=>x.h.originalPrescription[key].rest+=30)];
     }""",dose)
     assert 'force_reestablish' not in denied,denied
    if i==6 and trial=='candidate' and weeks==8:assert dose['cycleTarget']['action'] in ('load','reps'),dose
   style='under' if 2<=i<4 else 'normal'
   batch(pg,style=style);finish(pg,'high' if style=='under' and dose else 'medium')
   assert identity(pg)==p_id and pg.evaluate('d.program.completed')==i+1
   assert pg.evaluate("(raw)=>JSON.stringify(d.history.slice(0,-1))===raw",h)
  assert not errs,errs
  b.close()
finally:srv.shutdown()

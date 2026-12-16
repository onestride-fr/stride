"""Synthetic isolated native end-to-end r265 fixture. The calendar is simulated; UI and saves are native."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from datetime import datetime,timezone,timedelta
import threading,sys,json,hashlib,os,re
root=Path(sys.argv[1]).resolve(); scenario=sys.argv[2]
configs={
 'upper-body-short':('upper','legs','body',25,'regular','new',2),
 'upper-light-normal':('upper','legs','light',45,'advanced','regular',1),
 'global-body-short':('balanced','','body',25,'beginner','new',0),
 'global-light-normal':('balanced','','light',45,'regular','returning',0),
}
focus,secondary,mode,lt,level,experience,sportfreq=configs[scenario]
A='Maison';B='Maison'
class Handler(SimpleHTTPRequestHandler):
 def __init__(self,*a,**kw):super().__init__(*a,directory=str(root),**kw)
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
def prep(page):
 page.on('dialog',lambda dialog:dialog.accept())
 page.goto(origin,wait_until='domcontentloaded'); date(page,0)
 page.evaluate("""({mode,lt,experience})=>{
 d={gym:strideHome,birthDate:'1994-07-01',strideGymConfirmed:true,strideGoalsConfirmed:false,
  strideHomeGear:mode==='light'?{items:['mat','dumbbells','bench','kettlebell'],details:{dumbbells:[5],kettlebell:[6]}}:{items:[],details:{}},
  homeMode:'classic',lastDuration:lt,level:'regular',strideResistanceExperience:experience,coachScreen:'none',history:[],health:[],photos:[],readiness:[],settings:{}};
 profiles={current:'synthetic',items:{synthetic:{name:'Témoin fictif',data:d}}};gyms={}; show('home');save();goalEditor(true);
 }""",{'mode':mode,'lt':lt,'experience':experience})
 dlg=page.locator('#goaldialog[open]');dlg.wait_for()
 for sel,value in [('#focus',focus),('#level',level),('#preferredfreq','3'),('#sportfreq',str(sportfreq))]:
  dlg.locator(sel).select_option(value)
 if secondary:dlg.locator('#secondaryPicker').select_option(secondary)
 if sportfreq:dlg.locator('#sports').fill('Handball et course à pied')
 pick=dlg.locator('#strideIntakeDuration')
 if pick.count() and pick.is_visible():pick.select_option(str(lt))
 dlg.locator('button[onclick="saveGoals()"]').click()
 page.wait_for_function('!!d.program')
 if page.locator('#duration').input_value()!=str(lt):page.locator('#duration').select_option(str(lt))
 assert page.evaluate("""({focus,secondary,sportfreq,level})=>
  d.program.focus===focus && JSON.stringify(d.program.secondary)===JSON.stringify(secondary?[secondary]:[]) &&
  d.program.frequency===3 && d.program.completed===0 && d.program.sportFrequency===sportfreq && d.level===level""",{'focus':focus,'secondary':secondary,'sportfreq':sportfreq,'level':level})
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
  load=0 if mode=='body' or k.startswith('stride') or k in ['glutebridge','pushup','pushupknee','bird'] else 5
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
try:
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path=os.environ['STRIDE_CHROMIUM'],args=['--no-sandbox','--no-proxy-server','--disable-dev-shm-usage'])
  ctx=b.new_context(timezone_id='Europe/Paris',viewport={'width':390,'height':844},service_workers='block')
  ctx.route('**/*',lambda route:route.continue_() if route.request.url.startswith(origin) else route.abort())
  page=ctx.new_page();prep(page);id0=identity(page); rows=[]
  for idx in range(9):
   date(page,(idx//3)*7+[0,2,4][idx%3])
   seen=planned(page,idx)
   assert identity(page)==id0
   pre,skipped,resumed=complete(page,idx)
   prior=page.evaluate("d.history.at(-1)")
   assert prior['originalPlan']==seen['plan']
   lower=sum(seen['details'][k]['sets'] for k,m in seen['roles'].items() if m in ['glutes','quads','hamstrings','calves'])
   upper=sum(seen['details'][k]['sets'] for k,m in seen['roles'].items() if m in ['back','chest','shoulders','biceps','triceps'])
   row={'scenario':scenario,'mode':mode,'n':idx+1,'phase':seen['pt'],'plan':seen['plan'],'roles':seen['roles'],'sets':{k:v['sets'] for k,v in seen['details'].items()},'lower':lower,'upper':upper,'prefills':pre,'optionalSkipped':skipped,'recoveryAdvisory':bool(seen['advisory']),'resumed':resumed,'previewExact':seen['preview']['exact'],'closure':prior['closureKind'],'progress':page.evaluate('d.program.completed')}
   page.locator('nav [data-route="history"]').click()
   row['journalLabel']=page.locator('#sessionpage .journalstatus').first.inner_text()
   row['gap']=seen['gap'];row['warnings']=seen['warnings'];row['estimate']=seen['estimate']
   row['families']=page.evaluate("keys=>Object.fromEntries(keys.map(k=>[k,movementPatterns[k]||null]))",seen['plan'])
   row['firstWork']=next((row['roles'][k] for k in row['plan'] if row['roles'][k] in ['glutes','quads','hamstrings','calves','back','chest','shoulders','biceps','triceps']),None)
   rows.append(row); print(json.dumps(row,ensure_ascii=False),flush=True)
   assert row['closure']=='finished' and row['progress']==idx+1 and row['journalLabel']=='Terminée',row
   assert row['previewExact'],row
   assert row['estimate']<=lt,row
  print(json.dumps({'scenario':scenario,'mode':mode,'focus':focus,'level':level,'experience':experience,'durationTarget':lt,'closures':len(rows),'resumes':sum(r['resumed'] for r in rows),'chrome':b.version,'sha':hashlib.sha256((root/'index.html').read_bytes()).hexdigest(),'nativeAgenda':[[r['lower'],r['upper']] for r in rows],'previewExact':sum(r['previewExact'] for r in rows),'optionalSkips':sum(len(r['optionalSkipped']) for r in rows)},ensure_ascii=False),flush=True)
  ctx.close();b.close()
finally:srv.shutdown()

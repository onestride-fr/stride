from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from datetime import datetime,timezone,timedelta
import threading,sys,json,os
root=Path(sys.argv[1]).resolve()
focus=sys.argv[2]
candidate=sys.argv[3]=='1'
weeks=int(sys.argv[4])
follow_targets='--follow' in sys.argv[5:]
scenario=sys.argv[5] if len(sys.argv)>5 else 'stalled'
expected='shoulder'
marks=[]
visible=[]
dialogs=[]
class Handler(SimpleHTTPRequestHandler):
 def __init__(self,*a,**kw):super().__init__(*a,directory=str(root),**kw)
 def log_message(self,*a):pass
srv=ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=srv.serve_forever,daemon=True).start()
origin=f'http://127.0.0.1:{srv.server_port}/'
cases=[]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ['STRIDE_CHROMIUM'],args=['--no-sandbox','--no-proxy-server','--disable-dev-shm-usage'])
 ctx=b.new_context(timezone_id='Europe/Paris',viewport={'width':390,'height':844},service_workers='block')
 ctx.route('**/*',lambda route:route.continue_() if route.request.url.startswith(origin) else route.abort())
 page=ctx.new_page()
 page.on('dialog',lambda d:(dialogs.append(d.message),d.accept()))
 page.goto(origin,wait_until='domcontentloaded')
 t0=datetime(2026,1,5,18,tzinfo=timezone.utc)
 page.clock.set_fixed_time(t0)
 page.evaluate("""focus=>{
 const gym='Salle fictive';d={gym,birthDate:'1984-07-01',strideGymConfirmed:true,strideGoalsConfirmed:true,focus,secondary:[],preferredFrequency:3,lastDuration:60,level:focus==='glutes'?'beginner':'regular',strideResistanceExperience:focus==='glutes'?'new':'familiar',coachScreen:'none',history:[],health:[],photos:[],readiness:[],settings:{}};
 profiles={current:'synthetic',items:{synthetic:{name:'Témoin fictif',data:d}}};
 gyms={[gym]:{present:['bike','press','incline','pec','row','lat','leg','ham','hip','shoulder','tri','curl','pal','dead','calf','cablefly','dbpress','seatedcalf','overheadtri','abduct','kick','highrow','lowrow','legext','lyingham'],absent:[]}};
 show('home');save();programDialog();programSetup();
 }""",focus)
 page.evaluate('manualProgram()')
 page.locator('#pweeks').select_option(str(weeks))
 page.locator('#pfreq').select_option('3')
 page.get_by_role('button',name='Valider',exact=True).click()
 assert page.evaluate("d.program.frequency===3 && d.program.completed===0 && !d.history.length")
 def now_shift(ms):
  page.clock.set_fixed_time(datetime.fromtimestamp(ms/1000,timezone.utc))
 def complete(session):
  partial=False
  for n in range(110):
   st=page.evaluate("""()=>({now:Date.now(),i:d.active.i,n:d.active.plan.length,rest:d.active.rest,s:d.active.s,k:d.active.plan[d.active.i],timer:d.active.cardioTimer?.end,kind:d.active.sessionKind,timed:!!document.querySelector('#strideCardioAction')})""")
   if st['i']>=st['n']:break
   if st['rest']:
    now_shift(max(st['rest'],st['now'])+1000)
    page.locator('button[onclick="strideFinishExerciseRest(d.active)"]').click()
    continue
   if st['timed']:
    page.locator('#strideCardioAction').click()
    end=page.evaluate('d.active.cardioTimer.end')
    now_shift(end+1000)
    page.evaluate("strideUpdateCardioAction()")
    page.locator('#strideCardioAction').click()
    continue
   if st['k']==expected and st['s']==1 and scenario=='recovery' and session==10:
    page.locator('button[onclick="strideOpenExerciseOptions()"]').click()
    page.locator('#strideQuickModal[open]').get_by_role('button',name='Passer / abandonner',exact=False).click()
    page.wait_for_function("!d.active.plan.includes('shoulder')")
    if page.get_by_role('button',name='Reprendre →',exact=True).count():
     page.get_by_role('button',name='Reprendre →',exact=True).click()
    partial=True
    continue
   kg=page.locator('#kg')
   kg.fill('20')
   goal=page.evaluate("()=>{const a=d.active;return a.prescription[a.plan[a.i]].cycleTarget||null}")
   if st['k']==expected and st['s']==0 and goal and goal.get('reason')=='same_target_consolidation':
    page.get_by_role('button',name='Guide',exact=False).click()
    guide=page.locator('#techdialog[open]')
    assert 'Consolide tes répétitions et ta charge' in guide.inner_text()
    guide.get_by_role('button',name='Retour à la série',exact=True).click()
    visible.append(session)
   if goal and goal['action']=='reps' and goal['slot']==page.evaluate('d.active.s+1'):
    assert int(page.locator('#reps').input_value())==goal['target'],(goal,st)
   page.locator('#feel').select_option('easy')
   if follow_targets:
    reps=page.locator('#reps')
    reps.fill(str(max(10,int(reps.input_value() or 0))))
   else:
    page.locator('#reps').fill('11' if scenario=='recovery' and st['k']==expected and session>10 else '10')
   page.locator('#strideWorkSetAction').click()
  assert page.evaluate('d.active.i>=d.active.plan.length')
  page.locator('button[onclick="finish()"]').click()
  if partial:
   page.get_by_role('button',name='Enregistrer et passer à la suite',exact=True).click()
  else:
   page.get_by_role('button',name='Enregistrer mon bilan').click()
  page.wait_for_function('!d.active')
  return partial
 for i in range(weeks*3):
  day=i//3*7+[0,2,4][i%3]
  page.clock.set_fixed_time(t0+timedelta(days=day))
  before=page.evaluate('JSON.stringify([d.program,d.history,d.active])')
  page.evaluate("show('journey')")
  page.locator('button[onclick="strideUpcomingSession()"]').click()
  dlg=page.locator('#strideUpcomingSession[open]');dlg.wait_for()
  assert before==page.evaluate('JSON.stringify([d.program,d.history,d.active])')
  desired=page.evaluate("""()=>{
   const p=d.program, minutes=strideRouteTarget(), advised=strideRouteProgramAt(p,p.completed,minutes);
   const usual=strideQaOrdinaryChoice(advised,minutes,p);
   return usual?strideRouteOrdered(usual,strideRouteProgramKey(p,minutes),strideRouteFull(usual)):advised;
   }""")
  labels=page.evaluate("keys=>keys.map(k=>strideGuidedTextStep(k)?E[k][0]:strideRouteExerciseName(k))",desired['plan'])
  assert dlg.locator('.stride-route-preview-row .journey-step b').all_inner_texts()==labels
  intents={v['cycleIntent'] for v in desired['details'].values() if v.get('cycleIntent')}
  if intents:
   assert len(intents)==1 and next(iter(intents)) in dlg.inner_text(),(i+1,intents,dlg.inner_text())
  dlg.evaluate('(x)=>x.close()')
  page.evaluate("show('home')")
  page.get_by_role('button',name='C’est parti',exact=False).first.click()
  page.wait_for_function('!!d.active')
  seen=page.evaluate("()=>({plan:d.active.plan,details:d.active.prescription})")
  assert desired['plan']==seen['plan'] and desired['details']==seen['details'],(i+1,desired['plan'],seen['plan'])
  if i==12:
   state=page.evaluate('JSON.stringify([d.program,d.history,d.active])')
   page.reload(wait_until='domcontentloaded')
   page.wait_for_function('!!d.active')
   assert state==page.evaluate('JSON.stringify([d.program,d.history,d.active])'),'record changed after reload'
   page.get_by_role('button',name='Reprendre →',exact=True).click()
  partial=complete(i+1)
  assert page.evaluate("d.program.completed===d.history.length && d.history.at(-1).closureKind==='finished'")
  assert partial==page.evaluate('!!d.history.at(-1).partial')
  shoulder=seen['details'].get(expected,{}).get('cycleTarget')
  work=page.evaluate("x=>d.history.at(-1).logs.filter(z=>z.k===x).map(z=>z.reps)",expected)
  if shoulder: marks.append((i+1,shoulder,work))
  if partial: assert work==[10]
  prior=page.evaluate("d.history.at(-1)")
  targets={k:v['cycleTarget'] for k,v in seen['details'].items() if 'cycleTarget' in v}
  progressions=sum(t['action'] in ('load','reps') for t in targets.values())
  if intents:
   assert progressions<=2
   if 'Construction sur un repère' in intents: assert progressions<=1
   if intents.intersection({'Repères de départ','Consolidation du cycle'}): assert progressions==0
  cases.append(targets)
  page.evaluate("show('history');sessionDetail(d.history.length-1)")
  assert page.locator('.journal-target').count()>0
  clean={k:{field:v for field,v in row.items() if field not in ('cycleTarget','cycleIntent')} for k,row in seen['details'].items()}
  print(json.dumps({'scenario':scenario,'session':i+1,'kind':desired['kind'],'intent':sorted(intents),'plan':seen['plan'],'dose':clean,'targets':targets,'sets':len(prior['logs']),'shoulder_work':work,'partial':partial}),flush=True)
 assert len(cases)==weeks*3
 if scenario=='stalled':
  if candidate:
   assert visible and all(s>=13 for s in visible),(visible,marks)
  else:
   assert not visible and sum(t['action']=='reps' and t.get('target')==11 for _,t,_ in marks)>=3,marks
 else:
  assert not visible and any(s==10 and work==[10] for s,t,work in marks),marks
  assert any(s>10 and t['action']=='hold' and t.get('reason')=='reference' for s,t,_ in marks),marks
  assert any(s>=16 and t['action']=='reps' and t.get('target')==12 for s,t,_ in marks),marks
 print(json.dumps({'scenario':scenario,'marks':marks,'visibleConsolidation':visible}),flush=True)
 b.close()
srv.shutdown()

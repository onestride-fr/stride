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
scenario=sys.argv[5] if len(sys.argv)>5 else 'recent'
dialogs=[]
key=sys.argv[6] if len(sys.argv)>6 else 'kbdead'
stagnant=scenario=='plateau'
trajectory=[]
negative_done=False
cycle_no=1
exposures=0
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
 page.evaluate("""([focus,key,scenario])=>{
 const gym='Salle fictive';d={gym,birthDate:'1984-07-01',strideGymConfirmed:true,strideGoalsConfirmed:true,focus,secondary:[],preferredFrequency:3,lastDuration:90,level:'regular',strideResistanceExperience:'familiar',coachScreen:'none',history:[],health:[],photos:[],readiness:[],settings:{}};
 profiles={current:'synthetic',items:{synthetic:{name:'Témoin fictif',data:d}}};
 gyms={[gym]:{present:['bike','press','incline','pec','row','lat','leg','ham','hip','shoulder','tri','curl','pal','dead','calf','cablefly','dbpress','seatedcalf','overheadtri','abduct','kick','highrow','lowrow','legext','lyingham','kbdead','kbgoblet','eq_kettlebell'],absent:[]}};
 if(key==='kbdead'){d.sports='Course à pied';d.sportPriority='running';d.sportFrequency=2;d.secondary=['strength','legs'];d.lastDuration=45}
 if(key==='kbgoblet'){
    const g=gyms[d.gym];g.present=g.present.filter(k=>k!=='leg');g.absent=['leg','hack','belt','smithsquat','dbsquat','strideSquat'];
    d.lastDuration=scenario==='compact'?35:scenario==='standard-long'?60:45;
 }
 if(scenario==='home'){d.gym=strideHome;d.strideHomeGear={items:['kettlebell','mat'],custom:[]};d.homeMode='classic';}
 show('home');save();programDialog();programSetup();
 }""",[focus,key,scenario])
 page.evaluate('manualProgram()')
 page.locator('#pweeks').select_option(str(weeks))
 page.locator('#pfreq').select_option('2')
 page.get_by_role('button',name='Valider',exact=True).click()
 assert page.evaluate("d.program.frequency===2 && d.program.completed===0 && !d.history.length")
 def now_shift(ms):
  page.clock.set_fixed_time(datetime.fromtimestamp(ms/1000,timezone.utc))
 def complete():
  global exposures,negative_done
  for n in range(110):
   st=page.evaluate("""()=>({now:Date.now(),i:d.active.i,n:d.active.plan.length,rest:d.active.rest,k:d.active.plan[d.active.i],timer:d.active.cardioTimer?.end,kind:d.active.sessionKind,timed:!!document.querySelector('#strideCardioAction')})""")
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
   kg=page.locator('#kg')
   kg.fill('20')
   goal=page.evaluate("()=>{const a=d.active;return a.prescription[a.plan[a.i]].cycleTarget||null}")
   if goal and goal['action']=='reps' and goal['slot']==page.evaluate('d.active.s+1'):
    assert int(page.locator('#reps').input_value())==goal['target'],(goal,st)
   if st['k']==key:
    row=page.evaluate("k=>d.active.prescription[k]",key)
    if page.evaluate('d.active.s===0'):
     exposures+=1
     page.get_by_role('button',name='Guide',exact=False).click()
     guide=page.locator('#techdialog[open]')
     tip=guide.locator('.techcoach p').first.inner_text()
     guide.get_by_role('button',name='Retour à la série',exact=True).click()
     if candidate and goal and goal['action']=='reps' and not negative_done and scenario in ('venue','recent'):
      # These are reversible test fixtures, not real historical edits.
      for mutation in ('exact-variant-only','another-room','same-day-conflict','missing-gear'):
       original=page.evaluate("""()=>JSON.stringify([d.history,gyms[d.gym]])""")
       page.evaluate("""([kind,k])=>{
        const refs=d.history.filter(h=>h.programId===d.program.id&&h.originalPlan?.includes(k));
        const h=refs.at(-1),alternate=k==='kbdead'?'kbgoblet':'kbdead';
        if(kind==='exact-variant-only')h.originalPlan=h.originalPlan.map(x=>x===k?alternate:x);
        if(kind==='another-room')h.gym='Autre salle fictive';
        if(kind==='same-day-conflict'){const copy=structuredClone(h);copy.logs=copy.logs.map(x=>x.k===k?{...x,feel:'pain'}:x);d.history.push(copy);}
        if(kind==='missing-gear')gyms[d.gym].present=gyms[d.gym].present.filter(x=>x!=='eq_kettlebell');
        save();
       }""",[mutation,key])
       clock=page.evaluate('Date.now()')
       live=page.evaluate("(k)=>strideProgressionCue(d.program,k,d.active.prescription[k])",key)
       assert not any(w in live.lower() for w in ['essaie','vise','incrément']),[mutation,live]
       held=page.evaluate('JSON.stringify(d.active)')
       page.reload(wait_until='domcontentloaded')
       now_shift(clock)
       page.wait_for_function('!!d.active')
       page.get_by_role('button',name='Reprendre',exact=False).first.click()
       assert held==page.evaluate('JSON.stringify(d.active)')
       page.get_by_role('button',name='Guide',exact=False).click()
       mutated=page.locator('#techdialog[open] .techcoach p').first.inner_text()
       page.locator('#techdialog[open]').get_by_role('button',name='Retour à la série',exact=True).click()
       assert not any(w in mutated.lower() for w in ['essaie','vise','incrément']),[mutation,mutated]
       page.evaluate("""payload=>{const [history,gear]=JSON.parse(payload);d.history=history;gyms[d.gym]=gear;save();}""",original)
       page.reload(wait_until='domcontentloaded')
       now_shift(clock)
       page.wait_for_function('!!d.active')
       page.get_by_role('button',name='Reprendre',exact=False).first.click()
       print(json.dumps({'nativeIneligible':mutation,'tip':mutated}),flush=True)
      negative_done=True
     trajectory.append({'cycle':cycle_no,'exposure':exposures,'index':i+1,'key':key,'dose':row,'tip':tip})
     print(json.dumps(trajectory[-1]),flush=True)
    low=int(row['reps'].split()[0].split('–')[0].split('-')[0])
    high=int(row['reps'].split()[0].split('–')[-1].split('-')[-1])
    page.locator('#feel').select_option('easy')
    if not goal or goal['action']!='reps' or goal['slot']!=page.evaluate('d.active.s+1') or not follow_targets:
     page.locator('#reps').fill(str(high if scenario=='ceiling' else low))
   else:
    page.locator('#feel').select_option('normal')
    reps=page.evaluate("()=>Number(String(d.active.prescription[d.active.plan[d.active.i]].reps).match(/^\\d+/)?.[0]||10)")
    page.locator('#reps').fill(str(reps))
   page.locator('#strideWorkSetAction').click()
  assert page.evaluate('d.active.i>=d.active.plan.length')
  page.locator('button[onclick="finish()"]').click()
  page.get_by_role('button',name='Enregistrer mon bilan').click()
  page.wait_for_function('!d.active')
 states=[]
 prior_id=None
 initial_history=None
 for i in range(weeks*4):
  if i==weeks*2:
   cycle_no=2
   exposures=0
   prior_id=page.evaluate("d.program.id")
   initial_history=page.evaluate("JSON.stringify(d.history)")
   assert page.evaluate('d.program.completed===d.program.total')
   last=page.evaluate('d.history.at(-1).end')
   gap=18 if scenario=='return' else 2
   now_shift(last+gap*86400000)
   # Only venue/equipment fixtures change here, never the existing journal.
   if scenario=='venue':
    page.evaluate("""()=>{const p=gyms[d.gym];d.gym='Autre salle fictive';gyms[d.gym]={present:[...p.present],absent:[]};save()}""")
   page.evaluate("show('journey');programDialog()")
   page.get_by_role('heading',name='Bilan du programme',exact=True).wait_for()
   page.get_by_role('button',name='Actualiser ou confirmer mes objectifs',exact=False).click()
   page.get_by_role('button',name='Valider mes objectifs et voir le prochain programme',exact=False).click()
   page.locator('button[onclick="manualProgram()"]').click()
   page.locator('#pweeks').select_option(str(weeks))
   page.locator('#pfreq').select_option('2')
   page.get_by_role('button',name='Valider',exact=True).click()
   assert page.evaluate("id=>d.program.id!==id&&d.program.completed===0&&d.programHistory.at(-1).id===id&&d.strideReviewedCycleId===id",prior_id)
   assert page.evaluate("JSON.stringify(d.history)")==initial_history
   renew=page.evaluate('d.program.started')
  if i>=weeks*2:
   pos=i-weeks*2
   now_shift(renew+(pos//2*7+[0,3][pos%2])*86400000)
  day=i//2*7+[0,3][i%2]
  if i<weeks*2: page.clock.set_fixed_time(t0+timedelta(days=day))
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
  titles=page.evaluate("plan=>plan.map(k=>strideGuidedTextStep(k)?E[k][0]:strideRouteExerciseName(k))",desired['plan'])
  assert dlg.locator('.stride-route-preview-row .journey-step b').all_inner_texts()==titles
  hint=dlg.locator('[data-stride-renewal-anchor]')
  mode=hint.get_attribute('data-stride-renewal-anchor') if hint.count() else None
  if mode:
   assert i>=weeks*2 and page.evaluate("d.program.completed<d.program.frequency")
   assert 'REPÈRE DU CYCLE PRÉCÉDENT' in hint.inner_text()
   assert 'charge' in hint.inner_text() and 'kg' not in hint.inner_text()
   states.append(mode)
  intents={v['cycleIntent'] for v in desired['details'].values() if v.get('cycleIntent')}
  if intents:
   assert len(intents)==1 and next(iter(intents)) in dlg.inner_text(),(i+1,intents,dlg.inner_text())
  dlg.evaluate('(x)=>x.close()')
  page.evaluate("show('home')")
  page.get_by_role('button',name='C’est parti',exact=False).first.click()
  if page.locator('[data-stride-ordinary-launch]').count():page.locator('[data-stride-ordinary-launch]').click()
  page.wait_for_function('!!d.active')
  seen=page.evaluate("()=>({plan:d.active.plan,details:d.active.prescription})")
  assert desired['plan']==seen['plan'] and desired['details']==seen['details'],(i+1,desired['plan'],seen['plan'])
  if i in (0,weeks*2):
   before=page.evaluate('JSON.stringify([d.program,d.history,d.active])')
   page.reload(wait_until='domcontentloaded')
   page.wait_for_function('!!d.active')
   page.get_by_role('button',name='Reprendre',exact=False).first.click()
   assert before==page.evaluate('JSON.stringify([d.program,d.history,d.active])')
  complete()
  assert page.evaluate("d.program.completed===d.history.filter(h=>h.programId===d.program.id).length && d.history.at(-1).closureKind==='finished'")
  if i>=weeks*2:
   assert page.evaluate("id=>JSON.stringify(d.history.filter(h=>h.programId===id))",prior_id)==initial_history
  prior=page.evaluate("d.history.at(-1)")
  targets={k:v['cycleTarget'] for k,v in seen['details'].items() if 'cycleTarget' in v}
  progressions=sum(t['action'] in ('load','reps') for t in targets.values())
  if intents:
   assert progressions<=2
   if 'Construction sur un repère' in intents: assert progressions<=1
   if intents.intersection({'Repères de départ','Consolidation du cycle'}): assert progressions==0
  cases.append(targets)
  page.evaluate("show('history');sessionDetail(d.history.length-1)")
  assert all(prior['originalPrescription'][k]==seen['details'][k] for k in seen['plan'])
  clean={k:{field:v for field,v in row.items() if field not in ('cycleTarget','cycleIntent')} for k,row in seen['details'].items()}
  print(json.dumps({'scenario':scenario,'anchor':mode,'session':i+1,'kind':desired['kind'],'intent':sorted(intents),'plan':seen['plan'],'dose':clean,'targets':targets,'sets':len(prior['logs'])}),flush=True)
 assert len(cases)==weeks*4
 print(json.dumps({'negative_done':negative_done,'summary':len(cases),'closed':page.evaluate('d.history.length'),'keyExposures':len(trajectory),'cycles':cycle_no}),flush=True)
 b.close()
srv.shutdown()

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
key='curl'
stagnant=scenario=='plateau'
trajectory=[]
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
 page.evaluate("""focus=>{
 const gym='Salle fictive';d={gym,birthDate:'1984-07-01',strideGymConfirmed:true,strideGoalsConfirmed:true,focus,secondary:[],preferredFrequency:3,lastDuration:90,level:focus==='legs'?'beginner':'regular',strideResistanceExperience:focus==='legs'?'new':'familiar',coachScreen:'none',history:[],health:[],photos:[],readiness:[],settings:{}};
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
 def complete():
  global exposures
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
     if cycle_no==1 and i==9 and stagnant and candidate:
      snapshot='JSON.stringify([d.program,d.history,d.active.plan,d.active.prescription,d.active.logs,d.active.i,d.active.s])'
      before=page.evaluate(snapshot)
      clock=page.evaluate('Date.now()')
      late_clock=clock+18*86400000
      now_shift(late_clock)
      # A suspended app may still contain previously rendered dialog text.
      # Exercise the actual reload/resume route, not merely reopening its cached DOM.
      page.reload(wait_until='domcontentloaded')
      now_shift(late_clock)
      page.wait_for_function('!!d.active')
      page.get_by_role('button',name='Reprendre',exact=False).first.click()
      assert page.evaluate('Date.now()')>=late_clock
      assert page.evaluate(snapshot)==before
      live=page.evaluate("()=>strideProgressionCue(d.program,'curl',d.active.prescription.curl)")
      assert not any(w in live.lower() for w in ['essaie','vise','incrément','depuis au moins deux semaines']),live
      page.get_by_role('button',name='Guide',exact=False).click()
      late=page.locator('#techdialog[open]')
      after_gap=late.locator('.techcoach p').first.inner_text()
      assert after_gap==live,(after_gap,live)
      late.get_by_role('button',name='Retour à la série',exact=True).click()
      now_shift(clock)
      page.reload(wait_until='domcontentloaded')
      now_shift(clock)
      page.wait_for_function('!!d.active')
      page.get_by_role('button',name='Reprendre',exact=False).first.click()
      assert page.evaluate(snapshot)==before
      page.locator('#kg').fill('20')
      print(json.dumps({'same_program_18_day_gap':after_gap,'stored_plan_unchanged':True,'native_reload_resume':True}),flush=True)
     if cycle_no==1 and i==9:
      assert ('passages comparables sont stables' in tip) is (candidate and stagnant),tip
      if not candidate or not stagnant: assert 'essaie' in tip,tip
     if cycle_no==1 and i>=15: assert 'passages comparables sont stables' not in tip,tip
     trajectory.append({'cycle':cycle_no,'exposure':exposures,'index':i+1,'key':key,'dose':row,'tip':tip})
     print(json.dumps(trajectory[-1]),flush=True)
     if cycle_no==2 and exposures==1:
      assert not any(w in tip.lower() for w in ['essaie','vise','incrément']),tip
    low=int(row['reps'].split()[0].split('–')[0].split('-')[0])
    page.locator('#feel').select_option('normal')
    page.locator('#reps').fill(str(low+(min(3,exposures//2) if not stagnant else 0)))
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
 for i in range(weeks*3+6):
  if i==weeks*3:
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
   page.locator('#pfreq').select_option('3')
   page.get_by_role('button',name='Valider',exact=True).click()
   assert page.evaluate("id=>d.program.id!==id&&d.program.completed===0&&d.programHistory.at(-1).id===id&&d.strideReviewedCycleId===id",prior_id)
   assert page.evaluate("JSON.stringify(d.history)")==initial_history
   renew=page.evaluate('d.program.started')
  if i>=weeks*3:
   pos=i-weeks*3
   now_shift(renew+(pos//3*7+[0,2,4][pos%3])*86400000)
  day=i//3*7+[0,2,4][i%3]
  if i<weeks*3: page.clock.set_fixed_time(t0+timedelta(days=day))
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
   assert i>=weeks*3 and page.evaluate("d.program.completed<d.program.frequency")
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
  if i==weeks*3:
   # The new forecast is not written into the active workout, or restored from it.
   page.reload(wait_until='domcontentloaded')
   page.wait_for_function('!!d.active')
   page.get_by_role('button',name='Reprendre',exact=False).first.click()
   assert seen==page.evaluate("()=>({plan:d.active.plan,details:d.active.prescription})"),'session active changed on reload'
  if cycle_no==1 and i==9 and stagnant:
   proof = page.evaluate('''() => {
    const k='curl',p=d.program,dose=d.active.prescription[k],now=Date.now();
    const samples=d.history.filter(h=>h.originalPlan?.includes(k));
    const attempt=samples[1];
    const validSections=[['rest',d0=>d0.originalPrescription[k].rest+=10],['duplicate ordinal',d0=>{d0.sessionNumber=samples[2].sessionNumber}],['other room',d0=>{d0.gym='Salle B fictive'}],['different reps',d0=>{d0.logs.find(z=>z.k===k).reps+=1}]];
    return validSections.map(([label,change])=>{
     const snapshot=structuredClone(d.history),before=strideProgressionCue(p,k,dose);
     change(attempt);
     const after=strideProgressionCue(p,k,dose);
     for(const [i,h] of snapshot.entries()) Object.assign(d.history[i],h);
     return [label,before,after];
    });
   }''')
   for label,before,after in proof:
    assert ('passages comparables sont stables' in before) is candidate,(label,before)
    assert 'passages comparables sont stables' not in after,(label,after)
   print(json.dumps({'negative_probes':proof}),flush=True)
  complete()
  assert page.evaluate("d.program.completed===d.history.filter(h=>h.programId===d.program.id).length && d.history.at(-1).closureKind==='finished'")
  if i>=weeks*3:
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
  assert page.locator('.journal-target').count()>0
  clean={k:{field:v for field,v in row.items() if field not in ('cycleTarget','cycleIntent')} for k,row in seen['details'].items()}
  print(json.dumps({'scenario':scenario,'anchor':mode,'session':i+1,'kind':desired['kind'],'intent':sorted(intents),'plan':seen['plan'],'dose':clean,'targets':targets,'sets':len(prior['logs'])}),flush=True)
 assert len(cases)==weeks*3+6
 assert any(z['cycle']==1 and z['index']==10 for z in trajectory),trajectory
 assert any(z['cycle']==1 and z['index']==18 for z in trajectory),trajectory
 assert any(z['cycle']==2 for z in trajectory),trajectory
 b.close()
srv.shutdown()

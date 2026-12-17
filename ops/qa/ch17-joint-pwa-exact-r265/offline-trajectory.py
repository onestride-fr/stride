from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from datetime import datetime,timezone,timedelta
import threading,sys,json,os,math,hashlib,socket
from urllib.request import urlopen
from uuid import uuid4
root=Path(sys.argv[1]).resolve()
focus=sys.argv[2]
secondary=(os.environ.get('SECONDARY') or '').split(',') if os.environ.get('SECONDARY') else []
experience=os.environ.get('EXPERIENCE','familiar')
expect_advice=os.environ.get('EXPECT_ADVICE')=='yes'
candidate=sys.argv[3]=='1'
weeks=int(sys.argv[4])
scenario='slot-renewal'
key=sys.argv[5]
level=sys.argv[7] if len(sys.argv)>7 else 'regular'
switch_venue=len(sys.argv)>6 and sys.argv[6]=='switch'
negatives_done=False
offline=False
refused=0
expected_joint='8871cd8ecdf074a71c6bc9ed610622ad1ce512923888e43d693ee113129e19d4'
assert hashlib.sha256((root/'index.html').read_bytes()).hexdigest()==expected_joint
assert candidate and expect_advice
dialogs=[]
trajectory=[]
cycle_no=1
exposures=0
fatigue_at=None
fresh_after_fatigue=0
native_rebound=False
date_offset=0
class Handler(SimpleHTTPRequestHandler):
 def __init__(self,*a,**kw):super().__init__(*a,directory=str(root),**kw)
 def do_GET(self):
  global refused
  if offline:
   refused+=1
   self.connection.shutdown(socket.SHUT_RDWR)
   self.connection.close()
   return
  super().do_GET()
 def log_message(self,*a):pass
srv=ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=srv.serve_forever,daemon=True).start()
origin=f'http://127.0.0.1:{srv.server_port}/'
cases=[]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ['STRIDE_CHROMIUM'],args=['--no-sandbox','--no-proxy-server','--disable-dev-shm-usage','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1, EXCLUDE localhost'])
 ctx=b.new_context(timezone_id='Europe/Paris',viewport={'width':390,'height':844},service_workers='allow')
 page=ctx.new_page()
 page.on('dialog',lambda d:(dialogs.append(d.message),d.accept()))
 page.goto(origin,wait_until='domcontentloaded')
 page.wait_for_function('!!navigator.serviceWorker.controller && navigator.serviceWorker.controller.state===\'activated\'')
 assert page.evaluate('typeof strideCycleMixedGrowthGoal')=='function'
 assert page.evaluate('typeof strideCyclePlannedFatigueBreak')=='function'
 t0=datetime(2026,1,5,18,tzinfo=timezone.utc)
 page.clock.set_fixed_time(t0)
 page.evaluate("""([focus,key,level,secondary,experience])=>{
 const gym='Salle fictive';d={gym,birthDate:'1984-07-01',strideGymConfirmed:true,strideGoalsConfirmed:true,focus,secondary,preferredFrequency:3,lastDuration:45,level,strideSeriesPreference:'two',strideResistanceExperience:experience,coachScreen:'none',history:[],health:[],photos:[],readiness:[],settings:{}};
 profiles={current:'synthetic',items:{synthetic:{name:'Témoin fictif',data:d}}};
 gyms={[gym]:{present:['bike','press','incline','pec','row','lat','leg','ham','hip','shoulder','tri','curl','pal','dead','calf','cablefly','dbpress','seatedcalf','overheadtri','abduct','kick','highrow','lowrow','legext','lyingham','lateral','rear','triext','adduct','hack','crunch'],absent:[]}};
 show('home');save();programDialog();programSetup();
 }""",[focus,key,level,secondary,experience])
 page.evaluate('manualProgram()')
 page.locator('#pweeks').select_option(str(weeks))
 page.locator('#pfreq').select_option('3')
 page.get_by_role('button',name='Valider',exact=True).click()
 assert page.evaluate("d.program.frequency===3 && d.program.completed===0 && !d.history.length")
 def now_shift(ms):
  page.clock.set_fixed_time(datetime.fromtimestamp(ms/1000,timezone.utc))
 def complete():
  global exposures,fresh_after_fatigue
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
   if switch_venue and cycle_no==2 and exposures==0 and st['k']==key:
    assert kg.input_value() in ('','0','0.0','0.00'),('charge transferred',key,kg.input_value())
   kg.fill('20')
   goal=page.evaluate("()=>{const a=d.active;return a.prescription[a.plan[a.i]].cycleTarget||null}")
   slot=page.evaluate('d.active.s+1')
   if goal and goal['action']=='reps_advisory' and goal['slot']==slot:
    assert int(page.locator('#reps').input_value())!=goal['target'],('optional target applied automatically',goal,st)
   if st['k']==key:
    row=page.evaluate("k=>d.active.prescription[k]",key)
    if page.evaluate('d.active.s===0'):
     exposures+=1
     if fatigue_at is not None and cycle_no==1:fresh_after_fatigue+=1
     trajectory.append({'cycle':cycle_no,'exposure':exposures,'index':i+1,'key':key,'dose':row})
    low=int(row['reps'].split()[0].split('–')[0].split('-')[0])
    local_index=i%(weeks*3)
    high=int(row['reps'].split()[0].split('–')[-1].split('-')[-1])
    first_progress=math.ceil(weeks*.45)*3
    target_rep=low if slot!=2 else min(high-1,low+1+int(local_index>=first_progress-2)+int(local_index>=first_progress+3))
    if fatigue_at is not None and cycle_no==1 and slot==2:target_rep=min(high-1,low+min(fresh_after_fatigue,3))
    page.locator('#feel').select_option('easy' if slot==2 else 'normal')
    page.locator('#reps').fill(str(target_rep))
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
 for i in range(2*weeks*3):
  if i==weeks*3:
   cycle_no=2
   exposures=0
   prior_id=page.evaluate("d.program.id")
   initial_history=page.evaluate("JSON.stringify(d.history)")
   assert page.evaluate('d.program.completed===d.program.total')
   last=page.evaluate('d.history.at(-1).end')
   gap=2
   now_shift(last+gap*86400000)
   # Only venue/equipment fixtures change here, never the existing journal.
   if switch_venue:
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
  # 18 idle days before a later slot of each cycle, with remaining dates shifted.
  pos=i%(weeks*3)
  gap_slot=weeks*3-2
  ordinary_day=pos//3*7+[0,2,4][pos%3]+(18 if pos>=gap_slot else 0)
  if i>=weeks*3:
   now_shift(renew+ordinary_day*86400000)
  day=ordinary_day+(date_offset if cycle_no==1 else 0)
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
  row=seen['details'].get(key)
  positive=(row or {}).get('cycleTarget',{}).get('action')=='reps_advisory'
  if pos==gap_slot: assert not positive,('stale proof',key,i+1,row)
  if cycle_no==2 and exposures<2:
   assert not positive, ('old-cycle carry-over',key,i+1,row)
  if positive and not offline:
   # The first earned advice has appeared in Parcours and this workout is
   # launched. Cut the server before resuming the exact active state.
   offline=True
   ctx.set_offline(True)
   probe=origin+'server-cut-'+uuid4().hex
   try:urlopen(probe,timeout=5)
   except OSError:pass
   else:raise AssertionError('origin is still responding')
   assert page.evaluate("""async u=>{try{await fetch(u,{cache:'no-store'});return false}catch{return true}}""",probe)
  if i==weeks*3 or positive and not negatives_done:
   # Reload the real active session while its prescription is already saved.
   prior_snapshot=page.evaluate("JSON.stringify([d.active,d.history,d.program])")
   response=page.reload(wait_until='domcontentloaded')
   if offline:
    assert response.from_service_worker
    assert hashlib.sha256(response.body()).hexdigest()==expected_joint
    assert page.evaluate("navigator.serviceWorker.controller?.state==='activated'")
   page.wait_for_function('!!d.active')
   page.get_by_role('button',name='Reprendre',exact=False).first.click()
   assert seen==page.evaluate("()=>({plan:d.active.plan,details:d.active.prescription})"),'session active changed on reload'
   assert page.evaluate("JSON.stringify([d.active.plan,d.active.prescription,d.active.logs,d.program,d.history])")==page.evaluate("""serialized=>{const [a,h,p]=JSON.parse(serialized);return JSON.stringify([a.plan,a.prescription,a.logs,p,h])}""",prior_snapshot)
  if positive and fatigue_at is None and cycle_no==1:
   # Enter a real partial closure before the station. The prior dates are
   # controlled only by waiting for the normal workout timer at the UI.
   page.locator('#strideCardioAction').click()
   end=page.evaluate('d.active.cardioTimer.end')
   now_shift(end+1000)
   page.evaluate('strideUpdateCardioAction()')
   page.locator('#strideCardioAction').click()
   menu=page.get_by_role('button',name='Options de la séance',exact=True)
   if menu.is_visible():
    menu.click()
    page.get_by_role('button',name='Terminer la séance maintenant',exact=True).click()
   else:
    page.get_by_role('button',name='Terminer',exact=True).click()
   page.locator('#stopreason').select_option('fatigue')
   page.get_by_role('button',name='Enregistrer mon bilan',exact=True).click()
   page.wait_for_function('!d.active')
   fatigue=page.evaluate("""k=>{const h=d.history.at(-1),p=d.program;return {end:h.end,
    partial:h.partial,reason:h.feedback.stopReason,planned:h.originalPlan.includes(k),
    attempted:h.logs.some(z=>z.k===k),recorded:h.logs.some(z=>z.durationSeconds>0),completed:p.completed};}""",key)
   assert fatigue['partial'] and fatigue['reason']=='fatigue' and fatigue['planned'] and fatigue['recorded'] and not fatigue['attempted'] and fatigue['completed']==i,fatigue
   fatigue_at=fatigue['end']
   date_offset=3
   now_shift(fatigue_at+3*86400000)
   persisted=page.evaluate('JSON.stringify(d.history)')
   page.evaluate("show('journey')")
   page.locator('button[onclick="strideUpcomingSession()"]').click()
   dlg=page.locator('#strideUpcomingSession[open]');dlg.wait_for()
   checked=page.evaluate("strideRouteProgramAt(d.program,d.program.completed,strideRouteTarget())")
   witness=checked['details'][key]['cycleTarget']
   assert witness['action']==('hold' if candidate else 'reps_advisory'),witness
   if candidate: assert witness['reason']=='recent_planned_fatigue' and 'arrêt pour fatigue' in dlg.inner_text()
   assert page.evaluate('JSON.stringify(d.history)')==persisted
   dlg.evaluate('(x)=>x.close()')
   page.evaluate("show('home')")
   page.get_by_role('button',name='C’est parti',exact=False).first.click()
   if page.locator('[data-stride-ordinary-launch]').count():page.locator('[data-stride-ordinary-launch]').click()
   page.wait_for_function('!!d.active')
   seen=page.evaluate("()=>({plan:d.active.plan,details:d.active.prescription})")
   assert checked['plan']==seen['plan'] and checked['details']==seen['details']
   row=seen['details'].get(key)
   desired=checked
   positive=(row or {}).get('cycleTarget',{}).get('action')=='reps_advisory'
   print(json.dumps({'stopProof':fatigue,'returnAdvice':witness}),flush=True)
  elif candidate and fatigue_at is not None and cycle_no==1 and positive and not native_rebound:
   assert fresh_after_fatigue>=2,(i,key,row,fresh_after_fatigue)
   native_rebound=True
   print(json.dumps({'reopenedAfterFresh':fresh_after_fatigue,'exercise':key,'session':i+1,'reopenedAdvice':row['cycleTarget']}),flush=True)
  if positive and not negatives_done:
   assert expect_advice and row['cycleTarget']['slot']==2,row
   print(json.dumps({'native_optional':True,'key':key,'session':i+1,'dose':row}),flush=True)
   negatives_done=True
  complete()
  assert page.evaluate("d.program.completed===d.history.filter(h=>h.programId===d.program.id&&h.closureKind==='finished').length && d.history.at(-1).closureKind==='finished'")
  if i>=weeks*3:
   assert page.evaluate("id=>JSON.stringify(d.history.filter(h=>h.programId===id))",prior_id)==initial_history
  prior=page.evaluate("d.history.at(-1)")
  targets={k:v['cycleTarget'] for k,v in seen['details'].items() if 'cycleTarget' in v}
  progressions=sum(t['action'] in ('load','reps','reps_advisory') for t in targets.values())
  if intents:
   assert progressions<=2
   if 'Construction sur un repère' in intents: assert progressions<=1
   if intents.intersection({'Repères de départ','Consolidation du cycle'}): assert progressions==0
  cases.append(targets)
  page.evaluate("show('history');sessionDetail(d.history.length-1)")
  assert page.locator('.journal-target').count()>0
  clean={k:{field:v for field,v in row.items() if field not in ('cycleTarget','cycleIntent')} for k,row in seen['details'].items()}
  ledger=[[z.get(k) for k in ('k','kg','loadKind','reps','feel','setNumber','status','durationSeconds','gym')] for z in prior['logs']]
  print(json.dumps({'scenario':scenario,'cycle':cycle_no,'session':i+1,'kind':desired['kind'],'plan':seen['plan'],'dose':clean,'targets':targets,'sets':len(prior['logs']),'ledger':ledger}),flush=True)
 assert len(cases)==weeks*6
 counts=[sum(row.get(key,{}).get('action')=='reps_advisory' for row in cases[i*weeks*3:(i+1)*weeks*3]) for i in range(2)]
 print(json.dumps({'numbered_targets':counts,'key':key,'exposures':[sum(x['cycle']==i for x in trajectory) for i in (1,2)],'switch_venue':switch_venue}),flush=True)
 assert not any(counts) if not expect_advice else True
 assert all(any(z['cycle']==i for z in trajectory) for i in (1,2)),trajectory
 if expect_advice: assert any(counts) and negatives_done and fatigue_at is not None,('no native gain',key,counts,trajectory)
 assert offline and refused>0
 print(json.dumps({'offlineNativeClosures':len(cases),'refusedByOrigin':refused,'sha256':expected_joint,'stage': 'full native return workflow'}),flush=True)
 if candidate:assert native_rebound,('missing true rebound after two post-fatigue workouts',key,counts,trajectory)
 b.close()
srv.shutdown()

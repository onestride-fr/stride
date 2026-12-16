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
proof_options={}
proof_view=[]
base_name='station comparée'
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
 const gym='Salle fictive';d={gym,birthDate:'1984-07-01',strideGymConfirmed:true,strideGoalsConfirmed:true,focus,secondary:[],preferredFrequency:3,lastDuration:60,level:focus==='strength'?'advanced':'regular',strideResistanceExperience:focus==='glutes'?'new':'familiar',coachScreen:'none',history:[],health:[],photos:[],readiness:[],settings:{}};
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
 def scenario_snapshot():
  return page.evaluate("()=>structuredClone({d,gyms})")
 def restore_snapshot(snapshot):
  page.evaluate("""x=>{d=x.d;gyms=x.gyms;profiles.items[profiles.current].data=d}""",snapshot)
 def preview():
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
  titles=page.evaluate("keys=>keys.map(k=>strideGuidedTextStep(k)?E[k][0]:strideRouteExerciseName(k))",desired['plan'])
  assert dlg.locator('.stride-route-preview-row .journey-step b').all_inner_texts()==titles
  return dlg,desired
 def complete(proof_key=None, proof_action=None):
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
   if st['k']==proof_key and page.evaluate('d.active.s===0'):
    page.get_by_role('button',name='Guide',exact=False).click()
    guide=page.locator('#techdialog[open]')
    tip=guide.locator('.techcoach p').first.inner_text()
    if proof_action=='hold':
     assert 'données disponibles ne justifient pas de hausse' in tip,tip
    else:
     assert 'vise' in tip,tip
    proof_view.append([proof_key,proof_action,tip])
    guide.get_by_role('button',name='Retour à la série',exact=True).click()
   if goal and goal['action']=='reps' and goal['slot']==page.evaluate('d.active.s+1'):
    assert int(page.locator('#reps').input_value())==goal['target'],(goal,st)
   page.locator('#feel').select_option('easy')
   if follow_targets:
    reps=page.locator('#reps')
    reps.fill(str(max(10,int(reps.input_value() or 0))))
   else:
    lower=page.evaluate("""()=>{const a=d.active, r=a.prescription[a.plan[a.i]]?.reps||'';return Number(String(r).match(/^\\d+/)?.[0]||10)}""")
    page.locator('#reps').fill(str(lower+2 if focus=='strength' and lower==6 else lower))
   page.locator('#strideWorkSetAction').click()
  assert page.evaluate('d.active.i>=d.active.plan.length')
  page.locator('button[onclick="finish()"]').click()
  page.get_by_role('button',name='Enregistrer mon bilan').click()
  page.wait_for_function('!d.active')
 for i in range(weeks*3):
  day=i//3*7+[0,2,4][i%3]
  page.clock.set_fixed_time(t0+timedelta(days=day))
  dlg,desired=preview()
  witness=None
  strengths={k:row.get('strengthPhase') for k,row in desired['details'].items() if row.get('strengthPhase')}
  print(json.dumps({'index':i+1,'strength':strengths,'control':focus}),flush=True)
  prior=page.evaluate("JSON.stringify(d.history)")
  if focus=='strength' and i>=12 and not proof_options:
   edge=next(((k,stage) for k,stage in strengths.items() if stage=='continue'),None)
   if edge:
    k,_=edge
    snap=scenario_snapshot()
    clock=page.evaluate('Date.now()')
    dlg.evaluate('(x)=>x.close()')
    for problem in ['gap','reprise autre salle','duplicate']:
     restore_snapshot(snap)
     now_shift(clock)
     if problem=='gap':
      last=page.evaluate('k=>d.history.filter(h=>h.originalPrescription?.[k]?.strengthPhase).at(-1).end',k)
      now_shift(last+17*86400000)
     else:
      page.evaluate("""({key,problem})=>{
       const series=d.history.filter(h=>h.originalPrescription?.[key]?.strengthPhase).at(-1);
       if(problem==='duplicate')series.logs.filter(z=>z.k===key)[2].setNumber=2;
       else series.resumeEvents=[{fromGym:series.gym,toGym:'Salle B fictive'},{fromGym:'Salle B fictive',toGym:series.gym}];
      }""",{'key':k,'problem':problem})
     probe,advised=preview()
     dose=advised['details'].get(k,{})
     proof_options[problem]=dose
     print(json.dumps({'probe':problem,'key':k,'dose':dose}),flush=True)
     probe.evaluate('(x)=>x.close()')
    for name in ['reprise autre salle','duplicate']:
     assert (proof_options[name].get('strengthPhase')=='continue') is (not candidate),proof_options
    if candidate: assert proof_options['gap'].get('strengthPhase')!='continue',proof_options
    # The last probe remains in the synthetic history: launch it and reload for real.
    original=page.evaluate('JSON.stringify(d.history)')
    page.evaluate("show('home')")
    page.get_by_role('button',name='C’est parti',exact=False).first.click()
    if page.locator('[data-stride-ordinary-launch]').count():page.locator('[data-stride-ordinary-launch]').click()
    page.wait_for_function('!!d.active')
    observed=page.evaluate('k=>d.active.prescription[k]',k)
    assert observed==proof_options['duplicate'],(observed,proof_options)
    state=page.evaluate('JSON.stringify(d.active)')
    page.reload(wait_until='domcontentloaded')
    page.wait_for_function('!!d.active')
    assert state==page.evaluate('JSON.stringify(d.active)')
    assert original==page.evaluate('JSON.stringify(d.history)')
    print(json.dumps({'native_probe_launch_and_reload':k,'dose':observed}),flush=True)
    # Restore the fictitious sandbox so normal long-run histories stay paired.
    restore_snapshot(snap)
    page.evaluate('save()')
    now_shift(clock)
    assert page.evaluate('JSON.stringify(d.history)')==prior
    dlg,desired=preview()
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
  if i==12 or witness:
   state=page.evaluate('JSON.stringify([d.program,d.history,d.active])')
   page.reload(wait_until='domcontentloaded')
   page.wait_for_function('!!d.active')
   assert state==page.evaluate('JSON.stringify([d.program,d.history,d.active])')
   page.get_by_role('button',name='Reprendre →',exact=True).click()
  complete(*(witness or (None,None)))
  assert page.evaluate("d.program.completed===d.history.length && d.history.at(-1).closureKind==='finished'")
  prior=page.evaluate("d.history.at(-1)")
  targets={k:v['cycleTarget'] for k,v in seen['details'].items() if 'cycleTarget' in v}
  progressions=sum(t['action'] in ('load','reps') for t in targets.values())
  if intents:
   assert progressions<=2
   if 'Construction sur un repère' in intents: assert progressions<=1
   if intents.intersection({'Repères de départ','Consolidation du cycle'}): assert progressions==0
  cases.append((targets,strengths))
  page.evaluate("show('history');sessionDetail(d.history.length-1)")
  assert page.locator('.journal-target').count()>0
  clean={k:{field:v for field,v in row.items() if field not in ('cycleTarget','cycleIntent')} for k,row in seen['details'].items()}
  print(json.dumps({'strengthPhases':strengths,'session':i+1,'kind':desired['kind'],'intent':sorted(intents),'plan':seen['plan'],'dose':clean,'targets':targets,'sets':len(prior['logs'])}),flush=True)
 assert len(cases)==weeks*3
 if focus=='strength':
  assert proof_options, 'aucune continuation observée dans le parcours réel'
  assert any('start' in y.values() for _,y in cases)
  assert all(not y for _,y in cases[:3]+cases[-3:])
 else:
  assert all(not y for _,y in cases)
  assert any(t['action']=='reps' for x,_ in cases[3:-3] for t in x.values())
 b.close()
srv.shutdown()

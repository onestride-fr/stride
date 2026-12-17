from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from datetime import datetime,timezone,timedelta
import threading,sys,json,hashlib,os
from urllib.request import urlopen
root=Path(sys.argv[1]).resolve()
variant=sys.argv[2]
waves=int(sys.argv[3])
fixture=json.loads(Path(sys.argv[2]).read_text())['native'][int(sys.argv[3])]
variant=fixture['id']
level,focus,secondary,freq,days,lt=[fixture[k] for k in ('level','focus','secondary','freq','days','lt')]
offsets=sorted((d+6)%7 for d in days)
dialogs=[]
cut_origin=False
refused=[]
class Handler(SimpleHTTPRequestHandler):
 def __init__(self,*a,**kw):super().__init__(*a,directory=str(root),**kw)
 def do_GET(self):
  if cut_origin:
   refused.append(self.path)
   self.close_connection=True
   return
  super().do_GET()
 def log_message(self,*a):pass
srv=ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=srv.serve_forever,daemon=True).start()
origin=f'http://127.0.0.1:{srv.server_port}/'
cases=[]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ['STRIDE_CHROMIUM'],args=['--no-sandbox','--no-proxy-server','--disable-dev-shm-usage'])
 ctx=b.new_context(timezone_id='Europe/Paris',viewport={'width':390,'height':844},service_workers='allow' if variant=='regular-two-next-cycle' else 'block')
 ctx.route('**/*',lambda route:route.continue_() if route.request.url.startswith(origin) else route.abort())
 page=ctx.new_page()
 page.on('dialog',lambda d:(dialogs.append(d.message),d.accept()))
 page.goto(origin,wait_until='domcontentloaded')
 t0=datetime(2026,1,5,18,tzinfo=timezone.utc)
 page.clock.set_fixed_time(t0)
 page.evaluate("""f=>{
  localStorage.setItem('onestride-goal-pilot:synthetic','on');
  const gym='Salle fictive',birthDate=(2026-f.age)+'-01-02';
  d={gym,birthDate,strideGymConfirmed:true,strideGoalsConfirmed:true,
   focus:f.focus,secondary:[],preferredFrequency:0,lastDuration:f.lt,
   level:f.level,coachScreen:'none',history:[],health:[],photos:[],readiness:[],settings:{}};
  profiles={current:'synthetic',items:{synthetic:{name:'Témoin CH25',data:d}}};
  const present=['bike','press','incline','pec','row','lat','leg','ham','hip','shoulder','tri','curl','pal','dead','calf','cablefly','dbpress','abduct','kick','kbdead','stepup','legext','highrow','cablelatbar','eq_highpulley','eq_latbar'];
  const absent=f.missingBack?Object.keys(E).filter(k=>!isTimed(k)&&muscleFor(k)==='back'):[];
  gyms={[gym]:{present:present.filter(k=>!absent.includes(k)),absent}};
  show('home');save();
 }""",fixture)
 def reveal(locator):
  locator.evaluate("""e=>{for(let x=e.parentElement;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;}""")
 page.locator('button.home-profile-avatar').click()
 page.get_by_role('button',name='Modifier mon profil').click()
 reveal(page.locator('#strideResistanceExperience'))
 page.locator('#strideResistanceExperience').select_option(fixture['experience'] or 'unspecified')
 assert not page.locator('[data-activity-form],[data-assistance="ebike"],#strideDailyContextTitle').count()
 page.locator('#profilepicker').get_by_role('button',name='Enregistrer',exact=True).click()
 assert page.evaluate("d.strideResistanceExperience||''")==fixture['experience']
 page.evaluate("goalEditor(true)")
 day_names={1:'lundi',2:'mardi',3:'mercredi',4:'jeudi',5:'vendredi',6:'samedi',0:'dimanche'}
 day_list=', '.join(day_names[d] for d in days[:-1])+' et '+day_names[days[-1]]
 page.locator('#goaltext').fill("Je peux m’entraîner uniquement le "+day_list+".")
 page.locator('#aibutton').click()
 page.locator('[data-stride-days-draft]').get_by_role('button').click()
 assert page.locator('#preferredfreq').input_value()==str(freq) and page.evaluate('!d.program')
 reveal(page.locator('#sports'))
 page.locator('#sports').fill(fixture['sports']['text'])
 page.locator('#sportfreq').select_option(str(fixture['sportFrequency']))
 page.locator('#strideIntakeDuration').select_option(str(lt))
 page.locator('#focus').select_option(focus)
 remove=page.get_by_role('button',name='Retirer cet objectif')
 while remove.count():remove.first.click()
 for goal in secondary:page.locator('#secondaryPicker').select_option(goal)
 assert not page.locator('[data-activity-form],[data-assistance="ebike"],#strideDailyContextTitle').count()
 page.get_by_role('button',name='Créer mon programme personnalisé').click()
 page.wait_for_function('!!d.program')
 snap=page.evaluate("""()=>({age:strideAge(),level:d.level,experience:d.strideResistanceExperience||'',sport:d.sports||'',
   sportFrequency:d.sportFrequency||0,frequency:d.program.frequency,days:d.program.strideWeekdays,focus:d.program.focus,secondary:d.program.secondary,
   dailyContextWriters:Object.keys(d).filter(k=>/daily.*(context|habit)|habit.*(work|bike)/i.test(k)),
   id:d.program.id,roles:weekKinds(d.program)})""")
 expected={k:fixture[k] for k in ('age','level','experience','sportFrequency','freq','days','focus','secondary')}
 expected['frequency']=expected.pop('freq');expected['sport']=fixture['sports']['text'];expected['dailyContextWriters']=[]
 assert all(snap[k]==v for k,v in expected.items()),(snap,expected)
 assert page.evaluate('!d.active&&!d.history.length&&d.program.completed===0')
 def now_shift(ms):
  page.clock.set_fixed_time(datetime.fromtimestamp(ms/1000,timezone.utc))
 state="JSON.stringify([d.program,d.history,d.active,gyms,d.sports,d.sportFrequency,d.strideResistanceExperience])"
 stable=page.evaluate(state)
 page.evaluate("show('journey')")
 page.locator('button[onclick^="strideUpcomingSession("]').first.click()
 dlg=page.locator('#strideUpcomingSession[open]')
 prep=page.evaluate("target=>{const p=d.program, a=strideRouteProgramAt(p,p.completed,target), o=strideQaOrdinaryChoice(a,target,p);return o?strideRouteOrdered(o,strideRouteProgramKey(p,target),strideRouteFull(o)):a}",lt)
 assert prep['valid'] and prep['kind'] not in ['recovery','mobility'],(variant,prep)
 shown=dlg.locator('.stride-route-preview-row .journey-step b').all_text_contents()
 labels=page.evaluate("keys=>keys.map(k=>strideGuidedTextStep(k)?E[k][0]:strideRouteExerciseName(k))",prep['plan'])
 assert labels==shown and page.evaluate(state)==stable
 if fixture.get('missingBack'):
  assert page.evaluate("x=>!x.some(k=>!isTimed(k)&&muscleFor(k)==='back')",prep['plan'])
 dlg.get_by_role('button',name='Retour au parcours').click()
 assert page.evaluate(state)==stable
 page.evaluate("show('home')")
 page.locator('#duration').select_option(str(lt))
 page.get_by_role('button',name='C’est parti',exact=False).first.click()
 if page.locator('[data-stride-ordinary-launch]').count():page.locator('[data-stride-ordinary-launch]').click()
 page.wait_for_function('!!d.active')
 assert page.evaluate('d.active.plan')==prep['plan'] and page.evaluate('d.active.prescription')==prep['details']
 active=page.evaluate(state)
 page.reload(wait_until='domcontentloaded');page.wait_for_function('!!d.active')
 assert page.evaluate(state)==active
 page.get_by_role('button',name='Reprendre →',exact=True).click()
 def close():
  for n in range(110):
   st=page.evaluate("""()=>({now:Date.now(),i:d.active.i,n:d.active.plan.length,rest:d.active.rest,k:d.active.plan[d.active.i],timed:!!document.querySelector('#strideCardioAction')})""")
   if st['i']>=st['n']:break
   if st['rest']:
    now_shift(max(st['rest'],st['now'])+1000)
    page.locator('button[onclick="strideFinishExerciseRest(d.active)"]').click()
    continue
   if st['timed']:
    page.locator('#strideCardioAction').click()
    now_shift(page.evaluate("d.active.cardioTimer.end")+1000)
    page.evaluate("strideUpdateCardioAction()")
    page.locator('#strideCardioAction').click()
    continue
   if page.locator('#kg').count():page.locator('#kg').fill('10')
   page.locator('#reps').fill('10')
   page.locator('#strideWorkSetAction').click()
  assert page.evaluate('d.active.i>=d.active.plan.length')
  page.locator('button[onclick="finish()"]').click()
  page.get_by_role('button',name='Enregistrer mon bilan').click()
  page.wait_for_function('!d.active')
 close()
 assert page.evaluate("p=>d.history.length===1&&d.history[0].closureKind==='finished'&&d.program.id===p&&d.program.completed===1",snap['id'])
 kept=page.evaluate(state)
 page.evaluate('goalEditor(false)')
 page.locator('#focus').select_option('balanced' if focus!='balanced' else 'glutes')
 page.get_by_role('button',name='Annuler',exact=True).click()
 assert page.evaluate(state)==kept
 def activate_existing():
  page.evaluate("show('home')")
  page.get_by_role('button',name='C’est parti',exact=False).first.click()
  if page.locator('[data-stride-ordinary-launch]').count():page.locator('[data-stride-ordinary-launch]').click()
  page.wait_for_function('!!d.active')
 def preview_current():
  count=page.evaluate('d.program.completed')
  page.evaluate("show('journey')")
  page.locator('button[onclick^="strideUpcomingSession('+str(count)+',"]').first.click()
  return page.locator('#strideUpcomingSession[open]')
 for i in range(1,freq+1):
  page.clock.set_fixed_time(t0+timedelta(days=(i//freq)*7+offsets[i%freq]))
  dlg=preview_current()
  recovery=dlg.get_by_role('button',name='Passer cette récupération')
  hist=page.evaluate("JSON.stringify(d.history)")
  if recovery.count():
   recovery.click()
   assert page.evaluate("JSON.stringify(d.history)")==hist
  else:
   dlg.get_by_role('button',name='Retour au parcours').click()
   activate_existing();close()
   assert page.evaluate("h=>JSON.stringify(d.history.slice(0,-1))===h",hist)
  assert page.evaluate('d.program.completed')==i+1
 comparable=page.evaluate("""()=>{const h=d.history,a=h[0], b=h.find((x,i)=>i>0&&x.sessionKind===a.sessionKind);if(!b)return [];
 return (a.originalPlan||[]).filter(k=>b.originalPlan?.includes(k)&&a.logs.some(z=>z.k===k&&z.status==='complete')&&b.logs.some(z=>z.k===k&&z.status==='complete'));}""")
 assert comparable, (variant,'no comparable movement from native closes')
 page.clock.set_fixed_time(t0+timedelta(days=35))
 active_before=page.evaluate(state)
 dlg=preview_current()
 after_gap=dlg.inner_text()
 assert page.evaluate(state)==active_before
 optional=dlg.get_by_role('button',name='Passer cette récupération')
 if optional.count():
  optional.click()
  dlg=preview_current()
 dlg.get_by_role('button',name='Retour au parcours').click()
 activate_existing()
 during=page.evaluate(state)
 if variant=='regular-two-next-cycle':
  page.wait_for_function('!!navigator.serviceWorker.controller')
  cached=page.evaluate("async()=>{const r=await navigator.serviceWorker.ready;return !!r.active}")
  assert cached
  cut_origin=True
  try:
   urlopen(origin+'uncached-ch25-probe',timeout=3)
  except OSError:
   assert '/uncached-ch25-probe' in refused
  else:
   raise AssertionError('origin still served uncached probe')
  ctx.set_offline(True)
  response=page.reload(wait_until='domcontentloaded')
  assert response.from_service_worker and page.evaluate(state)==during
  cut_origin=False
  ctx.set_offline(False)
  print('PWA: origin independently refused the probe; exact active state reloaded through worker; network restored, no version change.',flush=True)
 page.reload(wait_until='domcontentloaded');page.wait_for_function('!!d.active')
 assert page.evaluate(state)==during
 prior_history=page.evaluate("JSON.stringify(d.history)")
 page.get_by_role('button',name='Reprendre →',exact=True).click()
 close()
 assert page.evaluate("h=>JSON.stringify(d.history.slice(0,-1))===h",prior_history)
 frozen=page.evaluate(state)
 page.reload(wait_until='domcontentloaded')
 assert page.evaluate(state)==frozen
 print(json.dumps({'variant':variant,'comparableExerciseKeys':comparable,'journalClosures':page.evaluate('d.history.length'),
  'completed':page.evaluate('d.program.completed'),'gapPreview':after_gap.splitlines()[:7],'reloadNoDuplicate':True},ensure_ascii=False),flush=True)
 if variant=='regular-two-next-cycle':
  for i in range(page.evaluate('d.program.completed'),page.evaluate('d.program.total')):
   page.clock.set_fixed_time(t0+timedelta(days=42+(i//freq)*7+offsets[i%freq]))
   hist=page.evaluate("JSON.stringify(d.history)")
   activate_existing();close()
   assert page.evaluate("h=>JSON.stringify(d.history.slice(0,-1))===h",hist)
   assert page.evaluate('d.program.completed')==i+1
  closed=page.evaluate("JSON.stringify(d.history)")
  previous_program=page.evaluate("d.program")
  prev_archived=page.evaluate("(d.programHistory||[]).length")
  page.evaluate("show('home')")
  page.get_by_role('button',name='Bilan et prochain programme',exact=False).first.click()
  entry=page.get_by_role('button',name='Actualiser ou confirmer mes objectifs',exact=False)
  assert entry.count()==1
  entry.click()
  confirm=page.get_by_role('button',name='Valider mes objectifs et voir le prochain programme',exact=False)
  assert confirm.count()==1
  confirm.click()
  assert page.evaluate("JSON.stringify(d.history)")==closed
  still_old=page.evaluate("d.program")
  assert still_old==previous_program
  accept=page.get_by_role('button',name='Accepter mon programme',exact=True)
  accept.click()
  page.wait_for_function("id=>d.program.id!==id",arg=previous_program['id'])
  assert page.evaluate("d.program.completed===0 && !d.active")
  assert page.evaluate("JSON.stringify(d.history)")==closed
  assert page.evaluate("(d.programHistory||[]).length")==prev_archived+1
  archived=page.evaluate("d.programHistory.at(-1)")
  assert archived.pop('closed')>0 and archived==previous_program
  outcome=page.evaluate("JSON.stringify([d.program,d.programHistory,d.history,d.active])")
  for _ in range(2):
   page.reload(wait_until='domcontentloaded')
   assert page.evaluate("JSON.stringify([d.program,d.programHistory,d.history,d.active])")==outcome
   assert not page.get_by_role('button',name='Accepter mon programme',exact=True).count()
  print(json.dumps({'newCycleCreatedByClick':True,'initialProgress':0,'oldCycleArchivedOnce':True,'previousJournalIncludingLoadsExact':True,
   'twoReloadsNoDuplicate':True,'workerOfflineReloadBeforeClosure':True}),flush=True)
 b.close()
srv.shutdown()

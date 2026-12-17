from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from datetime import datetime,timezone,timedelta
import threading,sys,json,os
root=Path(sys.argv[1]).resolve()
focus=sys.argv[2]
candidate=sys.argv[3]=='1'
material=sys.argv[5]
minutes=int(sys.argv[6])
frequency=int(sys.argv[7])
version=sys.argv[8]
layout=sys.argv[8] if len(sys.argv)>8 else ''
weeks=int(sys.argv[4])
follow_targets=False
coexist=os.getenv('CH15_COEXIST')=='1'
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
 page.evaluate("""([focus,material,minutes,coexist])=>{
 const gym='Salle fictive';d={gym,birthDate:'1984-07-01',strideGymConfirmed:true,strideGoalsConfirmed:true,focus,secondary:[],preferredFrequency:3,lastDuration:minutes,level:'regular',strideResistanceExperience:'familiar',coachScreen:'none',history:[],health:[],photos:[],readiness:[],settings:{}};
 profiles={current:'synthetic',items:{synthetic:{name:'Témoin fictif',data:d}}};
 gyms={[gym]:{present:['bike','press','incline','pec','row','lat','leg','ham','hip','shoulder','tri','curl','pal','dead','calf','cablefly','dbpress','seatedcalf','overheadtri','abduct','kick','dbrow','hammercurl','dblateral','cableflylow','cablebartri','facepull','hack','lyingham','legext','stepup','adduct','backext','pullover','straightpull','kbdead','strideHinge','eq_kettlebell','eq_dumbbells','eq_bench','eq_trx','trxpress','barbench','dbpress'],absent:material==='unavailable'?['hammercurl','dblateral','cableflylow','cablefly','cablebartri','facepull','cablecurl']:[]}};
 if(material!=='press-confirmed') gyms[gym].present=gyms[gym].present.filter(k=>k!=='press');
 if(material==='db-presumed') gyms[gym].present=gyms[gym].present.filter(k=>!['dbpress','eq_dumbbells','eq_bench'].includes(k));
 if(material==='restricted') d.movementRestrictions=['overhead'];
 if(focus==='chest') gyms[gym].absent.push('cableflylow','cablefly','cablebartri','overheadtri','hammercurl','cablecurl','facepull','dblateral');
 if(coexist){
  gyms[gym].absent=gyms[gym].absent.filter(k=>k!=='cablefly');
  gyms[gym].present=gyms[gym].present.filter(k=>k!=='pec');
  gyms[gym].present.push('eq_doublepulley');
 }
 if(material==='calf-absent') gyms[gym].absent.push('seatedcalf');
 if(material==='calf-presumed') gyms[gym].present=gyms[gym].present.filter(k=>k!=='seatedcalf');
 if(material==='cable-only') gyms[gym].absent.push('hammercurl','dblateral','cablebartri','facepull','cablecurl');
 if(material==='free-only') gyms[gym].absent.push('cableflylow','cablefly','cablebartri','facepull','cablecurl');
 if(material==='presumed') gyms[gym].present=gyms[gym].present.filter(k=>!['hammercurl','dblateral','cableflylow','cablefly','cablebartri','facepull','cablecurl'].includes(k));
 localStorage.setItem('onestride-goal-pilot:synthetic','on');
 show('home');save();programDialog();programSetup();
 }""",[focus,material,minutes,coexist])
 page.locator('#pfreq').select_option(str(frequency))
 page.get_by_role('button',name='Accepter mon programme').click()
 assert page.evaluate("f=>d.program.frequency===f && d.program.completed===0 && !d.history.length",frequency)
 proof=page.evaluate("()=>[exercisePresent('press'),exercisePresent('dbpress')]")
 assert proof==[material=='press-confirmed',material!='db-presumed'],proof
 # Imported-history fixture only: healthy dumbbell exposures precede this program.
 page.evaluate("""material=>{
  const gym=d.gym, k=material==='legacy-anchor'?'press':'dbpress';
  for(const day of [12,8]){
   const end=Date.now()-day*86400000;
   d.history.push({programId:'previous-fictitious',start:end-1800000,end,gym,originalGym:gym,once:true,closureKind:'finished',
    originalPlan:[k],originalPrescription:{[k]:{sets:2}},feedback:{difficulty:'normal',fatigue:'normal'},
    logs:[1,2].map(setNumber=>({k,kg:k==='press'?20:9,reps:10,feel:'normal',setNumber,gym,date:end-setNumber*60000,status:'complete'}))});
  }
  save();
 }""",material)
 seed_count=page.evaluate("d.history.length")
 def observe_weeks(moment,expected):
  before=page.evaluate('JSON.stringify([d.program,d.history,d.active,localStorage.getItem(profileKey)])')
  page.evaluate('goalEditor()')
  dialog=page.locator('#goaldialog[open]')
  dialog.wait_for()
  week=dialog.locator('[data-stride-week-at]')
  week.locator('xpath=ancestor::details[1]').locator('summary').first.click()
  duration=dialog.locator('#strideIntakeDuration')
  if duration.count():duration.select_option(str(minutes))
  name=page.evaluate("k=>strideExerciseTitle(k)",expected)
  reject=page.evaluate("k=>strideExerciseTitle(k)", 'press' if expected=='dbpress' else 'dbpress')
  evidence=[]
  for mark in ['1','middle','last']:
   week.select_option(mark)
   dialog.locator('[data-stride-deep-show]').click()
   results=dialog.locator('[data-stride-deep-result]')
   label=results.locator('h4').first.inner_text()
   entries=results.locator('details ul li').all_text_contents()
   if version=='before' and expected=='dbpress':
    if mark=='last': assert any(s.startswith(reject+' ·') for s in entries),(moment,mark,label,entries)
   else:
    assert any(s.startswith(name+' ·') for s in entries),(moment,mark,expected,label,entries)
    assert not any(s.startswith(reject+' ·') for s in entries),(moment,mark,expected,label,entries)
   evidence.append([mark,label,sum(s.startswith(name+' ·') for s in entries)])
  assert before==page.evaluate('JSON.stringify([d.program,d.history,d.active,localStorage.getItem(profileKey)])')
  dialog.get_by_role('button',name='Annuler',exact=True).click()
  print(json.dumps({'milestone':moment,'expectedAnchor':expected,'weeks':evidence}),flush=True)
 expectation='dbpress' if material=='confirmed' else 'press'
 observe_weeks('initial',expectation)
 def now_shift(ms):
  page.clock.set_fixed_time(datetime.fromtimestamp(ms/1000,timezone.utc))
 def complete():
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
   changed={'hammercurl','dblateral','cablefly','cableflylow','cablebartri','seatedcalf','straightpull'}
   advanced=st['k'] in changed
   if advanced and page.evaluate('d.active.s===0'):
    # Source exercise was trained at 20 kg; do not copy it to a new station.
    assert kg.input_value() not in ('20','20.0'),(st,kg.input_value())
   if st['k']=='dbpress' and page.evaluate('d.active.s===0'): assert kg.input_value() not in ('20','20.0'),(st,kg.input_value())
   kg.fill('9' if st['k']=='dbpress' else ('12' if advanced else '20'))
   goal=page.evaluate("()=>{const a=d.active;return a.prescription[a.plan[a.i]].cycleTarget||null}")
   if goal and goal['action']=='reps' and goal['slot']==page.evaluate('d.active.s+1'):
    assert int(page.locator('#reps').input_value())==goal['target'],(goal,st)
   page.locator('#feel').select_option('normal')
   if follow_targets:
    reps=page.locator('#reps')
    reps.fill(str(max(10,int(reps.input_value() or 0))))
   else:
    page.locator('#reps').fill('10')
   page.locator('#strideWorkSetAction').click()
  assert page.evaluate('d.active.i>=d.active.plan.length')
  page.locator('button[onclick="finish()"]').click()
  page.get_by_role('button',name='Enregistrer mon bilan').click()
  page.wait_for_function('!d.active')
 for i in range(weeks*frequency):
  day=i//frequency*7+([0,2,4] if frequency==3 else [0,1,3,5])[i%frequency]
  page.clock.set_fixed_time(t0+timedelta(days=day))
  before=page.evaluate('JSON.stringify([d.program,d.history,d.active])')
  page.evaluate("show('journey')")
  page.locator('button[onclick="strideUpcomingSession()"]').click()
  dlg=page.locator('#strideUpcomingSession[open]');dlg.wait_for()
  assert before==page.evaluate('JSON.stringify([d.program,d.history,d.active])')
  desired=page.evaluate('''() => {
   const p=d.program,target=strideRouteTarget();
   const advised=strideRouteProgramAt(p,p.completed,target);
   const usual=strideQaOrdinaryChoice(advised,target,p);
   return usual ? strideRouteOrdered(usual,strideRouteProgramKey(p,target),strideRouteFull(usual)) : advised;
  }''')
  labels=page.evaluate("keys=>keys.map(k=>strideGuidedTextStep(k)?E[k][0]:strideRouteExerciseName(k))",desired['plan'])
  shown=dlg.locator('.stride-route-preview-row .journey-step b').all_text_contents()
  assert labels==shown,(i+1,labels,shown)
  intents={v['cycleIntent'] for v in desired['details'].values() if v.get('cycleIntent')}
  if intents:
   assert len(intents)==1 and next(iter(intents)) in dlg.inner_text(),(i+1,intents,dlg.inner_text())
  dlg.evaluate('(x)=>x.close()')
  page.evaluate("show('home')")
  page.get_by_role('button',name='C’est parti',exact=False).first.click()
  page.wait_for_function('!!d.active')
  seen=page.evaluate("()=>({plan:d.active.plan,details:d.active.prescription})")
  assert desired['plan']==seen['plan'] and desired['details']==seen['details'],(i+1,desired['plan'],seen['plan'])
  if i%frequency==frequency-1 or 'dbpress' in seen['plan']:
   held=page.evaluate('JSON.stringify([d.program,d.history,d.active])')
   page.reload(wait_until='domcontentloaded')
   page.wait_for_function('typeof d!=="undefined"&&!!d.active')
   assert held==page.evaluate('JSON.stringify([d.program,d.history,d.active])')
   page.get_by_role('button',name='Reprendre →',exact=True).click()
   assert held==page.evaluate('JSON.stringify([d.program,d.history,d.active])')
  complete()
  if i==0:
   if material=='confirmed':
    page.evaluate("()=>{gyms[d.gym].present.push('press');save()}")
    assert page.evaluate("exercisePresent('press')")
   observe_weeks('after-reference',expectation)
  assert page.evaluate("seed=>d.program.completed===d.history.length-seed && d.history.at(-1).closureKind==='finished'",seed_count)
  prior=page.evaluate("d.history.at(-1)")
  original={k:prior['originalPrescription'][k] for k in seen['plan']}
  assert original==seen['details']
  print(json.dumps({'session':i+1,'kind':desired['kind'],'plan':seen['plan'],'dose':seen['details'],
     'work':{k:len([z for z in prior['logs'] if z['k']==k and z.get('reps',0)>0]) for k in seen['plan']},
     'gym':prior['gym'],'closure':prior['closureKind'],'feedback':prior['feedback']},ensure_ascii=False),flush=True)
 if material in ('confirmed','legacy-anchor'):
  page.clock.set_fixed_time(t0+timedelta(days=14))
  page.evaluate("""() => {
   const current=gyms[d.gym];
   gyms['Salle neuve']={present:[...new Set([...current.present,'press'])],absent:[...current.absent]};
   save();dashboardSettings();
  }""")
  page.locator('#dashsettings select').select_option('Salle neuve')
  page.wait_for_function("d.gym==='Salle neuve' && document.querySelector('#dashsettings select').value==='Salle neuve'")
  page.locator('#dashsettings').get_by_role('button',name='Retour',exact=True).click()
  observe_weeks('new-venue','press')
  page.evaluate("show('journey')")
  page.locator('button[onclick="strideUpcomingSession()"]').click()
  next=page.locator('#strideUpcomingSession[open]')
  press_name=page.evaluate("strideRouteExerciseName('press')")
  assert press_name in next.locator('.stride-route-preview-row .journey-step b').all_text_contents()
  next.evaluate('(x)=>x.close()')
  page.evaluate("show('home')")
  page.get_by_role('button',name='C’est parti',exact=False).first.click()
  if page.locator('[data-stride-ordinary-launch]').count(): page.locator('[data-stride-ordinary-launch]').click()
  page.wait_for_function("!!d.active")
  new_plan=page.evaluate("()=>[d.active.gym,d.active.plan]")
  assert new_plan[0]=='Salle neuve' and 'press' in new_plan[1] and 'dbpress' not in new_plan[1]
  assert 'press'==new_plan[1][1] or 'press'==new_plan[1][0],new_plan
  if page.locator('#strideCardioAction').count():
   page.locator('#strideCardioAction').click()
   end=page.evaluate('d.active.cardioTimer.end')
   now_shift(end+1000)
   page.evaluate("strideUpdateCardioAction()")
   page.locator('#strideCardioAction').click()
   if page.evaluate('!!d.active.rest'):
    end=page.evaluate('d.active.rest')
    now_shift(end+1000)
    page.locator('button[onclick="strideFinishExerciseRest(d.active)"]').click()
  assert page.evaluate("d.active.plan[d.active.i]==='press'")
  load=page.locator('#kg').input_value()
  assert load not in ('9','9.0','20','20.0'),load
  assert not page.evaluate("d.active.logs.some(z=>z.k==='press')")
  print(json.dumps({'milestone':'venue-launch','venue':new_plan[0],'anchor':'press','load':load,'closureNotWritten':True}),flush=True)
 b.close()
srv.shutdown()

from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from datetime import datetime,timezone,timedelta
import threading,sys,json,os
root=Path(sys.argv[1]).resolve()
focus=sys.argv[2]
experience=sys.argv[3]
target_key=sys.argv[7]
trace=sys.argv[8]
material=sys.argv[5]
options=sys.argv[9] if len(sys.argv)>9 else 'auto'
minutes=int(sys.argv[6])
weeks=int(sys.argv[4])
follow_targets=False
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
 page.evaluate("""([focus,material,minutes,experience,target,options])=>{
 const gym='Salle fictive';d={gym,birthDate:'1984-07-01',strideGymConfirmed:true,strideGoalsConfirmed:true,focus,secondary:[],preferredFrequency:3,lastDuration:minutes,level:'regular',strideResistanceExperience:experience,...(options!=='auto'?{strideSeriesPreference:options}:{}),coachScreen:'none',history:[],health:[],photos:[],readiness:[],settings:{}};
 profiles={current:'synthetic',items:{synthetic:{name:'Témoin fictif',data:d},other:{name:'Autre profil fictif',data:{history:[],meta:{sentinel:'intact'}}}}};
 gyms={[gym]:{present:['bike','press','incline','pec','row','lat','leg','ham','hip','shoulder','tri','curl','pal','dead','calf','cablefly','dbpress','seatedcalf','overheadtri','abduct','kick','dbrow','hammercurl','dblateral','cableflylow','cablebartri','facepull'],absent:material==='unavailable'?['hammercurl','dblateral','cableflylow','cablefly','cablebartri','facepull','cablecurl']:[]}};
 if(material==='cable-only') gyms[gym].absent.push('hammercurl','dblateral','cablebartri','facepull','cablecurl');
 if(material==='free-only') gyms[gym].absent.push('cableflylow','cablefly','cablebartri','facepull','cablecurl');
 if(material==='presumed') gyms[gym].present=gyms[gym].present.filter(k=>!['hammercurl','dblateral','cableflylow','cablefly','cablebartri','facepull','cablecurl'].includes(k));
 gyms[gym].present=gyms[gym].present.filter(k=>k!=='row');
 if(material==='confirmed')gyms[gym].present.push(target);
 gyms[gym].absent.push('row',...(target==='highrow'?['lowrow']:['highrow']));
 if(material==='absent')gyms[gym].absent.push(target);
 if(material==='presumed')gyms[gym].absent.push('dbrow','trxrow','cableone');
 show('home');save();
 }""",[focus,material,minutes,experience,target_key,options])
 page.get_by_role('button',name='Objectifs',exact=False).first.click()
 objective=page.locator('#goaldialog[open]')
 objective.locator('#focus').select_option(focus)
 objective.locator('#level').select_option('regular')
 objective.locator('#sports').fill('Padel et course')
 objective.locator('#sportfreq').select_option('3')
 objective.get_by_role('button',name='Enregistrer',exact=True).click()
 page.wait_for_function('!document.querySelector("#goaldialog[open]")')
 if not page.locator('#programdialog[open]').is_visible():
  page.get_by_role('button',name='Définir mes objectifs',exact=False).click()
 if not page.get_by_role('button',name='Réglages manuels',exact=True).is_visible():
  page.locator('#programdialog').get_by_role('button',name='Ajuster ou réévaluer mon programme',exact=True).click()
 page.get_by_role('button',name='Réglages manuels',exact=True).click()
 page.locator('#pweeks').select_option('4')
 page.locator('#pfreq').select_option('3')
 page.get_by_role('button',name='Valider',exact=True).click()
 assert page.evaluate("d.program.frequency===3 && d.program.completed===0 && !d.history.length")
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
   changed={'hammercurl','dblateral','cableflylow','cablebartri'}
   advanced=st['k'] in changed
   if advanced and page.evaluate('d.active.s===0'):
    # Source exercise was trained at 20 kg; do not copy it to a new station.
    assert kg.input_value() not in ('20','20.0'),(st,kg.input_value())
   kg.fill('12' if advanced else '20')
   goal=page.evaluate("()=>{const a=d.active;return a.prescription[a.plan[a.i]].cycleTarget||null}")
   if goal and goal['action']=='reps' and goal['slot']==page.evaluate('d.active.s+1'):
    assert int(page.locator('#reps').input_value())==goal['target'],(goal,st)
   page.locator('#feel').select_option('easy')
   if follow_targets:
    reps=page.locator('#reps')
    reps.fill(str(max(10,int(reps.input_value() or 0))))
   else:
    page.locator('#reps').fill('7' if trace=='under-target' and st['k']==target_key else '10')
   page.locator('#strideWorkSetAction').click()
  assert page.evaluate('d.active.i>=d.active.plan.length')
  page.locator('button[onclick="finish()"]').click()
  page.get_by_role('button',name='Enregistrer mon bilan').click()
  page.wait_for_function('!d.active')
 for i in range(3):
  day=i//3*7+[0,2,4][i%3]
  page.clock.set_fixed_time(t0+timedelta(days=day))
  if i==2:
   page.evaluate("show('home')")
   page.locator('button[onclick="programDialog()"]').first.click()
   page.get_by_role('button',name='Sport hors OneStride',exact=True).click()
   activity=page.locator('#activitydialog[open]')
   activity.locator('#exttype').select_option('cycling')
   activity.locator('#extminutes').fill('45')
   activity.locator('#exteffort').select_option(trace)
   activity.get_by_role('button',name='Enregistrer',exact=True).click()
   assert trace==page.evaluate("externalSportEvents().at(-1).effort")
   activity.get_by_role('button',name='Fermer',exact=True).click()
   page.locator('#programdialog[open]').evaluate("(x)=>x.close()")
  before=page.evaluate('JSON.stringify([d.program,d.history,d.active])')
  confirmed=page.evaluate('k=>exercisePresent(k)',target_key)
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
  if i==2:
   projection=page.evaluate("""async list=>{
    const {declaredActivityAdvice}=await import('/tests/experiments/salle-levels-ch14/activity-context.mjs');
    const event={context:'ebike',endedAt:Date.now()-60000,effort:'hard',usualComparison:'more-than-usual',affected:'legs'};
    const input={habit:{context:'ebike',assistance:'high',minutes:45,daysPerWeek:5,effort:'easy'},event};
    const m=list.filter(k=>!isTimed(k)).map(muscleFor);
    return {matched:declaredActivityAdvice(input,m),upper:declaredActivityAdvice(input,['chest','back']),
     legacy:declaredActivityAdvice(undefined,m),habitOnly:declaredActivityAdvice({habit:input.habit},m),
     normalHard:declaredActivityAdvice({event:{...event,usualComparison:'usual'}},m),
     unknownArea:declaredActivityAdvice({event:{...event,affected:null}},m)};
   }""",desired['plan'])
   assert 'vélo électrique' in projection.pop('matched'),projection
   assert all(v is None for v in projection.values()),projection
   assert before==page.evaluate('JSON.stringify([d.program,d.history,d.active])')
   print('QA PROJECTION: actual native legs plan accepts only explicit, unusual hard bike report; all controls neutral',flush=True)
  labels=page.evaluate("keys=>keys.map(k=>strideGuidedTextStep(k)?E[k][0]:strideRouteExerciseName(k))",desired['plan'])
  shown=dlg.locator('.stride-route-preview-row .journey-step b').all_text_contents()
  assert labels==shown,(i+1,labels,shown)
  intents={v['cycleIntent'] for v in desired['details'].values() if v.get('cycleIntent')}
  if intents:
   assert len(intents)==1 and next(iter(intents)) in dlg.inner_text(),(i+1,intents,dlg.inner_text())
  dlg.evaluate('(x)=>x.close()')
  page.evaluate("show('home')")
  page.get_by_role('button',name='C’est parti',exact=False).first.click()
  dialog=page.locator('#launchadvice[open]')
  advice=''
  page.wait_for_function('!!d.active || !!document.querySelector("#launchadvice[open]")')
  if dialog.is_visible():
   advice=dialog.inner_text()
   assert i==2 and trace=='hard',advice
   assert not page.evaluate('d.active')
   assert 'activité sportive exigeante' in advice,advice
   dialog.get_by_role('button',name='Retour à l’accueil',exact=True).click()
   assert before==page.evaluate('JSON.stringify([d.program,d.history,d.active])')
   page.get_by_role('button',name='C’est parti',exact=False).first.click()
   page.locator('[data-stride-ordinary-launch]').click()
  page.wait_for_function('!!d.active')
  if i==2 and trace=='easy': assert not advice
  print(json.dumps({'case':trace,'step':i+1,'advice':advice,'exposure': page.evaluate("()=>[externalExposure().hard, [...externalExposure().muscles]]"),'coachNotes':page.evaluate("d.active.coachNotes")},ensure_ascii=False),flush=True)
  seen=page.evaluate("()=>({plan:d.active.plan,details:d.active.prescription})")
  assert desired['plan']==seen['plan'] and desired['details']==seen['details'],(i+1,desired['plan'],seen['plan'])
  if i%3==2:
   held=page.evaluate('JSON.stringify([d.program,d.history,d.active])')
   page.reload(wait_until='domcontentloaded')
   page.wait_for_function('typeof d!=="undefined"&&!!d.active')
   assert held==page.evaluate('JSON.stringify([d.program,d.history,d.active])')
   page.get_by_role('button',name='Reprendre →',exact=True).click()
   assert held==page.evaluate('JSON.stringify([d.program,d.history,d.active])')
  guide=''
  if False and target_key in seen['plan'] and i%3==0:
   origin_cursor=page.evaluate("d.active.i")
   page.evaluate("k=>{d.active.i=d.active.plan.indexOf(k);show('train')}",target_key)
   page.get_by_role('button',name='Guide',exact=False).click()
   guide=page.locator('#techdialog .techcoach p').first.inner_text()
   page.evaluate("i=>{document.getElementById('techdialog').close();d.active.i=i;show('train')}",origin_cursor)
  complete()
  assert page.evaluate("profiles.items.other.data.meta.sentinel==='intact' && profiles.items.other.data.history.length===0")
  # Journal is rendered by the native UI, not constructed from the expected plan.
  # Fixed virtual time can keep the navigation hidden during the end animation.
  page.evaluate("show('history')")
  assert page.locator('body').get_attribute('data-page')=='history'
  assert page.get_by_text('Journal',exact=False).count()>0
  entry=page.locator(f'#sessionpage [onclick="sessionDetail({i})"]')
  assert entry.count()==1,(i+1,page.locator('#sessionpage').inner_text())
  entry.click()
  assert page.locator('#sessionpage .sessionhero').count()==1
  assert page.evaluate("d.program.completed===d.history.length && d.history.at(-1).closureKind==='finished'")
  prior=page.evaluate("d.history.at(-1)")
  assert all(x.get('kg')==20 for x in prior['logs'] if x['k']==target_key and x.get('reps',0)>0)
  original={k:prior['originalPrescription'][k] for k in seen['plan']}
  assert original==seen['details']
  print(json.dumps({'session':i+1,'kind':desired['kind'],'plan':seen['plan'],'dose':seen['details'],
     'work':{k:len([z for z in prior['logs'] if z['k']==k and z.get('reps',0)>0]) for k in seen['plan']},
     'gym':prior['gym'],'closure':prior['closureKind'],'feedback':prior['feedback'],'guide':guide,'stationConfirmed':confirmed},ensure_ascii=False),flush=True)
 b.close()
srv.shutdown()

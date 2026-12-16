from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from datetime import datetime,timezone,timedelta
import threading,sys,json,hashlib,os
root=Path(sys.argv[1]).resolve()
focus=sys.argv[2]
gear=sys.argv[3] if len(sys.argv)>3 else 'normal'
lt=30 if focus in ('glutes','balanced') else 45
expected_mark='function strideQaAnchorKeepsIntent' in (root/'index.html').read_text()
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
 ctx.add_init_script("Object.defineProperty(performance,'now',{value:()=>window.qaFixtureTime}); window.qaRestTrace=[]; window.qaFixtureTime=0;")
 page=ctx.new_page()
 page.on('dialog',lambda d:(dialogs.append(d.message),d.accept()))
 page.goto(origin,wait_until='domcontentloaded')
 t0=datetime(2026,1,5,18,tzinfo=timezone.utc)
 page.clock.set_fixed_time(t0)
 page.evaluate("""({focus,gear,lt})=>{
 const gym='Salle fictive';d={gym,birthDate:'1984-07-01',strideGymConfirmed:true,strideGoalsConfirmed:true,focus,secondary:focus==='glutes'?['balanced']:focus==='chest'?['fat']:[],preferredFrequency:3,stridePreferredWeekdays:[1,3,5],lastDuration:lt,level:'regular',strideResistanceExperience:focus==='glutes'?'returning':'new',coachScreen:'none',history:[],health:[],photos:[],readiness:[],settings:{}};
 profiles={current:'synthetic',items:{synthetic:{name:'Témoin fictif',data:d}}};
 gyms={[gym]:{present:['bike','press','incline','pec','row','lat','leg','ham','hip','shoulder','tri','curl','pal','dead','calf','cablefly','dbpress','pushup','pushupknee'],absent:[]}};
 if(focus==='glutes')gyms[gym].present=['bike','row','leg','abduct','tri','pal','rear','calf','incline'];
 if(gear==='confirmed-hip')gyms[gym].present.push('hip');
 if(gear==='absent-leg')gyms[gym].absent.push('leg');
 if(gear==='altback'){const g=gyms[gym];g.present=g.present.filter(x=>x!=='row');g.absent.push('row');g.present.push('lowrow')}
 if(gear==='presumedback'){const g=gyms[gym];g.present=g.present.filter(x=>!['row','lat'].includes(x));g.present.push('eq_lat_bar')}
 show('home');save();programDialog();programSetup();
 }""",{'focus':focus,'gear':gear,'lt':lt})
 page.locator('#pfreq').select_option('3')
 page.get_by_role('button',name='Accepter mon programme').click()
 assert page.evaluate("d.program.frequency===3 && d.program.completed===0 && !d.history.length && !Object.hasOwn(d.program,'gym')")
 def now_shift(ms):
  page.evaluate('ms=>window.qaFixtureTime=ms',ms)
  page.clock.set_fixed_time(datetime.fromtimestamp(ms/1000,timezone.utc))
 def complete():
  empty_value=None;seen_alt=False
  for n in range(110):
   st=page.evaluate("""()=>({now:Date.now(),i:d.active.i,n:d.active.plan.length,rest:d.active.rest,k:d.active.plan[d.active.i],timer:d.active.cardioTimer?.end,kind:d.active.sessionKind,timed:!!document.querySelector('#strideCardioAction')})""")
   if st['i']>=st['n']:break
   if st['rest']:
    if gear=='quick':now_shift(st['now']+5000)
    else:now_shift(max(st['rest'],st['now'])+1000)
    if page.evaluate('!!d.active.rest'):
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
   if st['k'] in ('seatedcalf','overheadtri') and not seen_alt:
    empty_value=kg.input_value();seen_alt=True
   kg.fill('20')
   page.locator('#reps').fill('10')
   page.locator('#strideWorkSetAction').click()
  assert page.evaluate('d.active.i>=d.active.plan.length')
  samples=page.evaluate("strideQaRecoveryObserver.samples(d.active,'press')")
  assert samples and samples[0]['elapsedUiSeconds']==(5 if gear=='quick' else 91), (gear,samples,page.evaluate('JSON.stringify(qaRestTrace)'))
  assert page.evaluate("d.active.logs.every(r=>!('elapsedUiSeconds' in r))")
  print(json.dumps({'observations':samples,'gear':gear}),flush=True)
  page.locator('button[onclick="finish()"]').click()
  page.get_by_role('button',name='Enregistrer mon bilan').click()
  page.wait_for_function('!d.active')
  return empty_value
 for i in range(1):
  day=i//3*7+[0,2,4][i%3]-(1 if i==4 and gear=='advance' else 0)
  now_shift(int((t0+timedelta(days=day)).timestamp()*1000))
  if i==3:
   original=page.evaluate('JSON.stringify([d.program,d.history,d.active])')
   dates=[int((t0+timedelta(days=d)).timestamp()*1000) for d in [7,9,11,14,16,18]]
   proof=page.evaluate("({lt,dates})=>window.qaWeekCompare?.(lt,dates)||null",{'lt':lt,'dates':dates})
   edited=dates[:];edited[1]-=86400000
   moved=page.evaluate("({lt,dates})=>window.qaWeekCompare?.(lt,dates)?.reason||null",{'lt':lt,'dates':edited})
   assert original==page.evaluate('JSON.stringify([d.program,d.history,d.active])')
   if proof: assert moved=='ambiguous'
   print(json.dumps({'native_factual_history':page.evaluate('d.history.length'),'moved':moved,'diagnostic':proof},ensure_ascii=False),flush=True)
  before=page.evaluate('JSON.stringify([d.program,d.history,d.active])')
  page.evaluate("show('journey')")
  page.locator('button[onclick="strideUpcomingSession()"]').click()
  dlg=page.locator('#strideUpcomingSession[open]');dlg.wait_for()
  assert before==page.evaluate('JSON.stringify([d.program,d.history,d.active])')
  desired=page.evaluate('n=>strideRouteProgramAt(d.program,d.program.completed,n)',lt)

  dlg.evaluate('(x)=>x.close()')
  page.evaluate("show('home')")
  page.get_by_role('button',name='C’est parti',exact=False).first.click()
  page.wait_for_function('!!d.active')
  seen=page.evaluate("()=>({plan:d.active.plan,details:d.active.prescription})")
  assert desired['plan']==seen['plan'] and desired['details']==seen['details'],(i+1,desired['plan'],seen['plan'])
  proof=page.evaluate("""()=>({mark:d.program.strideQaAnchorFirstV1||null,gymField:Object.hasOwn(d.program,'gym'),scope:d.program.id,coverage:Object.fromEntries(d.active.plan.map(k=>[k,muscleFor(k)]))})""")
  if not i:assert not proof['mark'],(focus,gear,proof)
  cancelled=complete()
  assert page.evaluate("d.program.completed===d.history.length && d.history.at(-1).closureKind==='finished'")
  prior=page.evaluate("d.history.at(-1)")
  assert prior['originalPrescription'] and prior['logs'], (i,prior)
  cases.append({'capture':{k:prior.get(k) for k in ['programId','start','end','gym','closureKind','feedback','originalPrescription','originalPlan','logs','resumeEvents','skipEvents']},'n':i+1,'kind':desired['kind'],'anchor':desired.get('qaAnchored'),'minutes':lt-desired['remaining'],'plan':seen['plan'],'details':seen['details'],'proof':proof})
  print(json.dumps(cases[-1],ensure_ascii=False),flush=True)
 print(json.dumps({'focus':focus,'gear':gear,'virtualDevice':'Chromium','naturalClosures':len(cases),'sha':hashlib.sha256((root/'index.html').read_bytes()).hexdigest()},ensure_ascii=False),flush=True)

 b.close()
srv.shutdown()


from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from datetime import datetime,timezone,timedelta
import threading,sys,json,hashlib,os
root=Path(sys.argv[1]).resolve()
focus=sys.argv[2]
gear=sys.argv[3] if len(sys.argv)>3 else 'normal'
lt=30
expected='53a2a860fd3a078ea0996c1ca1527c78611a59ac3b530ce30694dd6486fe3634'
assert hashlib.sha256((root/'index.html').read_bytes()).hexdigest()==expected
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
 page.clock.install(time=t0)
 page.evaluate("""({focus,gear,lt})=>{
 const gym='Salle fictive';d={gym,birthDate:'1984-07-01',strideGymConfirmed:true,strideGoalsConfirmed:true,focus,secondary:focus==='glutes'?['balanced']:focus==='chest'?['strength']:gear==='arms'?['arms']:[],preferredFrequency:3,stridePreferredWeekdays:[1,3,5],lastDuration:lt,level:'regular',strideResistanceExperience:focus==='glutes'?'returning':'new',coachScreen:'none',history:[],health:[],photos:[],readiness:[],settings:{}};
 profiles={current:'synthetic',items:{synthetic:{name:'Témoin fictif',data:d}}};
 gyms={[gym]:{present:['bike','press','incline','pec','row','lat','leg','ham','hip','shoulder','tri','curl','pal','dead','calf','cablefly','dbpress','pushup','pushupknee'],absent:[]}};
 if(focus==='glutes')gyms[gym].present=['bike','row','leg','abduct','tri','pal','rear','calf','incline'];
 if(gear==='confirmed-hip')gyms[gym].present.push('hip');
 if(gear==='absent-leg')gyms[gym].absent.push('leg');
 if(gear==='altback'){const g=gyms[gym];g.present=g.present.filter(x=>x!=='row');g.absent.push('row');g.present.push('lowrow')}
 if(gear==='presumedback'){const g=gyms[gym];g.present=g.present.filter(x=>!['row','lat'].includes(x));g.present.push('eq_lat_bar')}
 gyms['Salle jumelle fictive']=structuredClone(gyms[gym]);
 show('home');save();programDialog();programSetup();
 }""",{'focus':focus,'gear':gear,'lt':lt})
 page.locator('#pfreq').select_option('3')
 page.get_by_role('button',name='Accepter mon programme').click()
 assert page.evaluate("d.program.frequency===3 && d.program.completed===0 && !d.history.length && !Object.hasOwn(d.program,'gym')")
 def now_shift(ms):
  page.clock.set_system_time(datetime.fromtimestamp(ms/1000,timezone.utc))
 def complete():
  empty_value=None;seen_alt=False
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
   if st['k'] in ('seatedcalf','overheadtri') and not seen_alt:
    empty_value=kg.input_value();seen_alt=True
   kg.fill('20')
   page.locator('#reps').fill('10')
   page.locator('#strideWorkSetAction').click()
  assert page.evaluate('d.active.i>=d.active.plan.length')
  page.locator('button[onclick="finish()"]').click()
  page.get_by_role('button',name='Enregistrer mon bilan').click()
  page.wait_for_function('!d.active')
  return empty_value

 import time
 if gear=='force':
  assert page.evaluate("d.program.focus==='chest'&&d.program.secondary.includes('strength')"),page.evaluate('d.program')
 for i in range(4):
  day=i//3*7+[0,2,4][i%3]
  offset=timedelta(days=day,seconds=54 if i==3 and gear=='expired' else 2)
  page.clock.set_system_time(t0+offset)
  # Clear only evidence instrumentation, never the closure-held admission ticket.
  page.evaluate("on=>{window.strideWeekQaOptIn=on;window.strideWeekQaEvidence=null}",gear!='stock' and i>=3)
  before=page.evaluate("JSON.stringify([d.program,d.history,d.active,localStorage.getItem(profileKey)])")
  page.evaluate("show('journey')")
  t_begin=time.perf_counter()
  preview_ms=page.evaluate("Date.now()")
  page.locator('button[onclick="strideUpcomingSession()"]').click()
  dlg=page.locator('#strideUpcomingSession[open]');dlg.wait_for()
  wall=round(1000*(time.perf_counter()-t_begin),3)
  after_preview=page.evaluate("Date.now()")
  assert before==page.evaluate("JSON.stringify([d.program,d.history,d.active,localStorage.getItem(profileKey)])")
  standard=page.evaluate("n=>strideRouteProgramAt(d.program,d.program.completed,n)",lt)
  quote=page.evaluate('window.strideWeekQaPreview') if gear!='stock' and i>=3 else standard
  chosen=page.evaluate('window.strideWeekQaEvidence')
  chosen=chosen if i>=3 and gear!='stock' else None
  if i==3 and gear in ('accept','expired','future-peek'):
   assert chosen and len(quote['plan']) and quote['plan']!=standard['plan'],(gear,quote,chosen)
  if i==3 and gear in ('force','arms','stock'):assert chosen is None,(gear,chosen)
  if i>=4:assert chosen is None,(gear,i,chosen)
  dlg.evaluate('(x)=>x.close()')
  future_peek=None
  if i==3 and gear=='future-peek':
   button=page.locator('button[onclick="strideUpcomingSession(4)"]')
   button.click()
   future_dialog=page.locator('#strideUpcomingSession[open]')
   future_dialog.wait_for()
   future_peek=page.evaluate('window.strideWeekQaPreview.plan')
   future_dialog.evaluate('(x)=>x.close()')
  page.evaluate("show('home')")
  waited=0.0
  if i==3 and gear=='expired':
   t_wait=time.monotonic()
   # Genuine browser clock advancement, no clock manipulation between preview/launch.
   page.wait_for_function("previous=>Math.floor(Date.now()/60000)>previous",arg=preview_ms//60000,timeout=14000)
   waited=round(time.monotonic()-t_wait,3)
  launch_ms=page.evaluate("Date.now()")
  expected_quant=standard if i==3 and gear=='expired' else quote
  if i==3 and gear=='accept':assert launch_ms//60000==preview_ms//60000,(launch_ms,preview_ms)
  if i==3 and gear=='expired':assert launch_ms//60000>preview_ms//60000 and waited>0.15,(launch_ms,preview_ms,waited)
  prior_serial=page.evaluate('JSON.stringify(d.history)')
  page.get_by_role('button',name='C’est parti',exact=False).first.click()
  page.wait_for_function('!!d.active')
  actual=page.evaluate("()=>({plan:d.active.plan,details:d.active.prescription,scope:d.active.programId})")
  assert actual['plan']==expected_quant['plan'] and actual['details']==expected_quant['details'],(gear,i,actual,expected_quant)
  assert prior_serial==page.evaluate('JSON.stringify(d.history)')
  if i>=3:
   active=page.evaluate('JSON.stringify(d.active)')
   page.reload(wait_until='domcontentloaded')
   assert active==page.evaluate('JSON.stringify(d.active)')
   page.get_by_role('button',name='Reprendre',exact=False).first.click()
   assert active==page.evaluate('JSON.stringify(d.active)')
  complete()
  assert page.evaluate("n=>d.program.completed===n&&d.history.length===n&&!d.active&&d.history.at(-1).closureKind==='finished'",i+1)
  assert prior_serial==page.evaluate('JSON.stringify(d.history.slice(0,-1))')
  details=page.evaluate("""()=>{
    const h=d.history.at(-1),by={};for(const z of h.logs){
     if(!z.reps||z.status!=='complete')continue;
     const m=muscleFor(z.k);if(m)by[m]=(by[m]||0)+1;
    };
    return {direct:by,loggedSets:h.logs.filter(z=>z.reps>0&&z.status==='complete').length,journalId:h.programId,sessionNumber:h.sessionNumber}
  }""")
  evidence={'n':i+1,'mode':gear,'chosen':chosen,'plan':actual['plan'],'ordinary':standard['plan'],
    'details':{k:{'sets':v['sets'],'reps':v['reps'],'rest':v['rest']} for k,v in actual['details'].items()},
    'wallPreviewMs':wall,'browserPreviewDeltaMs':after_preview-preview_ms,'sameMinute':launch_ms//60000==preview_ms//60000,
    'realWaitSeconds':waited,'futurePeekPlan':future_peek,**details}
  cases.append(evidence);print(json.dumps(evidence,ensure_ascii=False),flush=True)
 counts={}
 for case in cases[3:]:
  for muscle,n in case['direct'].items():counts[muscle]=counts.get(muscle,0)+n
 print(json.dumps({'mode':gear,'completed':len(cases),'actualWeek2Direct':counts,
  'week2Sets':sum(c['loggedSets'] for c in cases[3:]),'candidateSha':expected,'freshProfilesOnly':True,
  'liveBrowser':True,'SWDisabled':True},ensure_ascii=False),flush=True)
 b.close()
srv.shutdown()

from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from datetime import datetime,timezone,timedelta
import threading,sys,json,hashlib,os
root=Path(sys.argv[1]).resolve()
focus=sys.argv[2]
gear=sys.argv[3] if len(sys.argv)>3 else 'normal'
lt=int(sys.argv[4])
days=[1,2,6] if gear not in ('even','candidate-even') else [1,3,5]
expected_offsets=[0,1,5] if gear not in ('even','candidate-even') else [0,2,4]
expected_mark=gear=='candidate'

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
 page.evaluate("""({focus,gear,lt,days})=>{
 const gym='Salle fictive';d={gym,birthDate:'1984-07-01',strideGymConfirmed:true,strideGoalsConfirmed:true,focus,secondary:focus==='glutes'?['upper']:['legs'],preferredFrequency:3,stridePreferredWeekdays:days,lastDuration:lt,level:'regular',strideResistanceExperience:focus==='glutes'?'returning':'new',coachScreen:'none',history:[],health:[],photos:[],readiness:[],settings:{}};
 profiles={current:'synthetic',items:{synthetic:{name:'Témoin fictif',data:d}}};
 gyms={[gym]:{present:['bike','press','incline','pec','row','lat','leg','ham','hip','shoulder','tri','curl','pal','dead','calf','cablefly','dbpress','pushup','pushupknee'],absent:[]}};
 if(gear==='absent')gyms[gym].absent.push('hip');
 show('home');save();programDialog();programSetup();
 }""",{'focus':focus,'gear':gear,'lt':lt,'days':days})
 page.locator('#pfreq').select_option('3')
 page.get_by_role('button',name='Accepter mon programme').click()
 assert page.evaluate("d.program.frequency===3 && d.program.completed===0 && !d.history.length")
 print(json.dumps({'draft':page.evaluate("()=>({calendar:d.program.stridePriorityCalendarV1||null,days:d.program.strideWeekdays,kind:weekKinds(d.program)})")},ensure_ascii=False),flush=True)
 assert page.evaluate("!!d.program.stridePriorityCalendarV1")==expected_mark
 def now_shift(ms):
  page.clock.set_fixed_time(datetime.fromtimestamp(ms/1000,timezone.utc))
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
 for i in range(6):
  day=i//3*7+expected_offsets[i%3]
  page.clock.set_fixed_time(t0+timedelta(days=day))

  before=page.evaluate('JSON.stringify([d.program,d.history,d.active])')
  page.evaluate("show('journey')")
  page.locator('button[onclick="strideUpcomingSession()"]').click()
  dlg=page.locator('#strideUpcomingSession[open]');dlg.wait_for()
  assert before==page.evaluate('JSON.stringify([d.program,d.history,d.active])')
  desired=page.evaluate('''() => {
   const {program:p}=d,target=strideRouteTarget();
   const advised=strideRouteProgramAt(p,p.completed,target);
   const usual=strideQaOrdinaryChoice(advised,target,p);
   return usual ? strideRouteOrdered(usual,strideRouteProgramKey(p,target),strideRouteFull(usual)):advised;
   }''')
  labels=page.evaluate("keys=>keys.map(k=>strideGuidedTextStep(k)?E[k][0]:strideRouteExerciseName(k))",desired['plan'])
  shown=dlg.locator('.stride-route-preview-row .journey-step b').all_text_contents()
  assert labels==shown,(i+1,labels,shown)

  dlg.evaluate('(x)=>x.close()')
  page.evaluate("show('home')")
  page.get_by_role('button',name='C’est parti',exact=False).first.click()
  if page.locator('[data-stride-ordinary-launch]').count():page.locator('[data-stride-ordinary-launch]').click()
  page.wait_for_function('!!d.active')
  seen=page.evaluate("()=>({plan:d.active.plan,details:d.active.prescription})")
  assert desired['plan']==seen['plan'] and desired['details']==seen['details'],(i+1,desired['plan'],seen['plan'])
  proof=page.evaluate("""()=>({mark:d.program.strideQaAnchorFirstV1||null,gymField:Object.hasOwn(d.program,'gym'),scope:d.program.id,coverage:Object.fromEntries(d.active.plan.map(k=>[k,muscleFor(k)]))})""")
  if i==1:
   started=page.evaluate('JSON.stringify([d.program,d.history,d.active])')
   page.reload(wait_until='domcontentloaded');page.wait_for_function('!!d.active')
   assert started==page.evaluate('JSON.stringify([d.program,d.history,d.active])')
   page.get_by_role('button',name='Reprendre →',exact=True).click()
  cancelled=complete()
  assert page.evaluate("d.program.completed===d.history.length && d.history.at(-1).closureKind==='finished'")
  if i==0:
   change=page.evaluate("""()=>{
    const p=d.program, before=weekKinds(p).slice(), next=sessionKind(p,p.completed), prior=d.history.at(-1).sessionKind;
    if(!strideValidProgramLayout(p,'lowerfocus'))throw Error('Layout unavailable in fixture');
    strideCommitProgramLayout(p,'lowerfocus');
    const pending=structuredClone(p.stridePendingLayout), effective=strideProgramLayout(p), after=weekKinds(p).slice(), nextAfter=sessionKind(p,p.completed);
    return {before,next,prior,pending,effective,after,nextAfter};
   }""")
   print(json.dumps({'midweekLayoutTransition':change},ensure_ascii=False),flush=True)
   assert change['pending']['at']==3 and change['effective']==''
   assert change['nextAfter']==change['next'],('Pending layout changed current week before its scheduled boundary',change)
   break

  prior=page.evaluate("d.history.at(-1)")
  cases.append({'n':i+1,'kind':desired['kind'],'day':day,'minutes':lt-desired['remaining'],'plan':seen['plan'],'details':seen['details'],'proof':proof})
  print(json.dumps(cases[-1],ensure_ascii=False),flush=True)
 print(json.dumps({'focus':focus,'gear':gear,'virtualDevice':'Chromium143','naturalClosures':len(cases),'sha':hashlib.sha256((root/'index.html').read_bytes()).hexdigest()},ensure_ascii=False),flush=True)

 b.close()
srv.shutdown()


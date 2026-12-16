from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from datetime import datetime,timezone,timedelta
import threading,sys,json,hashlib,os
root=Path(sys.argv[1]).resolve()
focus=sys.argv[2]
gear=sys.argv[3] if len(sys.argv)>3 else 'normal'
lt=int(sys.argv[4])
days=[1,2,0]
expected_offsets=[0,1,6]
expected_mark=True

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
 localStorage.setItem('onestride-goal-pilot:synthetic','on');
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
 def apply_layout(value):
  # Native editor control, same route the button in Objectifs opens. Not an internal write.
  page.evaluate("goalEditor()")
  dlg=page.locator('#goaldialog[open]');dlg.wait_for()
  chooser=dlg.locator('[data-stride-layout]')
  chooser.locator('summary').click()
  chooser.locator('#strideLayoutOption').select_option(value)
  dlg.get_by_role('button',name='Mettre à jour mon programme actuel').click()
  dlg.wait_for(state='detached')
 def program_stamp():
  return page.evaluate("""()=>({id:d.program.id,done:d.program.completed,
   roles:weekKinds(d.program),layout:strideProgramLayout(d.program),
   pending:d.program.stridePendingLayout||null,next:sessionKind(d.program,d.program.completed),
   future:strideRouteProgramAt(d.program,3,strideRouteTarget()).kind,
   history:JSON.stringify(d.history)})""")
 expected_initial=['upperA','lowerA','lowerB']
 assert program_stamp()['roles']==expected_initial,program_stamp()
 for i in range(4):
  day=i//3*7+expected_offsets[i%3]
  page.clock.set_fixed_time(t0+timedelta(days=day))

  before=page.evaluate('JSON.stringify([d.program,d.history,d.active])')
  page.evaluate("show('journey')")
  page.locator('button[onclick="strideUpcomingSession()"]').click()
  dlg=page.locator('#strideUpcomingSession[open]');dlg.wait_for()
  assert before==page.evaluate('JSON.stringify([d.program,d.history,d.active])')
  expected_kinds=expected_initial+(['lowerA'] if gear in ('fixed','boundary') else ['upperA'])
  desired=page.evaluate('''() => {
   const {program:p}=d,target=strideRouteTarget();
   const advised=strideRouteProgramAt(p,p.completed,target);
   const usual=strideQaOrdinaryChoice(advised,target,p);
   return usual ? strideRouteOrdered(usual,strideRouteProgramKey(p,target),strideRouteFull(usual)):advised;
   }''')
  labels=page.evaluate("keys=>keys.map(k=>strideGuidedTextStep(k)?E[k][0]:strideRouteExerciseName(k))",desired['plan'])
  shown=dlg.locator('.stride-route-preview-row .journey-step b').all_text_contents()
  assert desired['kind']==expected_kinds[i],(i,desired['kind'],expected_kinds)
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
  prior=page.evaluate("d.history.at(-1)")
  if i==0 and gear!='boundary':
   original=program_stamp()
   assert original['next']=='lowerA' and original['future']=='upperA',original
   apply_layout('lowerfocus')
   changed=program_stamp()
   assert changed['pending']=={'value':'lowerfocus','at':3} and changed['layout']==''
   assert changed['id']==original['id'] and changed['done']==original['done'] and changed['history']==original['history']
   if gear=='broken':
    assert changed['roles']==['lowerA','upperA','lowerB'] and changed['next']=='upperA',changed
    print(json.dumps({'reproduced':True,'previous':original['next'],'duplicate':changed['next']}),flush=True)
    break
   assert changed['roles']==original['roles'] and changed['next']==original['next'] and changed['future']=='lowerA',changed
   page.reload(wait_until='domcontentloaded');page.wait_for_function('!!d.program')
   assert program_stamp()==changed
   if gear=='cancel':
    apply_layout('')
    cancelled=program_stamp()
    assert cancelled['pending'] is None and cancelled['roles']==original['roles'] and cancelled['future']==original['future'] and cancelled['history']==original['history']
  if i==2:
   boundary=program_stamp()
   if gear=='boundary':
    assert boundary['next']=='upperA' and boundary['layout']==''
    apply_layout('lowerfocus')
    after=program_stamp()
    assert after['next']=='lowerA' and after['layout']=='lowerfocus' and after['pending'] is None and after['history']==boundary['history']
   elif gear=='fixed':assert boundary['next']=='lowerA' and boundary['layout']=='lowerfocus',boundary
   elif gear=='cancel':assert boundary['next']=='upperA' and boundary['layout']=='' and boundary['pending'] is None,boundary

  cases.append({'n':i+1,'kind':desired['kind'],'day':day,'minutes':lt-desired['remaining'],'plan':seen['plan'],'details':seen['details'],'proof':proof})
  print(json.dumps(cases[-1],ensure_ascii=False),flush=True)
 assert len(cases)==(0 if gear=='broken' else 4)
 print(json.dumps({'focus':focus,'gear':gear,'virtualDevice':'Chromium','naturalClosures':page.evaluate('d.history.length'),'sha':hashlib.sha256((root/'index.html').read_bytes()).hexdigest()},ensure_ascii=False),flush=True)

 b.close()
srv.shutdown()


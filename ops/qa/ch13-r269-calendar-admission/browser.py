from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from datetime import datetime,timezone,timedelta
import threading,sys,json,hashlib,os
root=Path(sys.argv[1]).resolve()
scenario=sys.argv[2]
version=sys.argv[3]
data={
 'split6':('balanced',[],6,[1,2,3,4,5,6],60,[],[]),
 'split5':('muscle',[],5,[1,2,4,5,6],60,[],[]),
 'ppl6':('strength',[],6,[1,2,3,4,5,6],60,[],[]),
 'four':('glutes',['upper'],4,[1,2,3,0],45,['recovery','upperA','lowerA','lowerB'],['upperA','recovery','lowerA','lowerB']),
 'five':('balanced',[],5,[1,2,4,5,6],60,['upperA','lowerA','recovery','upperB','lowerB'],['upperA','lowerA','recovery','upperB','lowerB']),
 'six':('glutes',['upper'],6,[1,2,4,5,6,0],60,['lowerA','recovery','upperA','lowerB','recovery','recovery'],['lowerA','recovery','lowerB','recovery','upperA','recovery']),
 'upper-lower':('balanced',[],4,[1,2,4,5],45,['upperA','lowerA','upperB','lowerB'],['upperA','lowerA','upperB','lowerB']),
 'ppl':('balanced',[],3,[1,2,6],45,['push','pull','lowerSplit'],['push','pull','lowerSplit']),
}
focus,secondary,freq,days,lt,stock,expected=data[scenario]
if version=='before':expected=stock
offsets=sorted((d+6)%7 for d in days)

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
 page.evaluate("""({focus,secondary,lt,days,freq,scenario})=>{
 localStorage.setItem('onestride-goal-pilot:synthetic','on');
 const gym='Salle fictive';d={gym,birthDate:'1984-07-01',strideGymConfirmed:true,strideGoalsConfirmed:true,focus,secondary,preferredFrequency:freq,stridePreferredWeekdays:days,lastDuration:lt,level:['five','split6','split5','ppl6'].includes(scenario)?'advanced':'regular',strideResistanceExperience:'familiar',sports:scenario==='split5'?'Padel':'',sportFrequency:scenario==='split5'?1:0,coachScreen:'none',history:[],health:[],photos:[],readiness:[],settings:{}};
 profiles={current:'synthetic',items:{synthetic:{name:'Témoin fictif',data:d}}};
 gyms={[gym]:{present:['bike','press','incline','pec','row','lat','leg','ham','hip','shoulder','tri','curl','pal','dead','calf','cablefly','dbpress','pushup','pushupknee'],absent:[]}};

 localStorage.setItem(gymKey,JSON.stringify(gyms));show('home');save();programDialog();programSetup();
 }""",{'focus':focus,'secondary':secondary,'lt':lt,'days':days,'freq':freq,'scenario':scenario})
 page.locator('#pfreq').select_option(str(freq))
 page.get_by_role('button',name='Accepter mon programme').click()
 assert page.evaluate("d.program.frequency")==freq and page.evaluate("d.program.completed===0 && !d.history.length")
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
   if kg.count():kg.fill('20')
   page.locator('#reps').fill('10')
   page.locator('#strideWorkSetAction').click()
  assert page.evaluate('d.active.i>=d.active.plan.length')
  page.locator('button[onclick="finish()"]').click()
  page.get_by_role('button',name='Enregistrer mon bilan').click()
  page.wait_for_function('!d.active')
  return empty_value
 # Check the proposed layout options through the actual editor; native user selects PPL only if eligible.
 page.evaluate("goalEditor()")
 editor=page.locator('#goaldialog[open]');editor.wait_for()
 option=editor.locator('#strideLayoutOption option[value="ppl"]')
 if scenario=='ppl':
  assert option.count()==1
  chooser=editor.locator('[data-stride-layout]')
  chooser.locator('summary').click()
  chooser.locator('#strideLayoutOption').select_option('ppl')
  editor.get_by_role('button',name='Mettre à jour mon programme actuel').click()
 else:
  assert option.count()==0
  assert editor.locator('#strideLayoutOption option[value="split"],#strideLayoutOption option[value="ppl6"]').count()==0
  editor.get_by_role('button',name='Annuler',exact=True).click()
 editor.wait_for(state='detached')
 mark=page.evaluate("""()=>({roles:weekKinds(d.program),snapshot:d.program.stridePriorityCalendarV1||null,
   method:methodFor(d.program),days:d.program.strideWeekdays})""")
 print(json.dumps({'draft':mark,'scenario':scenario,'version':version},ensure_ascii=False),flush=True)
 expected=mark['roles']
 assert len(expected)==freq
 assert page.evaluate("!strideValidProgramLayout({...d.program,frequency:6},'ppl') && !strideValidProgramLayout({...d.program,frequency:5},'split') && !strideValidProgramLayout({...d.program,frequency:6},'split')")
 if scenario=='five':assert expected==['upperA','lowerA','recovery','upperB','lowerB']
 if scenario=='split5':assert expected==['push','pull','recovery','lowerA','upperA'],mark
 if scenario in ('split6','ppl6'):assert expected==['push','pull','lowerA','recovery','upperA','lowerB'],mark
 if scenario=='ppl':assert expected==['push','pull','lowerSplit']
 if scenario=='four':assert expected[0]!='recovery'
 def guide():
  page.evaluate("programDialog();programSetup()")
  label=page.locator('#methodname').inner_text()
  page.evaluate("document.getElementById('programdialog').remove()")
  return label
 label=guide()
 actual=page.evaluate("trainingMethods[methodFor(d.program)]")
 print(json.dumps({'label':label,'actual':actual,'roles':expected},ensure_ascii=False),flush=True)
 if version=='after':assert label==actual,(label,actual)
 elif scenario=='five':assert label!=actual,(label,actual)
 d_id=page.evaluate('d.program.id')
 skipped=0;closed=0;resumed=0
 for i in range(freq+1):
  day=i//freq*7+offsets[i%freq]
  page.clock.set_fixed_time(t0+timedelta(days=day))
  before=page.evaluate('JSON.stringify([d.program,d.history,d.active])')
  page.evaluate("show('journey')")
  page.evaluate('strideUpcomingSession()')
  dlg=page.locator('#strideUpcomingSession[open]');dlg.wait_for()
  assert before==page.evaluate('JSON.stringify([d.program,d.history,d.active])')
  kind=expected[i%freq]
  if kind=='recovery':
   log=page.evaluate('JSON.stringify(d.history)')
   dlg.get_by_role('button',name='Passer cette récupération').click()
   page.wait_for_function('n=>d.program.completed===n',arg=i+1)
   assert page.evaluate('JSON.stringify(d.history)')==log and not page.evaluate('!!d.active')
   assert page.evaluate('d.program.completed-strideRecoveryPasses(d.program).length')==closed
   skipped+=1
   print(json.dumps({'slot':i+1,'kind':kind,'noJournalEntry':True}),flush=True)
   continue
  assert dlg.get_by_role('button',name='Passer cette récupération').count()==0
  desired=page.evaluate('''() => {
   const {program:p}=d,target=strideRouteTarget();
   const advised=strideRouteProgramAt(p,p.completed,target);
   const usual=strideQaOrdinaryChoice(advised,target,p);
   return usual ? strideRouteOrdered(usual,strideRouteProgramKey(p,target),strideRouteFull(usual)):advised;
   }''')
  labels=page.evaluate("keys=>keys.map(k=>strideGuidedTextStep(k)?E[k][0]:strideRouteExerciseName(k))",desired['plan'])
  shown=dlg.locator('.stride-route-preview-row .journey-step b').all_text_contents()
  assert desired['kind']==kind,(i,desired['kind'],kind)
  assert labels==shown,(i+1,labels,shown)

  dlg.evaluate('(x)=>x.close()')
  page.evaluate("show('home')")
  page.get_by_role('button',name='C’est parti',exact=False).first.click()
  if page.locator('[data-stride-ordinary-launch]').count():page.locator('[data-stride-ordinary-launch]').click()
  page.wait_for_function('!!d.active')
  seen=page.evaluate("()=>({plan:d.active.plan,details:d.active.prescription})")
  assert desired['plan']==seen['plan'] and desired['details']==seen['details'],(i+1,desired['plan'],seen['plan'])
  if resumed==0:
   started=page.evaluate('JSON.stringify([d.program,d.history,d.active])')
   page.reload(wait_until='domcontentloaded');page.wait_for_function('!!d.active')
   assert started==page.evaluate('JSON.stringify([d.program,d.history,d.active])')
   page.evaluate("show('train')")
   resumed+=1
  complete()
  if i==0:assert guide()==label
  closed+=1
  assert page.evaluate("d.history.at(-1).closureKind==='finished'") and page.evaluate('d.history.length')==closed
  assert page.evaluate("d.program.id")==d_id and page.evaluate("d.program.completed")==i+1
  print(json.dumps({'slot':i+1,'kind':kind,'plan':seen['plan'],'dose':seen['details'],'minuteBudget':lt},ensure_ascii=False),flush=True)
 assert closed+skipped==freq+1 and resumed==1
 print(json.dumps({'scenario':scenario,'version':version,'naturalClosures':closed,'optionalSkipped':skipped,'reloadedActive':resumed,'sha':hashlib.sha256((root/'index.html').read_bytes()).hexdigest()}),flush=True)

 b.close()
srv.shutdown()


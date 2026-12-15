from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from datetime import datetime,timezone,timedelta
import threading,sys,json,hashlib,os
root=Path(sys.argv[1]).resolve()
focus=sys.argv[2]
expect=sys.argv[3]=='1'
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
 const gym='Salle fictive';d={gym,birthDate:'1984-07-01',strideGymConfirmed:true,strideGoalsConfirmed:true,focus,secondary:[],preferredFrequency:3,lastDuration:60,level:focus==='glutes'?'beginner':'regular',strideResistanceExperience:focus==='glutes'?'new':'familiar',coachScreen:'none',history:[],health:[],photos:[],readiness:[],settings:{}};
 profiles={current:'synthetic',items:{synthetic:{name:'Témoin fictif',data:d}}};
 gyms={[gym]:{present:['bike','press','incline','pec','row','lat','leg','ham','hip','shoulder','tri','curl','pal','dead','calf','cablefly','dbpress','seatedcalf','overheadtri','abduct','kick'],absent:[]}};
 show('home');save();programDialog();programSetup();
 }""",focus)
 page.locator('#pfreq').select_option('3')
 page.get_by_role('button',name='Accepter mon programme').click()
 assert page.evaluate("d.program.frequency===3 && d.program.completed===0 && !d.history.length")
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
   kg.fill('57.5' if st['k'] in ('tri','calf') else '13.5' if st['k'] in ('seatedcalf','overheadtri') else '20')
   page.locator('#reps').fill('10')
   page.locator('#strideWorkSetAction').click()
  assert page.evaluate('d.active.i>=d.active.plan.length')
  page.locator('button[onclick="finish()"]').click()
  page.get_by_role('button',name='Enregistrer mon bilan').click()
  page.wait_for_function('!d.active')
  return empty_value
 for i in range(12):
  day=i//3*7+[0,2,4][i%3]
  page.clock.set_fixed_time(t0+timedelta(days=day))
  before=page.evaluate('JSON.stringify([d.program,d.history,d.active])')
  page.evaluate("show('journey')")
  page.locator('button[onclick="strideUpcomingSession()"]').click()
  dlg=page.locator('#strideUpcomingSession[open]');dlg.wait_for()
  assert before==page.evaluate('JSON.stringify([d.program,d.history,d.active])')
  desired=page.evaluate('strideRouteProgramAt(d.program,d.program.completed,60)')
  guards=page.evaluate("""(trade)=>{
   if(!trade)return null;
   const first=Math.floor(d.program.completed/3)*3,orig=d.history[first],ref=orig.logs.find(z=>z.k===trade.from),settings=gyms[d.gym],
    before=JSON.stringify([d.program,d.history,d.active,settings]);
   const any=()=>!!strideRouteProgramAt(d.program,d.program.completed,60).qaComplement;
   const checks={};
   const field=(o,k,v,test)=>{const had=Object.hasOwn(o,k),old=o[k];try{o[k]=v;checks[test]=any()}finally{if(had)o[k]=old;else delete o[k]}};
   field(settings,'present',settings.present.filter(k=>k!==trade.to),'alternativeUnconfirmed');
   field(d,'movementRestrictions',['overhead'],'declaredMovementRestriction');
   field(d.program,'gym','Une autre salle fictive','legacyProgramWrongGym');
   field(orig,'gym','Une autre salle fictive','historyWrongGym');
   field(orig,'partial',true,'partial');
   field(orig,'end',Date.now()+1,'futureRecord');
   field(ref,'feel','pain','painInEarlierSet');
   field(orig,'skipEvents',[{k:trade.from,reason:'still_occupied'}],'machineUnavailability');
   field(orig,'sessionNumber',orig.sessionNumber-1,'otherOrdinal');
   checks['duplicate']=(()=>{d.history.push({...orig});try{return any()}finally{d.history.pop()}})();
   checks['futurePreview']=!!coachPrescription(60,d.program,Date.now(),{futurePreview:true}).qaComplement;
   const probeRows=orig.logs.filter(z=>z.k===trade.from);
   const fields=(rs,key,x,test)=>{const saved=rs.map(r=>[Object.hasOwn(r,key),r[key]]);try{rs.forEach((v,i)=>{v[key]=x(v,i)});checks[test]=any()}finally{rs.forEach((v,i)=>{if(saved[i][0])v[key]=saved[i][1];else delete v[key]})}};
   fields(probeRows,'date',()=>orig.end+1000,'perSetAfterFinishedSession');
   fields(probeRows,'date',()=>orig.start-1000,'perSetBeforeSessionStart');
   fields(probeRows,'date',()=>Date.now()+1000,'perSetFuture');
   fields(probeRows,'date',()=>null,'perSetInvalidDate');
   fields(probeRows,'reps',()=>99,'perSetNinetyNineReps');
   fields(probeRows,'kg',()=>null,'perSetNonFiniteLoad');
   field(orig,'originalGym',undefined,'legacyMissingOriginalGym');
   field(orig,'originalPrescription',{},'legacyMissingOriginalPrescription');
   field(probeRows[0],'gym',undefined,'legacyMissingOwnSetGym');
   field(probeRows[0],'setNumber',undefined,'legacyMissingSetNumber');
   checks['usedDifferentNativeGym']=(()=>{ const prev=d.gym,tmp='Autre salle fictive';gyms[tmp]=structuredClone(gyms[prev]);d.gym=tmp;try{return any()}finally{d.gym=prev;delete gyms[tmp]}})();
   return {checks,readOnly:before===JSON.stringify([d.program,d.history,d.active,settings]),naturalAfter: any()};
  }""",desired.get('qaComplement'))
  if guards:
   assert guards['readOnly'] and guards['naturalAfter'] and not any(v for k,v in guards['checks'].items() if k != 'legacyMissingOriginalGym'),guards

  dlg.evaluate('(x)=>x.close()')
  page.evaluate("show('home')")
  page.get_by_role('button',name='C’est parti',exact=False).first.click()
  page.wait_for_function('!!d.active')
  seen=page.evaluate("()=>({plan:d.active.plan,details:d.active.prescription})")
  assert desired['plan']==seen['plan'] and desired['details']==seen['details'],(i+1,desired['plan'],seen['plan'])
  cancelled=complete()
  assert page.evaluate("d.program.completed===d.history.length && d.history.at(-1).closureKind==='finished'")
  prior=page.evaluate("d.history.at(-1)")
  cases.append({'no':i+1,'phase':desired['kind'],'trade':desired.get('qaComplement'),'plan':seen['plan'],'sets':{k:v['sets'] for k,v in seen['details'].items()},'guardTests':guards,'differentStationFirstInput':cancelled,'feedback':prior['feedback'],'validated_sets':len(prior['logs']),'isolationLoads':[[z['k'],z.get('kg')] for z in prior['logs'] if z['k'] in ('tri','calf','overheadtri','seatedcalf')]})
  print(json.dumps(cases[-1],ensure_ascii=False),flush=True)
 assert any(x['trade'] for x in cases)==expect,(focus,'no actual reached alternative')
 if expect:
  first=next(s for s in cases if s['trade'])
  assert first['no']>=7 and first['differentStationFirstInput'] not in ('57.5','57,5','20','20.0')
  assert first['trade']['to'] in first['plan'] and first['trade']['from'] not in first['plan']
  assert any(first['trade']['from'] in p['plan'] for p in cases[first['no']-3:first['no']-1])
 print(json.dumps({'focus':focus,'candidate':expect,'cases':len(cases),'dialogs':dialogs,'sha':hashlib.sha256((root/'index.html').read_bytes()).hexdigest()},ensure_ascii=False),flush=True)
 b.close()
srv.shutdown()


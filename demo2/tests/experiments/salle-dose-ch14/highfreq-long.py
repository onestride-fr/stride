"""Synthetic isolated native end-to-end r265 fixture. The calendar is simulated; UI and saves are native."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from datetime import datetime,timezone,timedelta
import threading,sys,json,hashlib,os,re
root=Path(sys.argv[1]).resolve(); mode=sys.argv[2]; lt=45
assert mode in ('stock','candidate')
A='Salle A fictive';B='Salle B fictive'
class Handler(SimpleHTTPRequestHandler):
 def __init__(self,*a,**kw):super().__init__(*a,directory=str(root),**kw)
 def log_message(self,*a):pass
srv=ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=srv.serve_forever,daemon=True).start()
origin=f'http://127.0.0.1:{srv.server_port}/'
t0=datetime(2026,1,5,18,tzinfo=timezone.utc)
rest='button[onclick="strideFinishExerciseRest(d.active)"]'
def date(page,day):page.clock.set_fixed_time(t0+timedelta(days=day))
def advance(page,ms):page.clock.set_fixed_time(datetime.fromtimestamp(ms/1000,timezone.utc))
def identity(page):return page.evaluate('JSON.stringify([d.program.id,d.program.focus,d.program.secondary,d.program.frequency,d.program.weeks])')
def history(page):return page.evaluate('JSON.stringify(d.history)')
def prep(page,freq,level,experience,sport):
 page.on('dialog',lambda dialog:dialog.accept())
 page.goto(origin,wait_until='domcontentloaded')
 date(page,0)
 page.evaluate("""({A,B,lt,freq,level,experience,sport})=>{
 const present=['bike','hip','abduct','leg','ham','row','press','incline','shoulder','rear','calf','pec','curl','eq_latbar','lat','eq_handle','eq_highpulley','eq_rope','eq_singlepulley','eq_mat','pal','dead','tri','eq_dumbbells','eq_bench'];
 d={gym:A,birthDate:'1984-07-01',strideGymConfirmed:true,strideGoalsConfirmed:true,focus:'glutes',secondary:['upper'],preferredFrequency:freq,stridePreferredWeekdays:Array.from({length:freq},(_,i)=>i+1),lastDuration:lt,level,strideResistanceExperience:experience,sports:sport?'Padel et vélo':'',sportFrequency:sport,coachScreen:'none',history:[],health:[],photos:[],readiness:[],settings:{}};
 if(!experience)delete d.strideResistanceExperience;
 profiles={current:'synthetic',items:{synthetic:{name:'Témoin fictif',data:d}}};gyms={
  [A]:{present:[...present],absent:[]},
  [B]:{present:present.filter(k=>k!=='hip'),absent:['hip']}
 }; show('home');save();programDialog();programSetup();
 }""",{'A':A,'B':B,'lt':lt,'freq':freq,'level':level,'experience':experience,'sport':sport})
 page.locator('#pfreq').select_option(str(freq))
 page.get_by_role('button',name='Accepter mon programme').click()
 assert page.evaluate("d.program.focus==='glutes' && d.program.secondary.includes('upper') && d.program.frequency==="+str(freq)+" && d.program.completed===0")
def planned(page):
 p=datetime.fromisoformat('2026-01-05T18:00:00+00:00')
 before=page.evaluate('JSON.stringify([d.program,d.history,d.active])')
 page.evaluate("show('journey')")
 page.locator('button[onclick="strideUpcomingSession()"]').click()
 dlg=page.locator('#strideUpcomingSession[open]');dlg.wait_for()
 assert before==page.evaluate('JSON.stringify([d.program,d.history,d.active])')
 target=page.evaluate('strideRouteTarget()')
 displayed=dlg.locator('.stride-route-preview-row').all_inner_texts()
 desired=page.evaluate("""n=>{const p=d.program;const raw=strideRouteProgramAt(p,p.completed,n);const ordinary=strideQaOrdinaryChoice(raw,n,p);const v=ordinary?strideRouteOrdered(ordinary,strideRouteProgramKey(p,n),strideRouteFull(ordinary)):raw;return {plan:v.plan,details:v.details,rawPlan:raw.plan,ordinary:!!ordinary};}""",target)
 dlg.evaluate('(x)=>x.close()')
 page.evaluate("show('home')")
 launch_target=page.locator('#duration').input_value()
 assert int(launch_target)==target==lt,(launch_target,target,lt)
 page.get_by_role('button',name='C’est parti',exact=False).first.click()
 page.wait_for_function('!!d.active')
 seen=page.evaluate("""()=>({plan:d.active.plan,details:d.active.prescription,gym:gymName(),coach:d.active.coachRevision,pt:cyclePhase(d.program,d.program.completed),minutes:d.active.plan.map(k=>d.active.prescription[k]?.minutes||0).reduce((a,b)=>a+b,0),unsafe:d.active.plan.filter(k=>!safeAvailable(k)),roles:Object.fromEntries(d.active.plan.map(k=>[k,muscleFor(k)]))})""")
 seen['preview']={'plan':desired['plan'],'rawPlan':desired['rawPlan'],'displayed':displayed,'ordinary':desired['ordinary'],'exact':desired['plan']==seen['plan'] and desired['details']==seen['details']}
 print(json.dumps({'observation':'preview','i':page.evaluate('d.program.completed'),'venue':seen['gym'],'target':target,'actual':seen['plan'],'preview':seen['preview']},ensure_ascii=False),flush=True)
 assert not seen['unsafe'],seen
 return seen
def complete(page,idx,venue):
 recalls={}; resumed=False
 for attempt in range(125):
  st=page.evaluate("""()=>({now:Date.now(),i:d.active.i,s:d.active.s,n:d.active.plan.length,rest:d.active.rest,k:d.active.plan[d.active.i],timed:!!document.querySelector('#strideCardioAction')})""")
  if st['i']>=st['n']:break
  if st['rest']:
   advance(page,max(st['rest'],st['now'])+1000)
   if page.evaluate('!!d.active.rest'):page.locator(rest).click()
   continue
  if st['timed']:
   btn=page.locator('#strideCardioAction');btn.click()
   end=page.evaluate('d.active.cardioTimer.end')
   advance(page,end+1000);page.evaluate("strideUpdateCardioAction()");btn.click();continue
  k=st['k'];kg=page.locator('#kg')
  if not st['s'] and k not in recalls:
   recalls[k]=page.evaluate("""k=>({kg:document.querySelector('#kg').value,station:!!strideStationMemoryVenue(d.active,k),foreign:document.querySelector('[data-stride-foreign-load]')?.textContent||'',dose:d.active.prescription[k],same:d.history.filter(h=>(h.logs||[]).some(z=>z.k===k&&z.gym===gymName()&&z.status==='complete')).length,any:d.history.filter(h=>(h.logs||[]).some(z=>z.k===k&&z.status==='complete')).length})""",k)
   r=recalls[k]
   if r['station'] and not r['same'] and r['any'] and venue==B:
    assert r['kg'] in ('','0') and not (r['dose'].get('cycleTarget') or {}).get('kg'),(idx,k,r)
  kg.fill('33' if venue==A else '19')
  page.locator('#reps').fill('10');page.locator('#strideWorkSetAction').click()
  if idx in (3,12) and not resumed:
   before=page.evaluate("JSON.stringify([d.active.plan,d.active.prescription,d.active.logs])")
   saved_now=page.evaluate('Date.now()');page.reload(wait_until='domcontentloaded');advance(page,saved_now)
   assert before==page.evaluate("JSON.stringify([d.active.plan,d.active.prescription,d.active.logs])")
   page.get_by_role('button',name=re.compile(r'^Reprendre\s*→$')).click()
   resumed=True
 assert page.evaluate('d.active.i>=d.active.plan.length')
 assert (idx not in (3,12)) or resumed
 page.locator('button[onclick="finish()"]').click()
 page.get_by_role('button',name='Enregistrer mon bilan').click()
 page.wait_for_function('!d.active')
 assert page.evaluate("d.program.completed===d.history.length+strideRecoveryPasses(d.program).length && d.history.at(-1).closureKind==='finished'")
 return recalls,resumed

def pass_rest(page):
 page.evaluate("show('journey')")
 page.locator('button[onclick="strideUpcomingSession()"]').click()
 dlg=page.locator('#strideUpcomingSession[open]');dlg.wait_for()
 skip=dlg.locator('[data-stride-pass-recovery]')
 if not skip.count():
  dlg.get_by_role('button',name='Fermer',exact=True).click();return False
 before=history(page);old=page.evaluate("d.program.completed");skip.click()
 page.wait_for_function('n=>d.program.completed===n+1',arg=old)
 assert history(page)==before and not page.evaluate('d.active')
 return True
try:
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path=os.environ['STRIDE_CHROMIUM'],args=['--no-sandbox','--no-proxy-server','--disable-dev-shm-usage','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
  all_rows=[]
  cohort=[(5,'regular','returning',0),(6,'regular','returning',3),(6,'regular','',3)] if os.environ.get('CH14_COHORT')=='guard' else [(5,'beginner','new',0),(5,'regular','new',3),(5,'regular','new',0),(5,'advanced','new',3),(5,'advanced','familiar',0),(6,'beginner','new',0),(6,'regular','new',3),(6,'advanced','familiar',3)]
  for freq,level,exp,sport in cohort:
   lt=45 if freq==5 else 60
   ctx=b.new_context(timezone_id='Europe/Paris',viewport={'width':390,'height':844},service_workers='block')
   ctx.route('**/*',lambda route:route.continue_() if route.request.url.startswith(origin) else route.abort())
   page=ctx.new_page();page.set_default_timeout(12000)
   prep(page,freq,level,exp,sport);id0=identity(page);rows=[]
   for idx in range(freq*3):
    date(page,(idx//freq)*7+(idx%freq))
    if pass_rest(page):
     rows.append({'slot':idx+1,'recovery':True});continue
    past=history(page);seen=planned(page)
    assert seen['gym']==A and seen['preview']['exact'] and seen['minutes']<=lt+0.01
    assert identity(page)==id0
    rec,resumed=complete(page,idx,A);prior=page.evaluate("d.history.at(-1)")
    assert json.loads(history(page))==json.loads(past)+[prior]
    assert prior['originalPlan']==seen['plan'] and prior['gym']==A
    assert all(not x['dose'].get('cycleTarget',{}).get('kg') or x['same'] for x in rec.values())
    volumes={}
    for k,m in seen['roles'].items():
     if m:volumes[m]=volumes.get(m,0)+seen['details'][k]['sets']
    rows.append({'slot':idx+1,'recovery':False,'plan':seen['plan'],'dose':seen['details'],'minutes':seen['minutes'],'phase':seen['pt'],'volume':volumes,'recall':rec,'resumed':resumed})
   assert len(rows)==3*freq and page.evaluate('d.program.completed')==3*freq
   assert len(json.loads(history(page)))==sum(not x['recovery'] for x in rows)
   all_rows.append({'freq':freq,'level':level,'experience':exp,'sport':sport,'rows':rows})
   print('CASE',mode,level,freq,flush=True)
   ctx.close()
  print('HIGH_FREQ '+json.dumps(all_rows,ensure_ascii=False),flush=True)
finally:srv.shutdown()

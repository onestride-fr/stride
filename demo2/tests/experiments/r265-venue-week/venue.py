"""Synthetic isolated native end-to-end r265 fixture. The calendar is simulated; UI and saves are native."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from datetime import datetime,timezone,timedelta
import threading,sys,json,hashlib,os,re
root=Path(sys.argv[1]).resolve(); mode=sys.argv[2]; lt=45
assert mode in ('intact','absent','move')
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
def prep(page):
 page.on('dialog',lambda dialog:dialog.accept())
 page.goto(origin,wait_until='domcontentloaded')
 date(page,0)
 page.evaluate("""({A,B,lt})=>{
 const present=['bike','hip','abduct','leg','ham','row','press','incline','shoulder','rear','calf','pec','curl','eq_latbar','lat','eq_handle','eq_highpulley','eq_rope','eq_singlepulley','eq_mat','pal','dead','tri','eq_dumbbells','eq_bench'];
 d={gym:A,birthDate:'1984-07-01',strideGymConfirmed:true,strideGoalsConfirmed:true,focus:'glutes',secondary:['upper'],preferredFrequency:3,stridePreferredWeekdays:[1,3,5],lastDuration:lt,level:'regular',strideResistanceExperience:'returning',coachScreen:'none',history:[],health:[],photos:[],readiness:[],settings:{}};
 profiles={current:'synthetic',items:{synthetic:{name:'Témoin fictif',data:d}}};gyms={
  [A]:{present:[...present],absent:[]},
  [B]:{present:present.filter(k=>k!=='hip'),absent:['hip']}
 }; show('home');save();programDialog();programSetup();
 }""",{'A':A,'B':B,'lt':lt})
 page.locator('#pfreq').select_option('3')
 page.get_by_role('button',name='Accepter mon programme').click()
 assert page.evaluate("d.program.focus==='glutes' && d.program.secondary.includes('upper') && d.program.frequency===3 && d.program.completed===0")
def change(page,branch):
 before=history(page); p=identity(page)
 page.evaluate("show('home')")
 page.get_by_role('button',name=re.compile('Lieu')).first.click()
 dlg=page.locator('#dashsettings[open]');dlg.wait_for()
 if branch=='move':
  dlg.locator('select').select_option(B)
  page.wait_for_function('x=>d.gym===x',arg=B)
  page.locator('#dashsettings[open]').get_by_role('button',name='Retour',exact=True).click()
 else:
  dlg.get_by_role('button',name='Équipements du club',exact=True).click()
  inv=page.locator('#inventorydialog[open]')
  target=inv.locator("select[onchange=\"strideOfficialInventoryStatus('hip',this.value)\"]")
  inv.wait_for()
  counts=target.count()
  if counts!=1:
   print('inventory',inv.locator('select').evaluate_all("els=>els.map(s=>[s.getAttribute('onchange'),s.value]).filter(([x])=>x?.includes('hip'))"),page.evaluate("({entry:E.hip,deps:equipmentDeps.hip,raw:document.querySelector('#inventorydialog')?.querySelector('select')?.outerHTML})"),flush=True)
   raise AssertionError(('incorrect actual selector',counts))
  assert target.input_value()=='present'
  target.select_option('absent')
  inv.get_by_role('button',name='Terminé').click()
 assert history(page)==before and identity(page)==p
 assert page.evaluate("!safeAvailable('hip')")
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
 seen=page.evaluate("""()=>({plan:d.active.plan,details:d.active.prescription,gym:gymName(),coach:d.active.coachRevision,pt:cyclePhase(d.program,d.program.completed),unsafe:d.active.plan.filter(k=>!safeAvailable(k)),roles:Object.fromEntries(d.active.plan.map(k=>[k,muscleFor(k)]))})""")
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
   page.reload(wait_until='domcontentloaded')
   assert before==page.evaluate("JSON.stringify([d.active.plan,d.active.prescription,d.active.logs])")
   page.get_by_role('button',name=re.compile(r'^Reprendre\s*→$')).click()
   resumed=True
 assert page.evaluate('d.active.i>=d.active.plan.length')
 assert (idx not in (3,12)) or resumed
 page.locator('button[onclick="finish()"]').click()
 page.get_by_role('button',name='Enregistrer mon bilan').click()
 page.wait_for_function('!d.active')
 assert page.evaluate("d.program.completed===d.history.length && d.history.at(-1).closureKind==='finished'")
 return recalls,resumed
try:
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path=os.environ['STRIDE_CHROMIUM'],args=['--no-sandbox','--no-proxy-server','--disable-dev-shm-usage'])
  ctx=b.new_context(timezone_id='Europe/Paris',viewport={'width':390,'height':844},service_workers='block')
  ctx.route('**/*',lambda route:route.continue_() if route.request.url.startswith(origin) else route.abort())
  page=ctx.new_page();prep(page);id0=identity(page); rows=[]
  for idx in range(15):
   date(page,(idx//3)*7+[0,2,4][idx%3])
   if idx==3 and mode!='intact':change(page,mode)
   seen=planned(page);venue=B if mode=='move' and idx>=3 else A
   assert seen['gym']==venue
   if idx>=3 and mode!='intact':assert 'hip' not in seen['plan']
   assert identity(page)==id0
   rec,resumed=complete(page,idx,venue)
   prior=page.evaluate("d.history.at(-1)")
   assert prior['originalPlan']==seen['plan'],(prior['originalPlan'],seen['plan'])
   assert prior['gym']==venue
   val={k:v for k,v in rec.items() if v['station']}
   glute=sum(seen['details'][k]['sets'] for k,m in seen['roles'].items() if m=='glutes')
   upper=sum(seen['details'][k]['sets'] for k,m in seen['roles'].items() if m in ['back','chest','shoulders','biceps','triceps'])
   row={'mode':mode,'n':idx+1,'phase':seen['pt'],'gym':venue,'plan':seen['plan'],'sets':{k:v['sets'] for k,v in seen['details'].items()},'gluteDirect':glute,'upperDirect':upper,'recall':val,'resumed':resumed,'program':id0,'previewExact':seen['preview']['exact']}
   rows.append(row); print(json.dumps(row,ensure_ascii=False),flush=True)
  hist=page.evaluate("d.history.map(x=>({plan:x.originalPlan,gym:x.gym,logs:x.logs}))")
  assert len(hist)==15
  assert len(set(r['phase']['phase'] for r in rows))>=3
  same=[(r['n'],k) for r in rows for k,x in r['recall'].items() if x['same'] and x['kg'] in ('33','19')]
  foreign=[(r['n'],k) for r in rows for k,x in r['recall'].items() if x['any'] and not x['same'] and x['foreign']]
  baseline_hip=any('hip' in r['plan'] for r in rows[:3])
  assert baseline_hip,rows[:3]
  assert same
  if mode=='move':assert foreign
  print(json.dumps({'mode':mode,'closures':15,'resumes':2,'chrome':b.version,'sha':hashlib.sha256((root/'index.html').read_bytes()).hexdigest(),'sameStationRecall':same,'foreignRecallReadOnly':foreign,'weekTotals':[{'glute':sum(r['gluteDirect'] for r in rows[i:i+3]),'upper':sum(r['upperDirect'] for r in rows[i:i+3])} for i in range(0,15,3)]}),flush=True)
  ctx.close();b.close()
finally:srv.shutdown()

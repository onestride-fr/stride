from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from datetime import datetime,timezone
import threading,sys,json,hashlib,os
root=Path(sys.argv[1]).resolve()
class Handler(SimpleHTTPRequestHandler):
 def __init__(self,*a,**kwargs):super().__init__(*a,directory=str(root),**kwargs)
 def log_message(self,*a):pass
srv=ThreadingHTTPServer(('127.0.0.1',0),Handler);threading.Thread(target=srv.serve_forever,daemon=True).start()
origin=f'http://127.0.0.1:{srv.server_port}/'
src=Path('matrix.cjs').read_text()
src=src[src.index('const H=harness,'):]
ending=src.index('console.log(JSON.stringify')
src=src[:ending]+'return capture;'
src=src.replace('const H=harness,','const capture={};const H=harness,').replace(' const venue='," if(level!=='regular'||experience!=='new'||freq!==3||mins!==45||weeks!==8||gear!=='complete')continue;const venue=")
src=src.replace("focus:'chest',secondary:['fat']", "focus:'back',secondary:[]")
src=src.replace('  const {spec,rows,phase,...other}=predict', '  if([0,3].includes(i))capture[i]={d:structuredClone(d),g:structuredClone(g),at};\n  const {spec,rows,phase,...other}=predict')
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ['STRIDE_CHROMIUM'],args=['--no-sandbox','--no-proxy-server','--disable-dev-shm-usage'])
 cases=[]
 for test in ('first','late','existing','pain','no-row'):
  ctx=b.new_context(timezone_id='Europe/Paris',viewport={'width':390,'height':844},service_workers='block')
  ctx.route('**/*',lambda route:route.continue_() if route.request.url.startswith(origin) else route.abort())
  page=ctx.new_page();page.goto(origin,wait_until='domcontentloaded')
  code="""(()=>{
  const harness={E,weekKinds,cyclePhase,coachPrescription,isTimed,muscleFor,muscleCredits,goalCap,safeAvailable,exercisePresent,weeklyCounts,strideGymTargetWeeklyCounts,
  set(x,gear){d=x;gyms={[x.gym]:gear};},weeklyStrategy:strideRuntimeGymStrategy,movement:k=>movementPatterns[k]};
  const check=x=>{if(!x)throw Error('invariant failed')};check.equal=(a,b)=>check(a===b);
  """+src.replace('assert(', 'check(').replace('assert.equal','check.equal')+'})()'
  data=page.evaluate(code)
  fixture=data[str(0 if test=='first' else 3)]
  stock='strideQaPecWeekToken' not in (root/'index.html').read_text()
  if stock: Path('native-fixture-stock.json').write_text(json.dumps(data))
  elif test=='old-legacy':fixture=json.loads(Path('native-fixture-stock.json').read_text())['8']
  page.clock.set_fixed_time(datetime.fromtimestamp(fixture['at']/1000,timezone.utc))
  page.evaluate("""({d:x,g})=>{
    x.strideGoalsConfirmed=true;
    d=x;gyms={[x.gym]:g};profiles={current:'fixture',items:{fixture:{name:'Profil fictif',data:d}}};
    show('home');save();
  }""",fixture)
  if test=='existing':page.evaluate("delete d.program.strideQaAnchorFirstV1;show('home')")
  if test=='no-row':page.evaluate("gyms[d.gym].present=gyms[d.gym].present.filter(k=>k!=='row');gyms[d.gym].absent.push('row');show('home')")
  if test=='unconfirmed':page.evaluate("gyms[d.gym].present=gyms[d.gym].present.filter(k=>k!=='lat');show('home')")
  if test=='shift':page.evaluate("d.program.strideWeekdays=[1,2,5];show('home')")
  if test=='old-legacy':page.evaluate("delete d.program.strideQaPecWeekV1;show('home')")
  if test=='press-absent':page.evaluate("gyms[d.gym].present=gyms[d.gym].present.filter(k=>k!=='press');gyms[d.gym].absent.push('press');show('home')")
  if test=='shorter':page.evaluate("d.lastDuration=45;show('home')")
  if test=='pain':page.evaluate("d.coachScreen='review';show('home')")
  history=page.evaluate('JSON.stringify(d.history)')
  marker=page.evaluate('d.program.strideQaAnchorFirstV1||null')
  before=page.evaluate('JSON.stringify([d.program,d.history,d.active])')
  page.evaluate("show('journey')")
  page.locator('button[onclick="strideUpcomingSession()"]').click()
  page.locator('#strideUpcomingSession[open]').wait_for(timeout=8000)
  assert before==page.evaluate('JSON.stringify([d.program,d.history,d.active])')
  expected=page.evaluate("n=>strideRouteProgramAt(d.program,d.program.completed,n)",45)
  page.locator('#strideUpcomingSession[open]').evaluate('(x)=>x.close()')
  page.evaluate("show('home')")
  la=page.get_by_role('button',name='C’est parti',exact=False).first
  la.click()
  if test=='pain':
   assert not page.evaluate('!!d.active') and page.evaluate('d.program.strideQaAnchorFirstV1||null')==marker
   cases.append({'test':test,'blocked':True})
   ctx.close();continue
  page.wait_for_function('!!d.active',timeout=8000)
  if test=='no-row':assert expected.get('qaAnchored') in (None,'lat') and 'row' not in expected['plan']
  observed=page.evaluate("""()=>({plan:d.active.plan,details:d.active.prescription,mark:d.program.strideQaAnchorFirstV1||null})""")
  if test=='press-absent':assert 'press' not in observed['plan'] and not expected.get('qaPecWeek')
  if test=='shorter':assert expected['remaining']>=0 and not expected.get('qaPecWeek')
  assert expected['plan']==observed['plan'],(test,observed,expected)
  assert expected['details']==observed['details']
  assert page.evaluate('JSON.stringify(d.history)')==history
  new='strideQaAnchorOrigin(p,now' in (root/'index.html').read_text()
  assert bool(observed['mark'])==(new and test in ('first','late','pain','no-row')),(test,observed)
  if test=='active-at-open':
   freeze=page.evaluate('JSON.stringify(d.active)')
   page.reload(wait_until='domcontentloaded')
   page.evaluate("show('home')")
   page.get_by_role('button',name='Reprendre',exact=False).first.click()
   assert freeze==page.evaluate('JSON.stringify(d.active)')
  cases.append({'test':test,'plan':observed['plan'],'sets':[(k,v['sets']) for k,v in observed['details'].items()],'marker':bool(observed['mark'])})
  ctx.close()
 print(json.dumps({'hash':hashlib.sha256((root/'index.html').read_bytes()).hexdigest(),'cases':cases},ensure_ascii=False))
 b.close()
srv.shutdown()

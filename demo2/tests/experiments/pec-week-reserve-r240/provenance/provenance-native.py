from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from datetime import datetime,timezone
import threading,sys,json,hashlib,os
root=Path(sys.argv[1]).resolve()
data=json.loads(Path(sys.argv[2]).read_text())
old=sys.argv[3]=='hold'
class Handler(SimpleHTTPRequestHandler):
 def __init__(self,*a,**kw):super().__init__(*a,directory=str(root),**kw)
 def log_message(self,*a):pass
srv=ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=srv.serve_forever,daemon=True).start()
origin=f'http://127.0.0.1:{srv.server_port}/'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ['STRIDE_CHROMIUM'],args=['--no-sandbox','--no-proxy-server','--disable-dev-shm-usage'])
 ctx=b.new_context(timezone_id='Europe/Paris',viewport={'width':390,'height':844},service_workers='block')
 ctx.route('**/*',lambda route:route.continue_() if route.request.url.startswith(origin) else route.abort())
 page=ctx.new_page();page.on('dialog',lambda d:d.accept())
 page.goto(origin,wait_until='domcontentloaded')
 def seed(at,token=None):
  fixture=data[str(at)]
  page.clock.set_fixed_time(datetime.fromtimestamp(fixture['at']/1000,timezone.utc))
  page.evaluate("""({d:x,g,token})=>{
  x.strideGoalsConfirmed=true;x.focus=x.program.focus;x.secondary=x.program.secondary;x.preferredFrequency=x.program.frequency;
  if(token)x.program.strideQaPecWeekV1=token;
  d=x;gyms={[x.gym]:g};profiles={current:'fixture',items:{fixture:{name:'Profil fictif',data:d}}};
  localStorage.setItem('onestride-goal-pilot:'+profiles.current,'on');show('home');save();
  }""",{**fixture,'token':token})
 def begin():
  page.evaluate("show('home')")
  page.get_by_role('button',name='C’est parti',exact=False).first.click()
  page.wait_for_function('!!d.active',timeout=8000)
  return page.evaluate('d.program.strideQaPecWeekV1')
 def freeze():
  return page.evaluate("JSON.stringify([d.program.id,d.program.completed,d.history,d.active])")
 def view():
  before=freeze()
  page.evaluate("show('journey')")
  page.locator('button[onclick="strideUpcomingSession()"]').click()
  dlg=page.locator('#strideUpcomingSession[open]');dlg.wait_for()
  val=page.evaluate("()=>({active:!!strideRouteProgramAt(d.program,d.program.completed,60).qaPecWeek,epoch:d.program.strideVolumeGoalChangedAt||null,marker:d.program.strideQaPecWeekV1||null,layout:d.program.stridePendingLayout||d.program.coachSplit||''})")
  assert before==freeze()
  dlg.evaluate('(x)=>x.close()')
  return val
 def edit(focus,layout=None):
  before=freeze()
  page.evaluate('goalEditor(false)')
  dlg=page.locator('#goaldialog[open]')
  dlg.locator('#focus').select_option(focus)
  if layout:
   # Exercise the actual saved layout callback without relying on presentation when the unchanged historical context suppresses the recommendation pill.
   option=dlg.locator('[data-stride-cardio-select='+layout+']')
   if option.count() and option.is_visible():option.click()
   else:dlg.evaluate('(d,k)=>{d.dataset.strideCardioDraft=k}',layout)
  dlg.get_by_role('button',name='Mettre à jour mon programme actuel').click()
  page.wait_for_function("!document.querySelector('#goaldialog[open]')")
  assert before==freeze()
  return view()
 seed(0)
 before=freeze()
 assert view()['active'] and before==freeze()
 marker=begin()
 assert marker and page.evaluate('d.history.length===0')
 active=freeze()
 page.reload(wait_until='domcontentloaded')
 assert active==freeze()
 seed(8,marker)
 states=[view(),edit('chest'),edit('upper'),edit('chest')]
 assert states[0]['active'] and states[1]['active'] and states[1]['marker']==marker and states[1]['epoch'] is None
 assert not states[2]['active'] and states[2]['epoch'] is not None
 assert states[3]['active']==old and bool(states[3]['marker'])==old
 page.reload(wait_until='domcontentloaded')
 assert view()['active']==old
 seed(8,marker)
 # Different effective strategy: preserve no-reset behavior irrespective of whether it is scheduled next week.
 layout_changed=edit('chest','gymcardio')
 assert not layout_changed['active'] and layout_changed['layout']
 assert bool(layout_changed['marker'])==old
 # Revert via native strategy mutation; this exact hard-to-reach deferred cancellation retains subsequent journal independence.
 before=freeze()
 page.evaluate("()=>{strideCommitProgramLayout(d.program,'');save()}")
 assert before==freeze() and not view()['layout']
 assert view()['active']==old
 print(json.dumps({'hash':hashlib.sha256((root/'index.html').read_bytes()).hexdigest(),'genuineFirstMarker':marker,'sameEdit':states[1],'objectiveAway':states[2],'objectiveBack':states[3],'layoutChanged':layout_changed,'layoutReturned':view(),'sameFixedTimestampEdits':states[2]['epoch']==states[3]['epoch'],'activeReloadUnchanged':True},ensure_ascii=False))
 b.close()
srv.shutdown()

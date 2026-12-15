from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from datetime import datetime,timezone,timedelta
from zoneinfo import ZoneInfo
import threading,sys,json,hashlib,os
root=Path(sys.argv[1]).resolve(); data=json.loads(Path('fixtures.json').read_text())
hash=hashlib.sha256((root/'index.html').read_bytes()).hexdigest()
is_new=hash=='161db908beba0b7b485ff272edf6d821a4b34f11213e9c8e66b5f18c7428a5da'
assert is_new or hash=='908b65cbb98e1f0e25ae6f5455ee28c57cd3d4b4dcbd549191204d68f21edbed'
class Handler(SimpleHTTPRequestHandler):
 def __init__(self,*a,**kw):super().__init__(*a,directory=str(root),**kw)
 def log_message(self,*a):pass
srv=ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=srv.serve_forever,daemon=True).start()
origin=f'http://127.0.0.1:{srv.server_port}/'
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ['STRIDE_CHROMIUM'],args=['--no-sandbox','--no-proxy-server','--disable-dev-shm-usage'])
 outcomes=[];marker=None
 for test in ('first','first-confirmed-hip','first-absent-leg','first-restriction'):
  c=b.new_context(timezone_id='Europe/Paris',viewport={'width':390,'height':844},service_workers='block',locale='fr-FR',is_mobile=True,has_touch=True)
  c.route('**/*',lambda route:route.continue_() if route.request.url.startswith(origin) else route.abort())
  p=c.new_page(); p.on('dialog',lambda a:a.accept());p.goto(origin,wait_until='domcontentloaded')
  init=True
  fixture=json.loads(json.dumps(data['0' if init else '3']))
  q=fixture['d'];q['focus']='glutes';q['secondary']=['balanced'];q['strideResistanceExperience']='returning';q['lastDuration']=30
  prog=q['program'];prog['focus']='glutes';prog['secondary']=['balanced'];prog.pop('strideWeekStrategy',None)
  fixture['g']={'present':['bike','row','leg','abduct','tri','pal','rear','calf','incline'],'absent':[]}
  if test=='first-confirmed-hip':fixture['g']['present'].append('hip')
  if test=='first-absent-leg':fixture['g']['present'].remove('leg');fixture['g']['absent'].append('leg')
  if test=='first-restriction':q['movementRestrictions']=['knee']
  t=datetime.fromtimestamp(fixture['at']/1000,timezone.utc)
  if test=='relocated-schedule':t-=timedelta(days=1)
  p.clock.set_fixed_time(t)
  p.evaluate("""({d:x,g,mark,test})=>{
    delete x.program.strideQaAnchorFirstV1;
    if(mark)x.program.strideQaAnchorFirstV1=mark;
    if(test==='unstarted-edit')x.program.focus='upper';
    x.strideGoalsConfirmed=true;x.focus=x.program.focus;x.secondary=x.program.secondary;x.preferredFrequency=x.program.frequency;
    d=x;gyms={[x.gym]:g};profiles={current:'alpha',items:{alpha:{name:'Fictif',data:d},other:{name:'Fictif isolé',data:{history:[]}}}};
    show('home');save();
  }""",{**fixture,'test':test,'mark':marker if not init and test!='older-cycle' else None})
  def edit(focus):
   p.evaluate('goalEditor(false)')
   dlg=p.locator('#goaldialog[open]')
   dlg.locator('#focus').select_option(focus)
   dlg.get_by_role('button',name='Mettre à jour mon programme actuel').click()
   p.wait_for_function("!document.querySelector('#goaldialog[open]')")
  if test=='unstarted-edit':edit('back')
  if test=='same-ms-edit-return':
   edit('upper'); edit('back')
   assert not p.evaluate('d.program.strideQaAnchorFirstV1')
  if test=='presumed-row':p.evaluate("gyms[d.gym].present=gyms[d.gym].present.filter(k=>k!=='row')")
  if test=='loose-lat-and-row-absent':p.evaluate("gyms[d.gym].present=gyms[d.gym].present.filter(k=>!['row','lat'].includes(k));gyms[d.gym].present.push('eq_lat_bar');gyms[d.gym].absent.push('row')")
  if test=='gym-switch':p.evaluate("let gg=structuredClone(gyms[d.gym]);d.gym='Salle fictive bis';gyms[d.gym]=gg;d.strideGymConfirmed=true")
  if test=='shortened':p.evaluate("d.lastDuration=30")
  if test=='already-active':
   p.evaluate("""()=>{let h=d.history.at(-1), dose=h.originalPrescription;d.active={programId:d.program.id,gym:d.gym,plan:Object.keys(dose),prescription:dose,i:1,s:0,start:Date.now(),logs:[],skips:[],paused:true};save()}""")
   active=p.evaluate('JSON.stringify(d.active)'); p.reload(wait_until='domcontentloaded');p.evaluate("show('home')")
   p.get_by_role('button',name='Reprendre',exact=False).first.click(); after=p.evaluate('JSON.stringify(d.active)')
   assert active==after,(test,active,after)
   outcomes.append({'test':test,'activePreserved':True});c.close();continue
  state="JSON.stringify([d.program,d.history,d.active,profiles.items.other])"
  before=p.evaluate(state)
  p.evaluate("show('journey')")
  p.locator('button[onclick="strideUpcomingSession()"]').click()
  dlg=p.locator('#strideUpcomingSession[open]');dlg.wait_for()
  assert before==p.evaluate(state)
  n=30
  spec=p.evaluate('n=>strideRouteProgramAt(d.program,d.program.completed,n)',n)
  dlg.evaluate('(x)=>x.close()')
  if test=='clinical-review-after-preview':p.evaluate("d.coachScreen='review';save()")
  if test=='midcycle-reload':
   p.evaluate('save()')
   p.reload(wait_until='domcontentloaded')
  p.evaluate("show('home')")
  p.get_by_role('button',name='C’est parti',exact=False).first.click()
  if test=='clinical-review-after-preview':
   assert not p.evaluate('!!d.active')
   assert json.loads(before)[0:2]==json.loads(p.evaluate(state))[0:2]
   outcomes.append({'test':test,'blocked':True});c.close();continue
  p.wait_for_function('!!d.active',timeout=8000)
  active=p.evaluate("({plan:d.active.plan,details:d.active.prescription,mark:d.program.strideQaAnchorFirstV1||null})")
  assert {k:spec[k] for k in ('plan','details')}=={k:active[k] for k in ('plan','details')},(test,spec,active)
  src, dst=json.loads(before),json.loads(p.evaluate(state));assert src[1]==dst[1] and src[3]==dst[3]
  assert all(src[0].get(k)==dst[0].get(k) for k in ['id','completed','sessions','partialSessions','strideWeekdays','changes'])

  if test in ['same-ms-edit-return','older-cycle']:assert not active['mark'] and not spec.get('qaAnchored')
  if test in ['gym-switch','loose-lat-and-row-absent']:assert not spec.get('qaAnchored')
  if test=='unstarted-edit':assert bool(active['mark'])==is_new
  coverage=p.evaluate('plan=>Object.fromEntries(plan.map(id=>[id,muscleFor(id)]))',active['plan'])
  outcomes.append({'test':test,'plan':active['plan'],'dose':{k:v['sets'] for k,v in active['details'].items()},'contextToken':bool(spec.get('qaAnchorOrigin')),'marker':bool(active['mark']),'actualAnchor':spec.get('qaAnchored'),'minutes':n-spec['remaining'],'mainMuscles':coverage})
  c.close()
 b.close()
 print(json.dumps({'hash':hash,'cases':outcomes},ensure_ascii=False))
srv.shutdown()

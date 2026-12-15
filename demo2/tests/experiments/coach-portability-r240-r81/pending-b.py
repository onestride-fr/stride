from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from datetime import datetime,timedelta
from zoneinfo import ZoneInfo
import hashlib,json,os,sys,threading
root=Path(sys.argv[1]).resolve(); sha=hashlib.sha256((root/'index.html').read_bytes()).hexdigest()
assert sha=='547bf5bf3335769193dddbdbad7a17ddab62db42100cf1916df61baf6fd373d3',sha
day=datetime(2026,1,5,19,tzinfo=ZoneInfo('Europe/Paris'))
class Server(SimpleHTTPRequestHandler):
 def __init__(self,*a,**kw):super().__init__(*a,directory=str(root),**kw)
 def log_message(self,*a):pass
srv=ThreadingHTTPServer(('127.0.0.1',0),Server);threading.Thread(target=srv.serve_forever,daemon=True).start()
origin=f'http://127.0.0.1:{srv.server_port}/'
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--no-proxy-server','--disable-dev-shm-usage'])
 out=[]
 for enum in ('beginner','new'):
  ctx=b.new_context(timezone_id='Europe/Paris',viewport={'width':390,'height':844},service_workers='block',locale='fr-FR',is_mobile=True,has_touch=True)
  ctx.route('**/*',lambda route:route.continue_() if route.request.url.startswith(origin) else route.abort())
  p=ctx.new_page(); p.clock.set_fixed_time(day); p.goto(origin,wait_until='domcontentloaded')
  p.evaluate("""(experience)=>{
    const g='Salle fictive',now=Date.now();
    const program={id:'synthetic',name:'Cycle fictif',focus:'balanced',secondary:[],frequency:2,weeks:5,completed:0,total:10,started:now,created:now,sessions:[],changes:[],partialSessions:[],sports:'padel',sportFrequency:1,gym:g};
    d={name:'Profil fictif',history:[],settings:{press:{seat:4,kg:37.5}},active:null,focus:'balanced',secondary:[],level:'regular',strideResistanceExperience:experience,birthDate:'1990-01-01',gym:g,planGym:g,coachScreen:'none',lastDuration:60,readiness:[],strideGymConfirmed:true,strideGoalsConfirmed:true,preferredFrequency:2,sportFrequency:1,program};
    gyms={[g]:{present:['press','row','leg','lat','ham','hip','bike','kick','calf','curl','tri','pec','shoulder','dead','pal','abduct','legext','rear','lateral'],absent:[]}};
    profiles={current:'alpha',items:{alpha:{name:'Profil fictif',data:d}}};show('home');save();
  }""",enum)
  before=p.evaluate("strideRouteProgramAt(d.program,1,60)")
  earlyEligibility=p.evaluate("!!strideR81RehearsalFoundation({...d.program,completed:1},Date.now(),60,{})")
  p.locator('button[onclick="start()"]').first.click();p.wait_for_function('!!d.active')
  p.evaluate("""()=>{
    // Synthetic successful outcome of the first REAL launch. This section does
    // not claim to test the first finish UI. Never run on a non-fictional source.
    let a=d.active,now=Date.now(),concluded={programId:a.programId||d.program.id,gym:d.gym,originalGym:d.gym,sessionNumber:1,start:now,end:now+50*60000,closureKind:'finished',logs:[{k:'press',reps:9,kg:35,status:'complete',setNumber:1,date:now+10*60000,gym:d.gym}]};
    d.history.push(concluded);d.program.sessions.push(concluded);d.program.completed=1;d.active=null;save();show('home');
  }""")
  p.clock.set_fixed_time(day+timedelta(days=3))
  p.evaluate("show('journey')")
  p.locator('button[onclick="strideUpcomingSession()"],button[onclick="strideUpcomingSession(1)"]').first.click()
  p.locator('#strideUpcomingSession[open]').wait_for()
  latest=p.evaluate('strideRouteProgramAt(d.program,1,60)')
  latestEligibility=p.evaluate("!!strideR81RehearsalFoundation({...d.program,completed:1},Date.now(),60,{})")
  p.locator('#strideUpcomingSession').evaluate('(x)=>x.remove()');p.evaluate("show('home')")
  noMutation=p.evaluate("JSON.stringify([d.program,d.history,d.settings])")
  p.locator('button[onclick="start()"]').first.click();p.wait_for_function('!!d.active')
  active=p.evaluate("({plan:d.active.plan,details:d.active.prescription})")
  assert {k:latest[k] for k in ('plan','details')}==active
  assert noMutation==p.evaluate("JSON.stringify([d.program,d.history,d.settings])")
  assert earlyEligibility==(enum=='beginner') and latestEligibility is False
  assert ('press' in before['plan'])==(enum=='beginner')
  assert 'barbench' in active['plan'] and 'press' not in active['plan']
  out.append({'enum':enum,'futureColdPlanB':before['plan'],'activeB':active['plan'],'refreshedBMatchesActive':True,'earlyEligibility':earlyEligibility,'lateEligibility':latestEligibility})
  ctx.close()
 b.close()
 print(json.dumps({'html':sha,'cases':out},ensure_ascii=False))
srv.shutdown()

from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from datetime import datetime
import hashlib,json,os,sys,threading,zoneinfo
fixed=datetime(2026,1,5,19,tzinfo=zoneinfo.ZoneInfo('Europe/Paris'))
class Server(SimpleHTTPRequestHandler):
 def __init__(self,*args,**kw):super().__init__(*args,directory=str(root),**kw)
 def log_message(self,*args):pass
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--no-proxy-server','--disable-dev-shm-usage'])
 out=[]
 for label,expected_index,expected_sw in [
  ('beta-page','908b65cbb98e1f0e25ae6f5455ee28c57cd3d4b4dcbd549191204d68f21edbed','73a31963e5fc43f2dd2352c3ca089c118aeacb030617f38d81fc4ba77c9cfe6f'),
  ('prod-page','458c5a2f202912ccef1b2cb22893cf4d4d9685d3c3d886f848a5e8d976e5abe9','a7a65e320c434f82a631d9e7c6defb50d4697548d249b1ed4a49b0207cf9d2e3')]:
  root=Path(sys.argv[1]).resolve()/label
  assets={k:hashlib.sha256((root/k).read_bytes()).hexdigest() for k in ('index.html','sw.js')}
  assert assets=={'index.html':expected_index,'sw.js':expected_sw}
  srv=ThreadingHTTPServer(('127.0.0.1',0),Server);threading.Thread(target=srv.serve_forever,daemon=True).start()
  origin=f'http://127.0.0.1:{srv.server_port}/'
  entries=[]
  for t in ('auto','try-three','declared-two','three-not-confirmed','three-push-restricted'):
   ctx=b.new_context(timezone_id='Europe/Paris',viewport={'width':390,'height':844},service_workers='block',locale='fr-FR',is_mobile=True,has_touch=True)
   ctx.route('**/*',lambda route:route.continue_() if route.request.url.startswith(origin) else route.abort())
   p=ctx.new_page()
   errors=[];p.on('pageerror',lambda e: errors.append(str(e)))
   p.clock.set_fixed_time(fixed)
   p.goto(origin,wait_until='domcontentloaded')
   p.evaluate("""(t)=>{
    const venue='Salle fictive',now=Date.now(),gear=['press','row','leg','lat','ham','hip','bike','kick','calf','curl','tri','pec','shoulder','dead','pal','abduct','legext','rear','lateral'];
    const plan={id:'proof-program',name:'Cycle fictif',focus:'balanced',secondary:[],frequency:3,weeks:5,completed:0,total:15,started:now,created:now,sessions:[],changes:[],partialSessions:[],gym:venue,strideWeekdays:[1,3,5]};
    d={name:'Profil fictif',history:[],programHistory:[],health:[],photos:[],settings:{press:{seat:4,kg:37.5}},active:null,focus:'balanced',secondary:[],level:t==='declared-two'?'regular':'beginner',
     strideResistanceExperience:'new',birthDate:'1990-01-01',gym:venue,planGym:venue,coachScreen:'none',lastDuration:60,readiness:[],strideGymConfirmed:true,strideGoalsConfirmed:true,
     preferredFrequency:3,program:plan};
    if(t==='three-push-restricted')d.movementRestrictions=['push'];
    gyms={[venue]:{present:t==='three-not-confirmed'?gear.filter(k=>!['press','row','leg','lat','ham','hip'].includes(k)):gear,absent:[]}};
    profiles={current:'alpha',items:{alpha:{name:'Profil fictif',data:d},beta:{name:'Témoin distinct',data:{active:null,history:[{id:'safe',logs:[]}]}}}};
    show('home');save();
   }""",t)
   p.evaluate("""()=>{ if(!document.getElementById('profilepicker')) {const dialog=document.createElement('dialog');dialog.id='profilepicker';document.body.append(dialog)};editLocalProfile();const dialog=document.getElementById('profilepicker');if(!dialog.open)dialog.showModal() }""")
   field=p.locator('#strideSeriesPreference')
   supports=field.count()==1
   if supports and t!='auto':
    field.evaluate("(element)=>{element.closest('details').open=true;}")
    field.select_option('two' if t=='declared-two' else 'three')
   submit=p.locator('#profilepicker button[onclick="saveLocalProfile()"]')
   if submit.count():submit.click()
   else:p.locator('#profilepicker').evaluate('(d)=>d.remove()')
   pref=p.evaluate("d.strideSeriesPreference||null")
   assert pref==({'auto':None,'declared-two':'two'}.get(t,'three') if supports else None)
   state="JSON.stringify([d.program,d.history,d.settings,d.active,profiles.items.beta])"
   before=p.evaluate(state)
   p.evaluate("show('journey')")
   btn=p.locator('button[onclick="strideUpcomingSession()"],button[onclick="strideUpcomingSession(0)"]').first
   btn.click()
   p.locator('#strideUpcomingSession[open]').wait_for()
   expected=p.evaluate('strideRouteProgramAt(d.program,0,60)')
   assert before==p.evaluate(state)
   p.locator('#strideUpcomingSession').evaluate('(d)=>d.remove()')
   p.evaluate("show('home')")
   p.locator('button[onclick="start()"]').first.click()
   p.wait_for_function('!!d.active',timeout=8000)
   actual=p.evaluate('({plan:d.active.plan,details:d.active.prescription})')
   assert actual=={k:expected[k] for k in ['plan','details']},(label,t,actual,expected)
   after=p.evaluate(state)
   x,y=json.loads(before),json.loads(after); assert x[1:3]==y[1:3] and x[4]==y[4] and all(x[0].get(k)==y[0].get(k) for k in ('id','focus','frequency','completed','sessions','partialSessions','changes')); delta={k:y[0].get(k) for k in (x[0].keys()|y[0].keys()) if x[0].get(k)!=y[0].get(k)}
   assert not errors, (label,t,errors)
   entries.append({'case':t,'preferenceShown':supports,'preferenceSaved':pref,'programDeltaOnLaunch':delta,'plan':actual['plan'],'dose':{k:[v['sets'],v.get('reps'),v.get('rest'),v.get('minutes')] for k,v in actual['details'].items()}})
   ctx.close()
  out.append({'edition':label,'hashes':assets,'cases':entries})
  srv.shutdown()
 b.close()
 print(json.dumps(out,ensure_ascii=False))

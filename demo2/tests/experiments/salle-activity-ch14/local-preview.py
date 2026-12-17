"""Native Chromium PWA. Both releases isolated on one loopback origin, with no real accounts."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from datetime import datetime,timezone
import hashlib,threading,os,sys,socket,json,re
stock,candidate=map(lambda x:Path(x).resolve(),sys.argv[1:3])
version=stock; network_off=False; hits=[]; rejected=0
def actual_cache(root):return re.search(r"const C='([^']+)'",(root/'sw.js').read_text())[1]
OLD=actual_cache(stock);NEW=actual_cache(candidate)
assert re.fullmatch(r'coach-demo2-v1\.0\.212-r265-catalogue-5-[a-f0-9]{16}',OLD),OLD
assert re.fullmatch(r'coach-demo2-v1\.0\.212-r265-ch14-pwa-qa-[a-f0-9]{16}',NEW),NEW
ASSET='stride-salle-daily-context.js?v=ch14-pwa-1'
class Handler(SimpleHTTPRequestHandler):
 def __init__(self,*a,**kw):super().__init__(*a,directory=str(version),**kw)
 def log_message(self,*a):pass
 def end_headers(self):
  self.send_header('Cache-Control','no-store');super().end_headers()
 def do_GET(self):
  global rejected
  if network_off:
   rejected+=1;self.close_connection=True
   try:self.connection.shutdown(socket.SHUT_RDWR)
   except OSError:pass
   return
  hits.append([version.name,self.path]);super().do_GET()
srv=ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=srv.serve_forever,daemon=True).start()
origin=f'http://127.0.0.1:{srv.server_port}/'
t0=datetime(2026,1,5,18,tzinfo=timezone.utc)
def SHA(path):return hashlib.sha256(path.read_bytes()).hexdigest()
def visit(page,expected):
 page.goto(origin,wait_until='domcontentloaded')
 page.wait_for_function("e=>Boolean(window.StrideSalleDailyContext)===e",arg=expected)
 page.clock.set_fixed_time(t0)
def worker(page,expected,previous=None):
 page.evaluate("""async()=>{const r=await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'});await r.update()}""")
 page.wait_for_function("""async({expected,previous})=>{const k=await caches.keys();return !!navigator.serviceWorker.controller&&k.includes(expected)&&(!previous||!k.includes(previous));}""",arg={'expected':expected,'previous':previous})
 assert page.evaluate("document.querySelector('meta[name=application-version]').content")== '1.0.212'
def check_cache(page,name,root,asset=False):
 async_hash="""async ({name,file})=>{const cache=await caches.open(name),r=await cache.match(file);if(!r)return null;const a=await crypto.subtle.digest('SHA-256',await r.arrayBuffer());return Array.from(new Uint8Array(a),x=>x.toString(16).padStart(2,'0')).join('');}"""
 assert page.evaluate(async_hash,{'name':name,'file':'./index.html'})==SHA(root/'index.html')
 if asset:assert page.evaluate(async_hash,{'name':name,'file':'./'+ASSET})==SHA(root/ASSET.split('?')[0])
def switch_app(page,root,expected,previous):
 global version
 version=root
 worker(page,expected,previous);visit(page,expected==NEW);check_cache(page,expected,root,expected==NEW)
def go_offline(ctx,page,expected):
 global network_off
 # Real test origin rejects all HTTP while Chromium network emulation is also offline.
 network_off=True;c0=len(hits);ctx.set_offline(True);page.close()
 page=ctx.new_page();page.set_default_timeout(15000)
 visit(page,expected==NEW)
 assert page.evaluate("!navigator.onLine && !!navigator.serviceWorker.controller")
 assert page.evaluate("""async()=>{try{await fetch('./qa-unavailable',{method:'POST'});return false}catch{return true}}""")
 assert len(hits)==c0,(hits[c0:],expected)
 return page
def reconnect(ctx,page):
 global network_off
 network_off=False;ctx.set_offline(False)
 page.wait_for_function('navigator.onLine')
def pick(page,name):
 page.get_by_role('button',name='Menu',exact=True).click()
 page.get_by_role('button',name='Gestion des profils',exact=True).click()
 dlg=page.locator('#profilepicker[open]')
 if name:
  dlg.locator('button.profiletile').filter(has=page.get_by_text(name,exact=True)).click()
  page.wait_for_function("name=>profiles.items[profiles.current].name===name",arg=name)
 return dlg
def profile(page):
 dlg=pick(page,None);dlg.get_by_role('button',name='Modifier mon profil',exact=True).click();return dlg
def done_profile(page):
 page.keyboard.press('Escape');page.locator('#profilepicker[open]').wait_for(state='hidden')
def form(page):
 dlg=profile(page);dlg.get_by_role('button',name='Mon activité quotidienne',exact=True).click()
 daily=page.locator('#strideDailyActivityDialog[open]');daily.wait_for()
 return daily
def snapshot(page):
 return page.evaluate("JSON.stringify([d.program,d.active,d.history,d.strideDailyActivity,profiles.items.newest.data.strideDailyActivity,profiles.items.forward.data.strideDailyActivity,profiles.items.future.data.strideDailyActivity])")
def marker(page):
 return page.evaluate("JSON.stringify([profiles.items.forward.data.strideDailyActivity,profiles.items.future.data.strideDailyActivity])")
def persisted(page):
 return page.evaluate("JSON.stringify(JSON.parse(localStorage.getItem(profileKey)).items.legacy.data.strideDailyActivity)")
def prime(page):
 page.evaluate("""()=>{
  const g='Salle fictive';
  const make=()=>({gym:g,birthDate:'1984-01-01',strideGymConfirmed:true,strideGoalsConfirmed:true,focus:'legs',secondary:['upper'],preferredFrequency:3,stridePreferredWeekdays:[1,3,5],lastDuration:45,level:'regular',strideResistanceExperience:'new',strideSeriesPreference:'two',coachScreen:'none',history:[],health:[],photos:[],readiness:[],settings:{}});
  const a=make(),newest=make(),forward=make(),future=make();
  a.history=[{id:'archive-fixture',start:Date.now()-50*86400000,end:Date.now()-50*86400000+600000,gym:g,closureKind:'finished',originalPlan:['leg'],logs:[{k:'leg',kg:17,reps:9,status:'complete',setNumber:1,feel:'normal',gym:g}]}];
  newest.unrelatedExtension={marker:'ne pas écraser'};
  forward.strideDailyActivity={version:1,habits:{ebike:{context:'ebike',assistance:'low',origin:'champ futur'}}};
  future.strideDailyActivity={version:7,habits:[],futureExtras:[1,2,3]};
  profiles={current:'legacy',items:{legacy:{name:'Ancien fictif',data:a},newest:{name:'Neuf fictif',data:newest},forward:{name:'Récent inconnu fictif',data:forward},future:{name:'Version future fictive',data:future}}};
  d=a;gyms={[g]:{present:['bike','leg','ham','hip','abduct','press','row','lat','shoulder','calf','eq_latbar','eq_handle','eq_highpulley'],absent:[]}};
  document.querySelector('nav').style.visibility='';show('home');save();programDialog();programSetup();
 }""")
 page.locator('#pfreq').select_option('3');page.get_by_role('button',name='Accepter mon programme').click()
 assert page.evaluate("!!d.program && d.history.length===1 && !d.active")
def one_set(page):
 page.get_by_role('button',name='C’est parti',exact=False).first.click()
 page.wait_for_function('!!d.active')
 for _ in range(25):
  state=page.evaluate("""()=>({now:Date.now(),rest:d.active.rest,timed:!!document.querySelector('#strideCardioAction'),i:d.active.i,k:d.active.plan[d.active.i]})""")
  if state['rest']:
   page.clock.set_fixed_time(datetime.fromtimestamp((state['rest']+1000)/1000,timezone.utc))
   if page.evaluate('!!d.active.rest'):page.locator('button[onclick="strideFinishExerciseRest(d.active)"]').click()
  elif state['timed']:
   b=page.locator('#strideCardioAction');b.click()
   end=page.evaluate('d.active.cardioTimer.end')
   page.clock.set_fixed_time(datetime.fromtimestamp((end+1000)/1000,timezone.utc))
   page.evaluate('strideUpdateCardioAction()');b.click()
  else:
   page.locator('#kg').fill('18');page.locator('#reps').fill('9')
   page.locator('#strideWorkSetAction').click()
   assert page.evaluate('d.active.logs.at(-1).kg===18&&d.active.logs.at(-1).reps===9&&d.active.logs.at(-1).status==="complete"')
   return
 raise AssertionError('never reached work set')
mode=sys.argv[3]
CASES=[
 ('seated','work-seated',False,'none',False,False),
 ('standing','work-standing',False,'none',False,False),
 ('physical','work-physical',False,'none',False,False),
 ('walk','walk',False,'none',False,False),
 ('electric','ebike',False,'none',False,False),
 ('electric-pair','ebike',True,'pair',True,True),
 ('physical-pair','work-physical',True,'pair',True,True),
 ('walk-pair','walk',True,'pair',True,True),
 ('standing-no-history','work-standing',True,'none',True,False),
 ('seated-other-context','work-seated',True,'pair',True,False),
 ('ebike-bonus','ebike',True,'bonus',True,False),
 ('walk-only-one','walk',True,'one',True,False),
 ('work-other-venue','work-physical',True,'venue',True,False)]
def plan(page):
 return page.evaluate("""()=>{
 const p=d.program,n=strideRouteTarget(),raw=strideRouteProgramAt(p,p.completed,n),o=strideQaOrdinaryChoice(raw,n,p);
 const s=o?strideRouteOrdered(o,strideRouteProgramKey(p,n),strideRouteFull(o)):raw;
 return {plan:s.plan,details:s.details,k:s.plan.find(k=>!isTimed(k)&&exercisePresent(k)&&['quads','hamstrings','glutes','calves'].includes(muscleFor(k))&&s.details[k].sets>=2)};
 }""")
version=candidate
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.environ['STRIDE_CHROMIUM'],args=['--no-sandbox','--disable-dev-shm-usage','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
  out=[]
  for name,habit,event,originKind,beforeWant,afterWant in CASES:
   ctx=b.new_context(viewport={'width':390,'height':844},timezone_id='Europe/Paris',service_workers='block')
   ctx.route('**/*',lambda route:route.continue_() if route.request.url.startswith(origin) else route.abort())
   page=ctx.new_page();page.set_default_timeout(12000);page.on('dialog',lambda dialog:dialog.accept())
   page.goto(origin,wait_until='domcontentloaded');page.clock.set_fixed_time(datetime(2026,1,16,14,tzinfo=timezone.utc));prime(page)
   page.evaluate("""name=>{
    d.program.started=Date.now()-12*86400000;
    if(name.includes('physical')||name.includes('walk'))d.strideResistanceExperience='returning';save();
   }""",name)
   s=plan(page);k=s['k'];assert k,(name,s['plan'])
   if originKind!='none':
    page.evaluate("""({k,dose,kind})=>{
     const now=Date.now();
     for(const n of kind==='one'?[3]:[7,3]){
      const gym=kind==='venue'?'Autre fictive':gymName();
      d.history.push({id:'arch-'+n,programId:d.program.id,gym,start:now-n*86400000,
       end:now-n*86400000+180000,closureKind:'finished',originalPlan:kind==='bonus'?[]:[k],
       originalPrescription:{[k]:dose},feedback:{difficulty:'normal'},
       logs:Array.from({length:dose.sets},(_,i)=>({k,gym,setNumber:i+1,status:'complete',kg:18,reps:9,feel:'hard'}))
      });
     }
    }""",{'k':k,'dose':s['details'][k],'kind':originKind})
    d0=plan(page)['details'][k]
    page.evaluate("""({k,dose})=>{for(const h of d.history.filter(h=>h.id.startsWith('arch-')))h.originalPrescription[k]=dose;save();}""",{'k':k,'dose':d0})
   before=page.evaluate("JSON.stringify([d.program,d.history,d.active])");s=plan(page)
   daily=form(page)
   if habit.startswith('work-'):daily.locator('[data-context="work"]').select_option(habit);key='work'
   else:daily.locator('[data-context="'+habit+'"]').check();key=habit
   daily.locator('[data-days="'+key+'"]').fill('4')
   daily.locator('[data-mins="'+key+'"]').fill('40')
   daily.locator('[data-effort="'+key+'"]').select_option('hard' if habit=='work-physical' else 'easy')
   if habit=='ebike':daily.locator('[data-assistance="ebike"]').select_option('high' if not event else 'off')
   if event:
    daily.locator('summary').click();daily.locator('[data-activity-new]').check()
    daily.locator('[data-activity-event-type]').select_option('work-standing' if name=='seated-other-context' else habit)
    daily.locator('[data-activity-event-region]').select_option('legs')
   daily.get_by_role('button',name='Enregistrer mon activité').click();daily.wait_for(state='hidden');done_profile(page)
   assert s==plan(page),name
   page.evaluate("show('journey')")
   page.locator('button[onclick="strideUpcomingSession()"]').click()
   dlg=page.locator('#strideUpcomingSession[open]');dlg.wait_for()
   notes=dlg.locator('[data-stride-daily-advice]').all_text_contents()
   assert bool(notes)==(beforeWant if mode=='before' else afterWant),(name,notes,k,s['plan'])
   if notes and mode=='after':assert page.evaluate("key=>E[key][0]",k) in notes[0]
   dlg.evaluate('(x)=>x.close()')
   assert before==page.evaluate("JSON.stringify([d.program,d.history,d.active])"),name
   page.evaluate("show('home')")
   one_set(page)
   out.append([name,bool(notes),page.evaluate("d.active.plan"),page.evaluate("d.active.prescription")])
   print('CASE',name,bool(notes),flush=True);ctx.close()
  print('ACTIVITY_LOCAL '+json.dumps(out,ensure_ascii=False),flush=True);b.close()
finally:srv.shutdown()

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
assert re.fullmatch(r'coach-demo2-v1\.0\.212-r265-ch19-rec-pwa-qa-[a-f0-9]{16}',NEW),NEW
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
 page.goto(origin,wait_until='commit',timeout=35000)
 page.wait_for_function("typeof strideUpcomingSession==='function' && !!document.querySelector('nav')",timeout=35000)
 assert page.evaluate("typeof window.strideRecTrainingFatigue==='function'")==expected

def worker(page,expected,previous=None):
 page.evaluate("()=>{window.qaPriorController=navigator.serviceWorker.controller}")
 page.evaluate("""async()=>{const r=await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'});await r.update()}""")
 page.wait_for_function("""async({expected,previous})=>{const k=await caches.keys();return !!navigator.serviceWorker.controller&&k.includes(expected)&&(!previous||!k.includes(previous)&&navigator.serviceWorker.controller!==window.qaPriorController);}""",arg={'expected':expected,'previous':previous})
 assert page.evaluate("document.querySelector('meta[name=application-version]').content")== '1.0.212'
def check_cache(page,name,root,asset=False):
 async_hash="""async ({name,file})=>{const cache=await caches.open(name),r=await cache.match(file);if(!r)return null;const a=await crypto.subtle.digest('SHA-256',await r.arrayBuffer());return Array.from(new Uint8Array(a),x=>x.toString(16).padStart(2,'0')).join('');}"""
 assert page.evaluate(async_hash,{'name':name,'file':'./index.html'})==SHA(root/'index.html')
 if asset:assert page.evaluate(async_hash,{'name':name,'file':'./'+ASSET})==SHA(root/ASSET.split('?')[0])
def switch_app(page,root,expected,previous):
 global version
 version=root
 worker(page,expected,previous);visit(page,expected==NEW);check_cache(page,expected,root)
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

from datetime import timedelta
def seed(page,story,age):
 page.clock.set_fixed_time(t0+timedelta(days=20))
 page.evaluate(r"""([story,hours])=>{
     const gym='Salle fictive',now=Date.now(),day=86400000;
     const p={id:'rec19',name:'Fictif',focus:'glutes',secondary:['upper'],frequency:3,weeks:8,completed:3,total:24,started:now-16*day,sessions:[],changes:[],gym};
     d={name:'Profil fictif',history:[],programHistory:[],health:[],photos:[],settings:{},active:null,focus:p.focus,secondary:p.secondary,level:'regular',
      lastDuration:60,preferredFrequency:3,stridePreferredWeekdays:[1,3,5],birthDate:'1990-01-01',gym,theme:'green',coachScreen:'none',
      readiness:[],externalSports:[],sportFrequency:2,sports:'Padel et vélo',strideGymConfirmed:true,strideGoalsConfirmed:true,
      strideResistanceExperience:'new',program:p};
     gyms={[gym]:{present:['bike','press','row','lat','shoulder','ham','leg','hip','calf','curl','tri','pec','abduct','kick','eq_handle','eq_latbar','eq_dumbbells','eq_bench','eq_mat'],absent:[]}};
     profiles={items:{fixture:{name:d.name,data:d},neighbor:{name:'Voisin',data:{marker:'unchanged',history:[]}}},current:'fixture'};
     const at=now-hours*3600000, hip={sets:2,reps:'8–12',rest:90}, a={id:'history1',start:at-20*60000,end:at,gym,
      programId:p.id,sessionNumber:1,sessionKind:'lowerA',closureKind:'finished',
      originalPlan:['hip'],originalPrescription:{hip},feedback:{difficulty:'extreme',fatigue:'high'}};
     a.logs=[1,2].map(n=>({k:'hip',gym,setNumber:n,kg:18,reps:9,status:'complete',feel:'normal'}));
     if(story.startsWith('trial')){a.programId='trial';d.programHistory=[{id:'trial',trial:true}];if(story!=='trial-full')a.logs.splice(1);}
     if(story.startsWith('supplement')){a.supplemental=true;if(story!=='supplement-full')a.logs.splice(1);}
     if(story==='bonus'){a.originalPlan=['leg'];a.logs.splice(1);}
     if(story==='interrupted'){a.partial=true;a.closureKind='interrupted';a.logs.splice(1);}
     if(story.startsWith('one-off')){a.once={focus:'legs'};a.programId=null;}
     if(story==='one-off-interrupted'){a.partial=true;a.closureKind='interrupted';a.logs.splice(1);}
     if(story==='legacy')delete a.originalPlan;
     // Recent but well tolerated work naturally uses the rolling set budget.
     d.history=[6,4].map(n=>({id:'routine'+n,start:now-n*day-28e5,end:now-n*day,gym,
      programId:'preceding',closureKind:'finished',originalPlan:['hip','leg','ham'],
      originalPrescription:{hip,leg:hip,ham:hip},feedback:{difficulty:'normal',fatigue:'medium'},
      logs:['hip','leg','ham'].flatMap(k=>[1,2,3].map(setNumber=>({k,gym,setNumber,kg:18,reps:9,status:'complete',feel:'normal'})))}));
     if(story!=='neutral')d.history.push(a);
     if(story.endsWith('-external')||story.endsWith('-moderate'))d.externalSports=[{id:now-hours*3600000,date:now-hours*3600000,type:'cycling',minutes:55,effort:story.endsWith('-moderate')?'moderate':'hard'}];
     document.querySelector('nav').style.visibility='';show('home');save();
    }""",[story,age])
def disk(page):
 return page.evaluate('localStorage.getItem(profileKey)')
def journal(page,expected):
 page.locator('nav [data-route="history"]').click()
 rows=page.locator('[onclick^="sessionDetail("]')
 assert rows.count()==expected,rows.all_text_contents()
 raw=rows.all_inner_texts()
 rows.first.click()
 assert page.locator('#sessionpage .sessiondetail').is_visible()
 page.get_by_role('button',name='Toutes les séances',exact=False).click()
 page.locator('nav [data-route="home"]').click()
 return raw
def inspect(page,story,found_expected):
 snapshot=disk(page); c=page.evaluate('d.program.completed'); hist=page.evaluate('JSON.stringify(d.history)')
 rows=journal(page,page.evaluate('d.history.length'))
 page.locator('nav [data-route="journey"]').click()
 page.locator('button[onclick="strideUpcomingSession()"]').click()
 dlg=page.locator('#strideUpcomingSession[open]')
 preview=dlg.locator('.stride-route-preview-row').all_inner_texts()
 dlg.get_by_role('button',name='Fermer',exact=True).click()
 assert disk(page)==snapshot
 page.locator('nav [data-route="home"]').click()
 page.get_by_role('button',name='C’est parti',exact=False).first.click()
 maintain=page.locator('#launchadvice[open] [data-stride-ordinary-launch]')
 found=bool(maintain.count()); note=''
 assert found==found_expected,(story,found,found_expected)
 if found:
  note=page.locator('#launchadvice[open]').inner_text()
  maintain.click()
 page.wait_for_function('!!d.active')
 assert page.evaluate('d.program.completed')==c
 assert page.evaluate('JSON.stringify(d.history)')==hist
 assert page.evaluate("d.active.programId===d.program.id&&!d.active.supplemental&&profiles.items.neighbor.data.marker==='unchanged'")
 return {'rows':rows,'preview':preview,'plan':page.evaluate("JSON.stringify([d.active.plan,d.active.prescription,d.program,d.history,profiles.items.neighbor])"),'note':note}
def run(ctx,page,story,age):
 # Test-only snapshot restore separates independent launch branches on the same origin.
 seed(page,story,age); snapshot=disk(page)
 results=[]
 for root,name,previous in ((stock,OLD,None),(candidate,NEW,OLD),(stock,OLD,NEW)):
  if previous:switch_app(page,root,name,previous)
  else:worker(page,name);check_cache(page,name,root)
  assert disk(page)==snapshot
  # Open a passive client; the primary remains the only app storage writer.
  passive=ctx.new_page();visit(passive,name==NEW);assert disk(passive)==snapshot
  page=go_offline(ctx,page,name)
  page.clock.set_fixed_time(t0+timedelta(days=20))
  assert disk(page)==snapshot and disk(passive)==snapshot
  result=inspect(page,story,(name==OLD or story in ('programmed','one-off')))
  # Shared browser storage sees legitimate active write; no stale-client write was attempted.
  assert disk(passive)==disk(page)
  results.append(result)
  reconnect(ctx,page)
  passive.close()
  # Reset the synthetic branch snapshot via the sole writer to compare identical starting bytes.
  page.evaluate('raw=>localStorage.setItem(profileKey,raw)',snapshot)
  visit(page,name==NEW);assert disk(page)==snapshot
 for key in ('rows','preview','plan'):
  assert results[0][key]==results[1][key]==results[2][key],(story,key)
 print('PWA19',story,age,[bool(r['note']) for r in results],len(results[0]['rows']),flush=True)
 return page
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.environ['STRIDE_CHROMIUM'],args=['--no-sandbox','--no-proxy-server','--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
  for story,age in [('bonus',18),('one-off-interrupted',44),('programmed',18),('one-off',44)]:
   version=stock
   ctx=b.new_context(viewport={'width':390,'height':844},timezone_id='Europe/Paris')
   page=ctx.new_page();visit(page,False)
   run(ctx,page,story,age);ctx.close()
  b.close()
finally:srv.shutdown()

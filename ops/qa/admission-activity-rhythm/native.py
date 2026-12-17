"""Native Chromium PWA. Both releases isolated on one loopback origin, with no real accounts."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from datetime import datetime,timezone
import hashlib,threading,os,sys,socket,json,re,time
stock,candidate=map(lambda x:Path(x).resolve(),sys.argv[1:3])
version=stock; network_off=False; hits=[]; rejected=0
def actual_cache(root):return re.search(r"const C='([^']+)'",(root/'sw.js').read_text())[1]
OLD=actual_cache(stock);NEW=actual_cache(candidate)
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
 assert page.evaluate("typeof window.strideActivityLedger==='function'")==expected

def worker(page,expected,previous=None):
 page.evaluate("()=>{window.qaPriorController=navigator.serviceWorker.controller}")
 page.evaluate("""async()=>{const r=await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'});await r.update()}""")
 page.wait_for_function("""async({expected,previous})=>{const k=await caches.keys();return !!navigator.serviceWorker.controller&&k.includes(expected)&&(!previous||!k.includes(previous)&&navigator.serviceWorker.controller!==window.qaPriorController);}""",arg={'expected':expected,'previous':previous})
 assert page.evaluate("document.querySelector('meta[name=application-version]').content")== '1.0.213'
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
 network_off=True;c0=len(hits);ctx.set_offline(True);previous=page
 if os.environ.get('STRIDE_RELOAD')=='1':
  page.evaluate("window.qaPreviousDocument=true")
  page.reload(wait_until='domcontentloaded',timeout=35000)
  page.wait_for_function("!window.qaPreviousDocument && !navigator.onLine && !!navigator.serviceWorker.controller")
  assert page.evaluate("typeof window.strideActivityLedger==='function'")== (expected==NEW)
  assert page.evaluate("""async()=>{try{await fetch('./qa-unavailable',{method:'POST'});return false}catch{return true}}""")
  assert len(hits)==c0,(hits[c0:],expected)
  return page
 # Leave the previous page passive until the new, blank tab receives its document.
 # This avoids tearing down the last controlled client during Chromium's next navigation.
 page=ctx.new_page();page.set_default_timeout(15000);page.bring_to_front()
 visit(page,expected==NEW)
 assert page.evaluate("!navigator.onLine && !!navigator.serviceWorker.controller")
 assert page.evaluate("""async()=>{try{await fetch('./qa-unavailable',{method:'POST'});return false}catch{return true}}""")
 assert len(hits)==c0,(hits[c0:],expected)
 assert raw(previous)==raw(page)
 previous.close()
 return page
def reconnect(ctx,page):
 global network_off
 network_off=False;ctx.set_offline(False)
 page.wait_for_function('navigator.onLine')

def fixture(pg,mode):
 pg.clock.set_fixed_time(datetime(2026,1,28,18,tzinfo=timezone.utc))
 pg.evaluate(r"""mode=>{
 const gym='Salle fictive A',now=Date.now(),p={id:'manual-proof-fictif',name:'Cycle fictif 8×3',focus:'glutes',secondary:['upper'],
  weeks:8,frequency:3,total:24,completed:7,started:now-21*86400000,changes:[],sessions:[],gym};
 d={name:'Fictif A',birthDate:'1984-07-01',gym,program:p,programHistory:[],health:[],photos:[],settings:{},focus:'glutes',secondary:['upper'],
  history:[],readiness:[],active:null,lastDuration:60,preferredFrequency:3,strideGymConfirmed:true,strideGoalsConfirmed:true,level:'regular',
  strideResistanceExperience:'familiar',coachScreen:'none'};
 const work=(k,n,end,full)=>({id:'record-'+n,programId:p.id,sessionNumber:n,start:end-240000,end,gym,originalGym:gym,
   originalPlan:[k],plan:[k],originalPrescription:{[k]:{sets:2,reps:'8–12',rest:90,minutes:6}},
   prescription:{[k]:{sets:2,reps:'8–12',rest:90,minutes:6}},i:1,mins:60,targetMinutes:60,s:0,
   closureKind:full?'finished':'interrupted',partial:!full,progressionAdvanced:true,
   logs:Array.from({length:full?2:1},(_,i)=>({k,kg:12+i,reps:10,setNumber:i+1,date:end-500,gym,status:'complete',feel:'normal'})),
   feedback:{difficulty:'normal',fatigue:'medium'},skips:[],skipEvents:[]});
 const old=Array.from({length:9},(_,i)=>({...work('press',i+1,now-(20-i)*86400000,true),programId:'archive-older',programName:'Programme ancien fictif'}));
 d.history=[...old,work('hip',6,now-3*86400000,false),work('hip',7,now-2*86400000,true)];
 gyms={[gym]:{present:['bike','hip','row','press','lat','leg','ham','shoulder','eq_mat','eq_latbar'],absent:[]}};
 profiles={current:'fixture',items:{fixture:{name:d.name,data:d},neighbor:{name:'Voisin fictif',data:{marker:'intact',history:[]}}}};
 document.querySelector('nav').style.visibility='';show('home');save();
 }""",mode)
def active_fixture(pg):
 pg.evaluate(r"""()=>{
  const k='hip', now=Date.now(), gym=d.gym;
  d.active={start:now-180000,programId:d.program.id,sessionNumber:8,sessionName:'Actif fictif',
    gym,originalGym:gym,mins:60,targetMinutes:60,i:0,s:1,plan:[k],
    originalPlan:[k],prescription:{[k]:{sets:3,reps:'8–12',rest:90,minutes:6}},
    originalPrescription:{[k]:{sets:3,reps:'8–12',rest:90,minutes:6}},
    logs:[{k,kg:12,reps:10,setNumber:1,date:now-2000,gym,status:'complete',feel:'normal'}],
    skips:[],skipEvents:[],rest:0};
  save();
 }""")
def active_read(pg):
 snapshot=raw(pg);before=state(pg)
 pg.locator('nav [data-route="journey"]').click()
 ex=pg.locator('.stride-exercise-row.current').first
 ex.click()
 info=pg.locator('#strideExerciseInfo[open]');info.wait_for()
 pg.go_back(wait_until='commit');info.wait_for(state='detached')
 assert 'Actif fictif' in pg.locator('.journey-summary').first.inner_text()
 assert raw(pg)==snapshot and state(pg)==before
 pg.get_by_role('button',name='Reprendre l’exercice →',exact=True).click()
 pg.locator('.routeworkhead').wait_for()
 assert pg.evaluate('d.active.sessionNumber===8 && d.active.logs.length===1')
 assert raw(pg)==snapshot and state(pg)==before
 print('Candidate native active session: read exercise, back, resume directly; original series intact')



def raw(pg):return pg.evaluate('localStorage.getItem(profileKey)')
def disk(pg):return json.loads(raw(pg))['items']['fixture']['data']
def shape(doc):return [doc['program'][k] for k in ('weeks','frequency','completed','total')]
def readaw(pg):return pg.evaluate("externalSportEvents().map(x=>[x.type,x.minutes])")
def act_ui(pg,native=True):
 pg.locator('nav [data-route="home"]').click()
 if native:
  pg.locator('nav [data-route="history"]').click()
  pg.get_by_role('button',name='Ajouter une activité',exact=True).click()
 else:
  program(pg).get_by_role('button',name='Sport hors OneStride',exact=True).click()
 return pg.locator('#activitydialog[open]')
def program(pg):
 current=pg.locator('#programdialog[open]')
 if current.count():return current
 pg.locator('nav [data-route="home"]').click()
 pg.locator('button.routeprogram[data-stride-program-roadmap]').click()
 pg.locator('#strideProgramRoadmap[open]').get_by_role('button',name='Détails du programme et calendrier',exact=True).click()
 return current
def manual(pg):
 d=program(pg);d.get_by_role('button',name='Ajuster ou réévaluer mon programme').click()
 d.get_by_role('button',name='Réglages manuels').click()
 return d
def open_rhythm(pg):
 d=manual(pg)
 assert [d.locator('#pweeks').input_value(),d.locator('#pfreq').input_value()]==['8','3']
 d.locator('#pweeks').select_option('6');d.locator('#pfreq').select_option('2')
 d.get_by_role('button',name='Valider',exact=True).click()
 dlg=pg.locator('#strideReviewProgramRhythm[open]');dlg.wait_for()
 return dlg
def draft_activity(d,sport='cycling',mins=37):
 d.locator('#exttype').select_option(sport)
 d.locator('#extminutes').fill(str(mins));d.locator('#exteffort').select_option('easy')
def hit_activity(d):d.get_by_role('button',name='Enregistrer',exact=True).click()
def create_peer(ctx,old):
 p=ctx.new_page();p.set_default_timeout(10000);visit(p,False);p.bring_to_front()
 switch_app(p,candidate,NEW,OLD)
 assert old.evaluate("typeof strideActivityLedger==='undefined' && typeof strideReviewProgramRhythm==='undefined'")
 return p
def seed_trace(pg):
 pg.evaluate(r"""()=>{
  const k='hip',now=Date.now(),gym=d.gym,dose={sets:2,reps:'8–12',rest:90,minutes:6};
  d.active={start:now-180000,programId:d.program.id,sessionNumber:8,sessionName:'Actif de recette',
   gym,originalGym:gym,mins:60,targetMinutes:60,i:0,s:1,plan:[k],originalPlan:[k],
   prescription:{[k]:dose},originalPrescription:{[k]:dose},
   logs:[{k,kg:12,reps:10,setNumber:1,date:now-2000,gym,status:'complete',feel:'normal'}],
   skips:[],skipEvents:[],deferred:[],rest:0};
  save();
 }""")
def case_rhythm(ctx,old):
 d=manual(old)
 assert [d.locator('#pweeks').input_value(),d.locator('#pfreq').input_value()]==['5','3']
 n=create_peer(ctx,old)
 act=act_ui(n);draft_activity(act);hit_activity(act)
 assert readaw(n)==[['cycling',37]]
 changed=open_rhythm(n);changed.get_by_role('button',name='Appliquer ces réglages').click()
 assert shape(disk(n))==[6,2,7,12]
 latest=disk(n);old.bring_to_front();d.get_by_role('button',name='Valider',exact=True).click()
 after=disk(n)
 assert readaw(n)==[['cycling',37]] and after['history']==latest['history'] and after.get('active')==latest.get('active')
 if os.environ.get('QA_ADMISSION')=='protected':assert shape(after)==[6,2,7,12],shape(after)
 else:assert shape(after)==[5,3,7,15],shape(after)
 print('WITNESS actual stale manual confirmation',shape(latest),'->',shape(after),'new narrow activity still visible, original Journal stable',flush=True)
def case_closure(ctx,old):
 seed_trace(old)
 pending=act_ui(old,False);draft_activity(pending,'hiking',21)
 n=create_peer(ctx,old);new=act_ui(n);draft_activity(new);hit_activity(new)
 assert readaw(n)==[['cycling',37]]
 n.locator('nav [data-route="home"]').click()
 n.get_by_role('button',name=re.compile(r'^Reprendre\s*→$')).click()
 n.locator('#kg').fill('13');n.locator('#reps').fill('10');n.locator('#strideWorkSetAction').click()
 n.locator('button[onclick="finish()"]').click()
 n.get_by_role('button',name='Enregistrer mon bilan').click()
 n.wait_for_function('!d.active')
 latest=disk(n)
 assert not latest.get('active') and latest['program']['completed']==8 and latest['history'][-1]['logs'][-1]['kg']==13
 old.bring_to_front();hit_activity(pending)
 after=disk(n)
 assert sorted(readaw(n))==[['cycling',37],['hiking',21]]
 if os.environ.get('QA_ADMISSION')=='protected':assert not after.get('active') and shape(after)==shape(latest) and after['history']==latest['history']
 else:
  assert after['active']['logs'][-1]['kg']==12 and after['program']['completed']==7
  assert len(after['history'])==len(latest['history'])-1 and not any(x.get('sessionNumber')==8 and x.get('programId')==latest['program']['id'] for x in after['history'])
 print('WITNESS actual stale activity write: old 12 kg state reappeared, newer 13 kg closure lost from Journal / credit 8 -> 7 even with sidecar preserved',flush=True)
def case_fault(ctx,old):
 n=create_peer(ctx,old);base=raw(n);initial=readaw(n)
 alerts=[];n.on('dialog',lambda x:(alerts.append(x.message),x.accept()))
 n.evaluate("""()=>{const original=Storage.prototype.setItem;window.qaFail='ext';
   Storage.prototype.setItem=function(k,v){
    if(this===localStorage&&(qaFail==='ext'&&String(k).includes(':activity-v1:')||qaFail==='profile'&&k===profileKey))
     throw new DOMException('QA Storage','QuotaExceededError');
    return original.call(this,k,v);
   }
 }""")
 a=act_ui(n);draft_activity(a);hit_activity(a)
 a.locator('[data-stride-external-status]').wait_for()
 assert 'activité n’a pas été enregistrée' in a.inner_text()
 assert raw(n)==base and readaw(n)==initial
 a.get_by_role('button',name='Annuler',exact=True).click()
 n.evaluate("window.qaFail='profile'")
 rhythm=open_rhythm(n)
 rhythm.get_by_role('button',name='Appliquer ces réglages').click()
 assert raw(n)==base and shape(disk(n))==[8,3,7,24]
 assert alerts and 'non appliqués' in alerts[-1],alerts
 reconnect(ctx,n);switch_app(n,stock,OLD,NEW);n.reload(wait_until='domcontentloaded');n.wait_for_function("typeof profileKey==='string'");assert raw(n)==base
 print('Quota injection only in harness: both show refusal, no fictitious success or stored change; r266 rollback exact bytes',flush=True)
try:
 with sync_playwright() as w:
  browser=w.chromium.launch(executable_path=os.environ['STRIDE_CHROMIUM'],args=['--no-sandbox','--no-proxy-server','--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
  ctx=browser.new_context(viewport={'width':390,'height':844},has_touch=True,timezone_id='Europe/Paris')
  old=ctx.new_page();old.set_default_timeout(10000);visit(old,False);worker(old,OLD);check_cache(old,OLD,stock);fixture(old,'qa')
  old.on('dialog',lambda x:x.accept())
  adapters={'rhythm':case_rhythm,'closure':case_closure,'quota':case_fault}
  adapters[os.environ['QA_CASE']](ctx,old)
  browser.close()
finally:srv.shutdown()

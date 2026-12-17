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
assert re.fullmatch(r'coach-demo2-v1\.0\.212-r265-manual-program-pwa-qa-[a-f0-9]{16}',NEW),NEW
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
 assert page.evaluate("typeof window.strideReviewProgramRhythm==='function'")==expected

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
 page=ctx.new_page();page.set_default_timeout(15000);page.bring_to_front()
 visit(page,expected==NEW)
 assert page.evaluate("!navigator.onLine && !!navigator.serviceWorker.controller")
 assert page.evaluate("""async()=>{try{await fetch('./qa-unavailable',{method:'POST'});return false}catch{return true}}""")
 assert len(hits)==c0,(hits[c0:],expected)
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
 d.history=[work('hip',6,now-3*86400000,false),work('hip',7,now-2*86400000,true)];
 gyms={[gym]:{present:['bike','hip','row','press','lat','leg','ham','shoulder','eq_mat','eq_latbar'],absent:[]}};
 profiles={current:'fixture',items:{fixture:{name:d.name,data:d},neighbor:{name:'Voisin fictif',data:{marker:'intact',history:[]}}}};
 document.querySelector('nav').style.visibility='';show('home');save();
 }""",mode)
def open_program(pg):
 existing=pg.locator('#programdialog[open]')
 if existing.count():return existing
 pg.locator('nav [data-route="home"]').click()
 pg.locator('button[onclick="programDialog()"]').first.click()
 return pg.locator('#programdialog[open]')
def open_manual(pg):
 dlg=open_program(pg)
 dlg.get_by_role('button',name='Ajuster ou réévaluer mon programme').click()
 dlg.get_by_role('button',name='Réglages manuels').click()
 return dlg
def state(pg):
 return pg.evaluate("JSON.stringify([d.program,d.programHistory,d.history,d.active,profiles.items.neighbor,d.pendingGoalReview])")
def shape(pg):
 return pg.evaluate("()=>[d.program.weeks,d.program.frequency,d.program.completed,d.program.total]")

def raw(pg):return pg.evaluate('localStorage.getItem(profileKey)')
def set_draft(dlg,w,f):
 dlg.locator('#pweeks').select_option(str(w));dlg.locator('#pfreq').select_option(str(f))
def propose(pg,dlg,w,f):
 set_draft(dlg,w,f);dlg.get_by_role('button',name='Valider',exact=True).click()
 review=pg.locator('#strideReviewProgramRhythm[open]');review.wait_for()
 return review
def open_active_program(pg):
 pg.locator('.routeworkhead .routejourneybutton').click()
 pg.get_by_role('button',name='Consulter le programme complet',exact=True).click()
 return pg.locator('#programdialog[open]')

def note_journal(pg, count):
 pg.locator('nav [data-route="history"]').click()
 rows=pg.locator('button[onclick^="sessionDetail("]')
 assert rows.count()==count
 return rows
def try_manual(pg,choices):
 dlg=open_manual(pg)
 assert [dlg.locator('#pweeks').input_value(),dlg.locator('#pfreq').input_value()]==choices
 return dlg
try:
 with sync_playwright() as pw:
  browser=pw.chromium.launch(executable_path=os.environ['STRIDE_CHROMIUM'],args=['--no-sandbox','--no-proxy-server','--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
  dims=(390,844) if os.environ['STRIDE_MODE']=='portrait' else (844,390)
  ctx=browser.new_context(timezone_id='Europe/Paris',viewport={'width':dims[0],'height':dims[1]})
  def connect(page):
   page.set_default_timeout(15000);page.on('dialog',lambda x:x.accept())
   page.clock.set_fixed_time(datetime(2026,1,28,18,tzinfo=timezone.utc))
  pg=ctx.new_page();connect(pg);visit(pg,False);worker(pg,OLD);check_cache(pg,OLD,stock);fixture(pg,'pwa')
  pending=raw(pg);core=state(pg)
  passif=ctx.new_page();visit(passif,False);pg.bring_to_front()
  assert raw(passif)==pending==raw(pg)
  switch_app(pg,candidate,NEW,OLD);pg=go_offline(ctx,pg,NEW);connect(pg)
  assert raw(pg)==raw(passif)==pending and state(pg)==core and shape(pg)==[8,3,7,24]
  pg.evaluate(r"""()=>{const old=Storage.prototype.setItem;window.qaWrites=0;
    Storage.prototype.setItem=function(k,v){const x=old.call(this,k,v);if(this===localStorage&&k===profileKey)window.qaWrites++;return x;};
  }""")
  def writes():return pg.evaluate('window.qaWrites')
  dlg=try_manual(pg,['8','3'])
  dlg.get_by_role('button',name='Retour au programme',exact=True).click()
  assert raw(pg)==pending==raw(passif) and writes()==0
  dlg=try_manual(pg,['8','3'])
  dlg.get_by_role('button',name='Valider',exact=True).click()
  assert raw(pg)==pending==raw(passif) and writes()==0
  dlg=try_manual(pg,['8','3'])
  proposal=propose(pg,dlg,6,2)
  assert raw(pg)==pending==raw(passif) and writes()==0
  assert '7 / 24' in proposal.inner_text() and '7 / 12' in proposal.inner_text()
  proposal.get_by_role('button',name='Appliquer ces réglages',exact=True).click()
  assert shape(pg)==[6,2,7,12] and writes()==1
  durable=raw(pg);assert raw(passif)==durable and durable!=pending
  dlg=try_manual(pg,['6','2'])
  dlg.get_by_role('button',name='Valider',exact=True).click()
  assert raw(pg)==raw(passif)==durable and writes()==1
  pg=go_offline(ctx,pg,NEW);connect(pg)
  assert raw(pg)==raw(passif)==durable
  history=pg.evaluate('d.history')
  pg.locator('nav [data-route="journey"]').click()
  row=pg.locator('.journey-step').filter(has_text=re.compile(r'Séance 6 ·')).first
  assert 'Partielle · étape validée' in row.inner_text()
  pg.get_by_role('button',name='Reprendre cette séance →',exact=True).click()
  assert pg.evaluate('d.active.progressionAdvanced===true&&d.active.sessionNumber===6&&d.active.s===1')
  partial=raw(pg);assert raw(passif)==partial
  reconnect(ctx,pg);switch_app(pg,stock,OLD,NEW)
  pg=go_offline(ctx,pg,OLD);connect(pg)
  assert raw(pg)==raw(passif)==partial and shape(pg)==[6,2,7,12]
  pg.get_by_role('button',name=re.compile(r'^Reprendre\s*→$')).click()
  assert raw(pg)==partial
  assert pg.evaluate('d.active.progressionAdvanced===true&&d.active.logs.length===1&&d.active.s===1')
  pg.locator('#kg').fill('13');pg.locator('#reps').fill('10');pg.locator('#strideWorkSetAction').click()
  pg.locator('button[onclick="finish()"]').click()
  pg.get_by_role('button',name='Enregistrer mon bilan').click()
  pg.wait_for_function('!d.active')
  assert shape(pg)==[6,2,7,12]
  assert pg.evaluate("d.history.length===2&&d.history.some(h=>h.sessionNumber===6&&h.logs.length===2&&h.progressionAdvanced)")
  assert pg.evaluate("d.history.find(h=>h.sessionNumber===7)")==history[1]
  assert pg.evaluate("profiles.items.neighbor.data.marker==='intact'")
  closed=raw(pg);assert raw(passif)==closed
  note_journal(pg,2).first.click()
  assert pg.locator('#sessionpage .sessiondetail').is_visible()
  reconnect(ctx,pg);pg.reload(wait_until='domcontentloaded');connect(pg)
  assert raw(pg)==raw(passif)==closed
  note_journal(pg,2).first.click()
  assert pg.locator('#sessionpage .sessiondetail').is_visible()
  # Stock regression remains visible on rollback. Do not click the dangerous stock validation.
  note_journal(pg,2)
  old_manual=try_manual(pg,['5','3'])
  pg.keyboard.press('Escape')
  assert raw(pg)==raw(passif)==closed
  assert passif.evaluate("typeof window.strideReviewProgramRhythm==='undefined'")
  print('MANUAL_PWA',dims,'real cache transition, zero writes for no-edit, one confirmation, two-session history preserved, real offline stock close, stock defaults not applied',flush=True)
  ctx.close();browser.close()
finally:srv.shutdown()

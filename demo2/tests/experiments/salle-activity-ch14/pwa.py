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
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.environ['STRIDE_CHROMIUM'],args=['--no-sandbox','--no-proxy-server','--disable-dev-shm-usage','--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1, EXCLUDE localhost'])
  ctx=b.new_context(timezone_id='Europe/Paris',viewport={'width':390,'height':844},service_workers='allow')
  ctx.route('**/*',lambda route:route.continue_() if route.request.url.startswith(origin) else route.abort())
  page=ctx.new_page();page.set_default_timeout(15000)
  visit(page,False);worker(page,OLD);check_cache(page,OLD,stock);prime(page)
  original=marker(page)
  switch_app(page,candidate,NEW,OLD)
  assert page.evaluate("!Object.hasOwn(d,'strideDailyActivity')")
  # Unknown fields in a current-version record and unknown schema both remain intact.
  for who in ['Récent inconnu fictif','Version future fictive']:
   pick(page,who);alerts=[]
   handler=lambda d:(alerts.append(d.message),d.accept())
   page.on('dialog',handler)
   dlg=profile(page);dlg.get_by_role('button',name='Mon activité quotidienne',exact=True).click()
   assert alerts and 'données sont conservées' in alerts[-1] and marker(page)==original
   assert not page.locator('#strideDailyActivityDialog[open]').count()
   page.remove_listener('dialog',handler);done_profile(page)
  pick(page,'Ancien fictif')
  page=go_offline(ctx,page,NEW)
  check_cache(page,NEW,candidate,True)
  daily=form(page)
  daily.locator('[data-context="work"]').select_option('work-seated')
  daily.locator('[data-context="ebike"]').check();daily.locator('[data-assistance="ebike"]').select_option('high')
  daily.locator('[data-days="ebike"]').fill('3')
  daily.get_by_role('button',name='Enregistrer mon activité').click();daily.wait_for(state='hidden')
  assert 'work-seated' in persisted(page) and 'high' in persisted(page)
  done_profile(page)
  page=go_offline(ctx,page,NEW)
  assert page.evaluate("d.strideDailyActivity.habits.ebike.daysPerWeek===3")
  daily=form(page)
  daily.locator('[data-context="work"]').select_option('work-standing')
  old=persisted(page)
  page.evaluate("""()=>{window.qaSet=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k===profileKey)throw new DOMException('fixture plein','QuotaExceededError');return window.qaSet.call(this,k,v)}}""")
  daily.get_by_role('button',name='Enregistrer mon activité').click()
  assert 'Stockage indisponible' in daily.locator('[data-activity-status]').inner_text() and persisted(page)==old
  page.evaluate('()=>{Storage.prototype.setItem=window.qaSet;delete window.qaSet}')
  daily.get_by_role('button',name='Enregistrer mon activité').click();daily.wait_for(state='hidden')
  assert 'work-standing' in persisted(page)
  done_profile(page)
  pick(page,'Neuf fictif')
  daily=form(page);daily.locator('[data-context="walk"]').check();daily.locator('[data-mins="walk"]').fill('22')
  daily.get_by_role('button',name='Enregistrer mon activité').click();daily.wait_for(state='hidden')
  assert page.evaluate("d.strideDailyActivity.habits.walk.minutes===22 && d.unrelatedExtension.marker==='ne pas écraser'")
  done_profile(page);pick(page,'Ancien fictif')
  current=persisted(page);reconnect(ctx,page);visit(page,True)
  assert persisted(page)==current and marker(page)==original
  assert page.evaluate("d.history[0].logs[0].kg===17 && d.program.completed===0")
  stale_page=page
  stale=form(stale_page);stale.locator('[data-context="work"]').select_option('work-physical')
  page=ctx.new_page();page.set_default_timeout(15000);visit(page,True)
  one_set(page)
  # An actual second document now owns a newly validated set. Interleave a
  # fixture archive import and a separate profile extension in the same
  # canonical local container before the first document attempts its save.
  page.evaluate("""()=>{d.history.push({...d.history[0],id:'other-tab-finished'});
   profiles.items.newest.data.otherTab='intact';persistProfiles();}""")
  critical=page.evaluate('localStorage.getItem(profileKey)')
  stale.get_by_role('button',name='Enregistrer mon activité').click()
  assert 'Aucun réglage' in stale.locator('[data-activity-status]').inner_text()
  assert 'autre fenêtre' in stale.locator('[data-activity-status]').inner_text()
  assert page.evaluate('localStorage.getItem(profileKey)')==critical
  assert page.evaluate("d.active.logs.at(-1).kg===18 && d.history.at(-1).id==='other-tab-finished' && profiles.items.newest.data.otherTab==='intact'")
  stale_page.close();locked=snapshot(page)
  switch_app(page,stock,OLD,NEW)
  assert snapshot(page)==locked and persisted(page)==current
  page.evaluate("show('home')")
  dlg=profile(page);assert not dlg.get_by_role('button',name='Mon activité quotidienne',exact=True).count()
  # Save existing profile settings in stock: unknown/new activity fields and active workout survive.
  dlg.get_by_role('button',name='Enregistrer',exact=True).click()
  assert snapshot(page)==locked
  page=go_offline(ctx,page,OLD)
  assert snapshot(page)==locked and not page.evaluate("!!window.StrideSalleDailyContext")
  reconnect(ctx,page);switch_app(page,candidate,NEW,OLD)
  page=go_offline(ctx,page,NEW)
  assert snapshot(page)==locked and persisted(page)==current and marker(page)==original
  assert page.evaluate("!!d.active && d.history[0].logs[0].kg===17 && d.active.logs.at(-1).kg===18")
  page.evaluate("show('home')")
  dlg=profile(page);assert not dlg.get_by_role('button',name='Mon activité quotidienne',exact=True).count()
  assert page.evaluate("typeof strideOpenDailyActivity==='function'")
  page.evaluate("strideOpenDailyActivity()");assert not page.locator('#strideDailyActivityDialog[open]').count()
  assert snapshot(page)==locked
  print('PWA_EVIDENCE '+json.dumps({'chromium':b.version,'profiles':4,'roundtrip':['r265','candidate','r265','candidate'],'coldOfflineLoads':4,'localCreationAndEdit':True,'storageRollback':True,'twoTabConflictRefused':True,'unknownPreserved':True,'stageAssetsVerified':True,'activeAndJournalIdentical':True,'candidateIndex':SHA(candidate/'index.html'),'candidateAsset':SHA(candidate/ASSET.split('?')[0]),'candidateSW':SHA(candidate/'sw.js'),'legacyIndex':SHA(stock/'index.html')},ensure_ascii=False),flush=True)
  ctx.close();b.close()
finally:srv.shutdown()

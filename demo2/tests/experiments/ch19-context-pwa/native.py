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
assert re.fullmatch(r'coach-demo2-v1\.0\.212-r265-ch19-context-pwa-qa-[a-f0-9]{16}',NEW),NEW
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
 assert page.evaluate("typeof window.strideParcoursRecoveryContext==='function'")==expected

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
A="Salle fictive";B="Autre salle fictive"
rest='button[onclick="strideFinishExerciseRest(d.active)"]'
def date(page,day):page.clock.set_fixed_time(t0+timedelta(days=day))
def advance(page,ms):page.clock.set_fixed_time(datetime.fromtimestamp(ms/1000,timezone.utc))
def identity(page):return page.evaluate('JSON.stringify([d.program.id,d.program.focus,d.program.secondary,d.program.frequency,d.program.weeks])')
def history(page):return page.evaluate('JSON.stringify(d.history)')
def complete(page,idx,venue):
 recalls={}; resumed=False
 for attempt in range(125):
  st=page.evaluate("""()=>({now:Date.now(),i:d.active.i,s:d.active.s,n:d.active.plan.length,rest:d.active.rest,k:d.active.plan[d.active.i],timed:!!document.querySelector('#strideCardioAction')})""")
  if st['i']>=st['n']:break
  if st['rest']:
   advance(page,max(st['rest'],st['now'])+1000)
   if page.evaluate('!!d.active.rest'):page.locator(rest).click()
   continue
  if st['timed']:
   btn=page.locator('#strideCardioAction');btn.click()
   end=page.evaluate('d.active.cardioTimer.end')
   advance(page,end+1000);page.evaluate("strideUpdateCardioAction()");btn.click();continue
  k=st['k'];kg=page.locator('#kg')
  if not st['s'] and k not in recalls:
   recalls[k]=page.evaluate("""k=>({kg:document.querySelector('#kg').value,station:!!strideStationMemoryVenue(d.active,k),foreign:document.querySelector('[data-stride-foreign-load]')?.textContent||'',dose:d.active.prescription[k],same:d.history.filter(h=>(h.logs||[]).some(z=>z.k===k&&z.gym===gymName()&&z.status==='complete')).length,any:d.history.filter(h=>(h.logs||[]).some(z=>z.k===k&&z.status==='complete')).length})""",k)
   r=recalls[k]
   if r['station'] and not r['same'] and r['any'] and venue==B:
    assert r['kg'] in ('','0') and not (r['dose'].get('cycleTarget') or {}).get('kg'),(idx,k,r)
  kg.fill('33' if venue==A else '19')
  page.locator('#reps').fill('10');page.locator('#strideWorkSetAction').click()
  if idx in (3,12) and not resumed:
   before=page.evaluate("JSON.stringify([d.active.plan,d.active.prescription,d.active.logs])")
   page.reload(wait_until='domcontentloaded')
   assert before==page.evaluate("JSON.stringify([d.active.plan,d.active.prescription,d.active.logs])")
   page.get_by_role('button',name=re.compile(r'^Reprendre\s*→$')).click()
   resumed=True
 assert page.evaluate('d.active.i>=d.active.plan.length')
 assert (idx not in (3,12)) or resumed
 page.locator('button[onclick="finish()"]').click()
 page.get_by_role('button',name='Enregistrer mon bilan').click()
 page.wait_for_function('!d.active')
 assert page.evaluate("d.history.at(-1).closureKind==='finished'")
 return recalls,resumed

def wire(page,level,story):
 page.clock.set_fixed_time(t0+timedelta(days=20))
 page.evaluate(r"""([level,story])=>{
 const gym='Salle fictive',now=Date.now(), day=86400000, focus=story==='event'?'sport':'glutes';
 const completed=story==='return'?0:3;
 const p={id:'rec19-context',name:'Programme fictif',focus,secondary:['upper'],frequency:3,weeks:8,completed,total:24,
  started:now-28*day,sessions:[],changes:[],gym,strideWeekdays:story==='regular'?[0,2,4]:[1,3,5]};
 if(story==='event')Object.assign(p,{eventDate:localDay(now+4*day),eventName:'Course fictive',sports:'Course à pied'});
 d={name:'Profil fictif',history:[],programHistory:[],health:[],photos:[],settings:{},active:null,focus:p.focus,secondary:p.secondary,level,
  lastDuration:60,preferredFrequency:3,stridePreferredWeekdays:p.strideWeekdays,birthDate:'1990-01-01',gym,theme:'green',coachScreen:'none',
  readiness:[],externalSports:[],sportFrequency:2,sports:'Padel et vélo',strideGymConfirmed:true,strideGoalsConfirmed:true,
  strideResistanceExperience:level==='advanced'?'familiar':'new',program:p};
 gyms={[gym]:{present:['bike','press','row','lat','shoulder','ham','leg','hip','calf','curl','tri','pec','abduct','kick','eq_handle','eq_latbar','eq_dumbbells','eq_bench','eq_mat'],absent:[]}};
 profiles={items:{fixture:{name:d.name,data:d},neighbor:{name:'Voisin',data:{marker:'unchanged',history:[]}}},current:'fixture'};
 const at=now-2*day, hip={sets:2,reps:'8–12',rest:90};
 const log={id:'archived1',start:at-20*60000,end:at,gym,programId:p.id,sessionNumber:1,sessionKind:'lowerA',closureKind:'finished',
  originalPlan:['hip'],originalPrescription:{hip},feedback:{difficulty:'normal',fatigue:'medium'},logs:[{k:'hip',gym,setNumber:1,kg:18,reps:9,status:'complete',feel:'normal'}]};
 if(['legacy','atypical','real','regular','mixed','event'].includes(story))d.history.push(log);
 if(story==='legacy'){delete log.originalPlan;delete log.originalPrescription;}
 if(story==='atypical'){log.once={focus:'legs'};log.programId=null;log.closureKind='interrupted';log.partial=true;}
 if(story==='mixed'){d.externalSports=[{id:now-4*day,date:now-4*day,type:'cycling',minutes:35,effort:'moderate'}];}
 if(story==='event'){d.externalSports=[{id:now+3*day,date:now+3*day,type:'cycling',minutes:55,effort:'hard'}];localStorage.setItem('onestride-goal-pilot:fixture','on');}
 document.querySelector('nav').style.visibility='';show('home');save();
 }""",[level,story])
def add_sport(page,effort):
 page.get_by_role('button',name='Consulter le programme',exact=True).click()
 page.get_by_role('button',name='Sport hors OneStride').click()
 dlg=page.locator('#activitydialog[open]')
 dlg.locator('#exttype').select_option('cycling');dlg.locator('#extminutes').fill('55')
 dlg.locator('#extdate').fill((t0+timedelta(days=20,hours=-17)).strftime('%Y-%m-%dT%H:%M'))
 dlg.locator('#exteffort').select_option(effort)
 dlg.get_by_role('button',name='Enregistrer',exact=True).click()
 assert page.evaluate("externalSportEvents().some(x=>x.effort===d.externalSports.at(-1).effort)")
 dlg.get_by_role('button',name='Fermer',exact=True).click()
 page.locator('#programdialog').get_by_role('button',name='Retour',exact=True).click()
def preview(page,selector):
 page.locator(selector).click()
 dlg=page.locator('#strideUpcomingSession[open]')
 note=dlg.locator('[data-stride-parcours-recovery-context]')
 message=''
 if note.count():
  note.get_by_text('Repères pour cette séance',exact=True).click()
  message=note.inner_text()
 entry=dlg.locator('.stride-route-preview-row').all_inner_texts()
 dlg.get_by_role('button',name='Fermer',exact=True).click()
 return [entry,message]


def raw(page):
 return page.evaluate('localStorage.getItem(profileKey)')
def focus_work(page):
 for _ in range(10):
  if page.locator('#strideWorkSetAction').is_visible():return
  if page.evaluate('!!d.active.rest'):
   advance(page,page.evaluate('d.active.rest')+1000)
   if page.evaluate('!!d.active.rest'): page.locator(rest).click()
  elif page.locator('#strideCardioAction').is_visible():
   btn=page.locator('#strideCardioAction');btn.click()
   advance(page,page.evaluate('d.active.cardioTimer.end')+1000);page.evaluate('strideUpdateCardioAction()');btn.click()
  else:raise AssertionError('Cannot reach work series')
 raise AssertionError('No working exercise')
def see_journal(page):
 page.locator('nav [data-route="history"]').click()
 rows=page.locator('[onclick^="sessionDetail("]')
 assert rows.count()==2 and rows.first.is_visible()
 rows.first.click()
 assert page.locator('#sessionpage .sessiondetail').is_visible()
 # Metric is part of record rendering and must reflect a persisted completed session.
 assert 'Volume (kg)' in page.locator('#sessionpage .sessiondetail').inner_text()
try:
 with sync_playwright() as pw:
  browser=pw.chromium.launch(executable_path=os.environ['STRIDE_CHROMIUM'],args=['--no-sandbox','--no-proxy-server','--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
  for level in ('regular','advanced'):
   version=stock
   ctx=browser.new_context(timezone_id='Europe/Paris',viewport={'width':390,'height':844} if level=='regular' else {'width':844,'height':390})
   page=ctx.new_page();page.set_default_timeout(15000);visit(page,False);worker(page,OLD);check_cache(page,OLD,stock)
   wire(page,level,'mixed')
   # One initial synthetic seed only. No storage restoration from this point on.
   page.evaluate("""()=>{const date=Date.now()+3*86400000;d.program.eventDate=localDay(date);d.program.eventName='Épreuve à venir fictive';
    d.externalSports.push({id:date,date,type:'cycling',minutes:55,effort:'hard'});save()}""")
   page.locator('nav [data-route="journey"]').click()
   add_sport(page,'hard')
   assert page.evaluate("externalSportEvents().length===2&&d.externalSports.length===3&&d.externalSports.some(x=>x.date>Date.now())")
   passive=ctx.new_page()
   before=raw(page);visit(passive,False);assert raw(passive)==raw(page)==before
   # A switch before launch proves that UI sources are reloaded through the worker.
   switch_app(page,candidate,NEW,OLD)
   page=go_offline(ctx,page,NEW);date(page,20);assert raw(page)==raw(passive)==before
   page.locator('nav [data-route="journey"]').click()
   cur=preview(page,'button[onclick="strideUpcomingSession()"]')
   fut=preview(page,'button[onclick="strideUpcomingSession(4)"]')
   assert 'événement à venir' in cur[1] and 'exigeante a été enregistrée' in cur[1] and 'ne prédisent pas' in fut[1]
   assert raw(page)==raw(passive)==before
   assert page.evaluate("externalSportEvents().length===2&&d.externalSports.length===3&&d.program.completed===3&&d.history.length===1")
   baseline=page.evaluate("JSON.stringify([d.program,d.history,d.externalSports,profiles.items.neighbor])")
   page.locator('nav [data-route="home"]').click()
   page.get_by_role('button',name='C’est parti',exact=False).first.click()
   normal=page.locator('#launchadvice[open] [data-stride-ordinary-launch]')
   if normal.count(): normal.click()
   else:
    explicit=page.locator('#launchadvice[open] button').filter(has_text=re.compile(r'Maintenir|séance prévue'))
    if explicit.count(): explicit.first.click()
   page.wait_for_function('!!d.active')
   assert page.evaluate("d.active.programId===d.program.id&&!d.active.supplemental")
   focus_work(page)
   page.locator('#kg').fill('18');page.locator('#reps').fill('9');page.locator('#strideWorkSetAction').click()
   assert page.evaluate("d.active.logs.some(z=>z.kg===18&&z.reps===9&&z.status==='complete')")
   assert page.evaluate("JSON.stringify([d.program,d.history,d.externalSports,profiles.items.neighbor])")==baseline
   active=raw(page);assert raw(passive)==active
   for release,name,prior in ((stock,OLD,NEW),(candidate,NEW,OLD),(stock,OLD,NEW)):
    reconnect(ctx,page)
    switch_app(page,release,name,prior)
    page=go_offline(ctx,page,name);date(page,20)
    assert raw(page)==raw(passive)==active and page.evaluate("d.active.logs.some(z=>z.kg===18)")
    page.get_by_role('button',name=re.compile(r'^Reprendre\s*→
   # Exercise UI through a genuine Journal commit under the rollback worker.
   old_entry=page.evaluate('JSON.stringify(d.history[0])')
   complete(page,4,'Salle fictive')
   assert page.evaluate("d.program.completed===4&&d.history.length===2&&d.history.at(-1).closureKind==='finished'&&d.history.at(-1).logs.some(z=>z.kg===18&&z.reps===9)&&profiles.items.neighbor.data.marker==='unchanged'")
   assert page.evaluate('JSON.stringify(d.history[0])')==old_entry
   durable=raw(page); assert raw(passive)==durable and durable!=active
   see_journal(page); assert raw(page)==durable
   reconnect(ctx,page);page.reload(wait_until='domcontentloaded');date(page,20);assert raw(page)==raw(passive)==durable
   see_journal(page);assert raw(page)==durable
   print('CONTEXT_PWA19',level,'stock-candidate-stock; planned signal excluded; native active resume and offline journal closure; intact exposed historical row and neighbor',flush=True)
   ctx.close()
  browser.close()
finally:srv.shutdown()
)).click()
    assert raw(page)==raw(passive)==active
    print('ACTIVE_ROUNDTRIP19',level,name,flush=True)
   # Exercise UI through a genuine Journal commit under the rollback worker.
   old_entry=page.evaluate('JSON.stringify(d.history[0])')
   complete(page,4,'Salle fictive')
   assert page.evaluate("d.program.completed===4&&d.history.length===2&&d.history.at(-1).closureKind==='finished'&&d.history.at(-1).logs.some(z=>z.kg===18&&z.reps===9)&&profiles.items.neighbor.data.marker==='unchanged'")
   assert page.evaluate('JSON.stringify(d.history[0])')==old_entry
   durable=raw(page); assert raw(passive)==durable and durable!=active
   see_journal(page); assert raw(page)==durable
   reconnect(ctx,page);page.reload(wait_until='domcontentloaded');date(page,20);assert raw(page)==raw(passive)==durable
   see_journal(page);assert raw(page)==durable
   print('CONTEXT_PWA19',level,'stock-candidate-stock; planned signal excluded; native active resume and offline journal closure; intact exposed historical row and neighbor',flush=True)
   ctx.close()
  browser.close()
finally:srv.shutdown()

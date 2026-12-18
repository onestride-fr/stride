import json,sys,socket,hashlib
from pathlib import Path
from threading import Thread
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright
from datetime import datetime,timezone,timedelta
stock,candidate=map(lambda x:Path(x).resolve(),sys.argv[1:3])
class Local(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
 def do_GET(self):
  if self.server.cut:
   self.server.rejected+=1
   self.connection.shutdown(socket.SHUT_RDWR)
   self.connection.close()
   return
  self.directory=str(self.server.build)
  super().do_GET()
 def end_headers(self):
  self.send_header('Cache-Control','no-store')
  super().end_headers()
srv=ThreadingHTTPServer(('127.0.0.1',0),Local)
srv.build=stock;srv.cut=False;srv.rejected=0
Thread(target=srv.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{srv.server_port}/'
stockkey='stride-demo-current-v1.0.216-r269'
candkey=stockkey+'-qa-ch14ch17'
base=datetime(2026,1,5,18,tzinfo=timezone.utc)
def sw(p,key):
 p.wait_for_function("""async key=>!!navigator.serviceWorker.controller &&
  (await caches.keys()).filter(k=>k.startsWith('stride-demo-current-')).length===1 &&
  (await caches.keys()).includes(key) && (await (await caches.open(key)).keys()).some(r=>new URL(r.url).pathname.endsWith('/index.html'))""",arg=key,timeout=15000)
def reload_offline(p,expected):
 rejected=srv.rejected
 response=p.reload(wait_until='domcontentloaded')
 assert response is not None and response.from_service_worker, 'The offline document must come from service worker'
 assert srv.rejected>rejected, 'Network fallback was not truly cut'
 actual=hashlib.sha256(response.body()).hexdigest()
 want=hashlib.sha256((expected/'index.html').read_bytes()).hexdigest()
 print(json.dumps({'offlineDocument':actual,'expected':want,'serviceWorker':response.from_service_worker}),flush=True)
 assert actual==want,'Offline navigation must receive the exact built shell'

 p.wait_for_function('typeof coachPrescription==="function" && !!d.program')
def change_shell(p,expected,key):
 # Verify what a fresh request receives without the worker, then explicitly
 # wait for clients.claim() on the open browser page before cutting network.
 raw=p.request.get(url+'index.html')
 assert raw.ok
 assert hashlib.sha256(raw.body()).digest()==hashlib.sha256((expected/'index.html').read_bytes()).digest()
 p.evaluate("""async ()=>{window.qaPreviousWorker=navigator.serviceWorker.controller; const r=await navigator.serviceWorker.getRegistration();await r.update()}""")
 p.wait_for_function("!!navigator.serviceWorker.controller && navigator.serviceWorker.controller!==window.qaPreviousWorker",timeout=15000)
 sw(p,key)
def select60(p):
 p.evaluate("show('home')")
 p.locator('#duration').select_option('60')
def launch(p):
 select60(p)
 p.get_by_role('button',name='C’est parti',exact=False).first.click()
 if p.locator('[data-stride-ordinary-launch]').count():p.locator('[data-stride-ordinary-launch]').click()
 p.wait_for_function('!!d.active',timeout=7500)
with sync_playwright() as w:
 b=w.chromium.launch(channel='chrome')
 for manual in (True,False):
  srv.build=stock;srv.cut=False
  c=b.new_context(viewport={'width':390,'height':844},timezone_id='Europe/Paris')
  c.route('**/*',lambda r:r.continue_() if r.request.url.startswith(url) else r.abort())
  p=c.new_page()
  p.on('dialog',lambda d:d.accept())
  p.goto(url,wait_until='domcontentloaded')
  sw(p,stockkey)
  p.clock.set_fixed_time(base)
  focus,mixed,level='legs',True,'regular'
  p.evaluate("""({focus,mixed,level})=>{
 const machines=['bike','walkmill','ergellip','ergrow','press','row','lat','leg','ham','pec','shoulder','curl','tri','hip','kick','abduct','legext','calf','highrow','lowrow'];
 const polyvalent=['cablelatbar','cablefly','cableflylow','cableflyhigh','dbpress','dbrow','barbench','kbgoblet','kbdead','stepup','pushup','pushupknee','plank','pal','dead','eq_highpulley','eq_lowpulley','eq_singlepulley','eq_handle','eq_latbar','eq_barbell','eq_bench','eq_dumbbells','eq_kettlebell','eq_box'];
 const gear=k=>k==='bike'||isTimed(k)?'aerobic':(/^db|^kb/.test(k)?'free':/^bar/.test(k)?'bar':/^cable|^pal$/.test(k)?'pulley':/pushup|plank|dead|bird/.test(k)?'body':'machine');

   const gym='Salle fictive',present=[...machines,...(mixed?polyvalent:[])];
   const secondary=focus==='upper'?['chest','core']:[];
   d={gym,birthDate:'1984-04-07',strideGymConfirmed:true,strideGoalsConfirmed:true,focus,secondary,lastDuration:60,preferredFrequency:3,level,strideResistanceExperience:'familiar',strideSeriesPreference:'two',sports:'Padel',sportFrequency:1,coachScreen:'none',history:[],health:[],photos:[],readiness:[],settings:{}};
   profiles={current:'synthetic',items:{synthetic:{name:'Fixture QA',data:d}}};
   gyms={[gym]:{present,absent:mixed?[]:Object.keys(E).filter(k=>/^db|^kb|^bar|^cable|^pushup|^plank/.test(k))}};
   localStorage.setItem(gymKey,JSON.stringify(gyms));
   createProgram(8,3);show('home');save();
  }""",{'focus':focus,'mixed':mixed,'level':level})
  baseline=0
  for i in range(3):
   p.clock.set_fixed_time(base+timedelta(days=i*2))
   if i==2:
    select60(p)
    persisted=p.evaluate("()=>JSON.stringify({journal:d.history,program:d.program})")
    key=p.evaluate("strideRouteProgramKey(d.program,60)")
    witness=p.evaluate("()=>strideRouteOrdered(coachPrescription(60,d.program),strideRouteProgramKey(d.program,60),false).plan")
    assert 'legext' in witness and 'kbdead' not in witness,witness
    if manual:
     p.evaluate('strideUpcomingSession()')
     dlg=p.locator('#strideUpcomingSession')
     dlg.locator('[data-route-handle="0"]').press('ArrowDown')
     assert dlg.locator('[data-stride-route-status]').inner_text()=='Ordre enregistré.'
     order=p.evaluate('key=>d.strideSessionOrders[key]',key)
     assert order and order[0]!=witness[1], (order,witness)
     dlg.get_by_role('button',name='Fermer',exact=True).click()
    else:order=None
    srv.build=candidate
    change_shell(p,candidate,candkey)
    srv.cut=True
    reload_offline(p,candidate)
    assert p.evaluate("JSON.stringify({journal:d.history,program:d.program})")==persisted
    assert p.evaluate('key=>d.strideSessionOrders?.[key]||null',key)==order
    assert p.evaluate("exercisePresent('kbdead') && safeAvailable('kbdead')"), 'fictitious venue inventory must survive reload'

    launchState="""()=>{
     let s=coachPrescription(60,d.program),e=externalExposure(Date.now());
     return {plan:s.plan,warnings:s.warnings,confirmed:exercisePresent('kbdead'),allowed:safeAvailable('kbdead'),
      age:strideAge(),level:d.level,experience:d.strideResistanceExperience,archived:gyms[gymName()]?.archived||false,
      now:Date.now(),movement:d.movementRestrictions||[],pain:d.painExcluded||[],coach:d.coachRestrictions||[],
      actualLevel:d.program.frequency,actualFocus:d.program.focus,currentIndex:d.program.completed,
      readiness:readinessState(Date.now()).factor,hard:hardFatigue(Date.now()),event:eventContext(d.program,Date.now()).stage,
      external:[e.hard,...e.muscles],barAllowed:safeAvailable('rdl'),past:d.history.map(f=>[f.sessionNumber,f.gym,f.end]),
      manual:!!d.strideSessionOrders?.[strideRouteProgramKey(d.program,60)]}
    }"""
    print(json.dumps({'step':'post-swap pre-launch','manual':manual,'state':p.evaluate(launchState)},ensure_ascii=False),flush=True)
    if not manual:
     negatives=p.evaluate("""()=>{
      const p=d.program,g=gyms[gymName()],inventory=g.present,priorGym=p.gym,history=d.history;
      const chosen=()=>coachPrescription(60,p).plan.includes('kbdead');
      if(!chosen())throw Error('Missing positive witness');
      try{
       g.present=inventory.filter(x=>!['kbdead','eq_kettlebell'].includes(x));
       const unconfirmed=chosen();g.present=inventory;
       p.gym='Autre salle fictive';const mismatchedVenue=chosen();
       if(priorGym===undefined)delete p.gym;else p.gym=priorGym;
       d.history=[...history,{programId:p.id,sessionNumber:p.completed+1,originalPlan:['legext'],
        gym:gymName(),closureKind:'finished',logs:[{k:'legext',kg:40,reps:15,status:'complete'}]}];
       return {unconfirmed,mismatchedVenue,priorDifferentRepere:chosen()};
      }finally{
       g.present=inventory;d.history=history;
       if(priorGym===undefined)delete p.gym;else p.gym=priorGym;
      }
     }""")
     assert negatives=={'unconfirmed':False,'mismatchedVenue':False,'priorDifferentRepere':False},negatives
     print(json.dumps({'negatives':negatives}),flush=True)
     assert p.evaluate("JSON.stringify({journal:d.history,program:d.program})")==persisted
    # RESET-001: an abandoned empty attempt never reaches the journal.
    launch(p)
    p.evaluate("show('home')")
    p.get_by_role('button',name='Annuler le démarrage de la séance',exact=True).click()
    p.wait_for_function('!d.active')
    assert p.evaluate("JSON.stringify({journal:d.history,program:d.program})")==persisted
    p.clock.set_fixed_time(base+timedelta(days=i*2,seconds=11))
    print(json.dumps({'step':'after cancel pre-launch','manual':manual,'state':p.evaluate(launchState)},ensure_ascii=False),flush=True)
   launch(p)
   initial=p.evaluate("()=>({plan:d.active.plan,doses:d.active.prescription,kind:d.active.sessionKind})")
   if i==2:
    if manual:
     assert initial['plan']==[witness[0],*order],(initial['plan'],witness,order)
    else:
     assert 'kbdead' in initial['plan'] and 'rdl' not in initial['plan'] and 'legext' not in initial['plan'],initial['plan']
    assert all(x in initial['plan'] for x in ('leg','hip'))
    assert sum(bool(d.get('r269DoseBasis')) for d in initial['doses'].values())<=1
    if not manual:
     assert initial['doses']['kbdead'].get('cycleTarget',{}).get('action') not in ('reps','load')
     assert 'r269DoseBasis' not in initial['doses']['kbdead']
    before=p.evaluate("JSON.stringify({plan:d.active.plan,prescription:d.active.prescription,logs:d.active.logs})")
    reload_offline(p,candidate)
    assert p.evaluate("JSON.stringify({plan:d.active.plan,prescription:d.active.prescription,logs:d.active.logs})")==before
    p.evaluate("show('train')")
   early_rest=False
   for step in range(100):
    x=p.evaluate("""()=>({now:Date.now(),i:d.active.i,n:d.active.plan.length,rest:d.active.rest,k:d.active.plan[d.active.i],timed:!!document.querySelector('#strideCardioAction')})""")
    if x['i']>=x['n']:break
    def shift(t):p.clock.set_fixed_time(datetime.fromtimestamp(t/1000,timezone.utc))
    if x['rest']:
     if i!=2 or early_rest:shift(max(x['now'],x['rest'])+1000)
     p.get_by_role('button',name='Reprendre maintenant',exact=True).click()
     assert p.evaluate('!d.active.rest')
     early_rest=True
    elif x['timed']:
     p.locator('#strideCardioAction').click();shift(p.evaluate('d.active.cardioTimer.end')+1000)
     p.evaluate('strideUpdateCardioAction()');p.locator('#strideCardioAction').click()
    else:
     if p.locator('#kg').count():p.locator('#kg').fill('10')
     p.locator('#reps').fill('10');p.locator('#strideWorkSetAction,button[onclick="log()"]').first.click()
   assert p.evaluate('d.active.i>=d.active.plan.length')
   if i==2:assert p.evaluate('strideBonusEligible(d.active)'), 'BONUS availability'
   old=p.evaluate('JSON.stringify(d.history)')
   p.locator('button[onclick="finish()"]').click()
   p.get_by_role('button',name='Enregistrer mon bilan').click()
   p.wait_for_function('!d.active')
   baseline+=1
   assert p.evaluate("h=>JSON.stringify(d.history.slice(0,-1))===h",old)
   assert p.evaluate("i=>d.program.completed===i&&d.history.length===i",baseline)
   if i==2:
    if not manual:
     assert p.evaluate("d.history.at(-1).logs.some(z=>z.k==='kbdead'&&z.status==='complete'&&z.kg===10&&z.reps===10)")
    closed=p.evaluate("JSON.stringify({journal:d.history,program:d.program})")
    reload_offline(p,candidate)
    assert p.evaluate("JSON.stringify({journal:d.history,program:d.program})")==closed
    # Roll back the local isolated shell, never production.
    srv.cut=False;srv.build=stock
    change_shell(p,stock,stockkey)
    srv.cut=True;reload_offline(p,stock)
    assert p.evaluate("JSON.stringify({journal:d.history,program:d.program})")==closed
    assert p.evaluate('!d.active && d.program.completed===3 && d.history.length===3')
    assert p.evaluate('key=>d.strideSessionOrders?.[key]||null',key)==order
    print(json.dumps({'manual':manual,'preservedOrder':order,'witness':witness,'confirmed':initial,
      'journalAfterRollback':p.evaluate('d.history.at(-1)'), 'failedOfflineNetworkRequests':srv.rejected},ensure_ascii=False),flush=True)
  c.close()
 b.close()
srv.shutdown()

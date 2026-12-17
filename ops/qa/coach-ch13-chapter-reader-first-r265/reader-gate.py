from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from datetime import datetime,timezone,timedelta
import threading,sys,json,hashlib,os
stock,reader,producer=map(lambda x:Path(x).resolve(),sys.argv[1:4])
root=stock
down=False
level='advanced'
mode='ppl6'
gate_case=sys.argv[4]
assert gate_case in ('stale','drain','unknown')
pending_mode=mode=='ppl6-pending'
variant='ppl6' if pending_mode else mode
data={'long':60,'mixed':60,'minimum':60,'full-new':60,'upper-new':60,'full-boundary':60,'stock-upper':60,'full2':45,'ppl6':45,'split5':50,'split6':50,'conflict':45}
focus,secondary,freq,days,lt='chest',['legs'],3,[1,3,5],data[variant]
if variant in ('upper-new','stock-upper'):freq,days=4,[1,2,4,6]
if variant=='full2':freq,days=2,[1,4]
if variant in ('ppl6','conflict'):focus,secondary,freq,days='muscle',['legs'],6,[1,2,3,4,5,6]
if variant in ('split5','split6'):focus,secondary,freq,days='glutes',['upper'],(5 if variant=='split5' else 6),([1,2,3,5,6] if variant=='split5' else [1,2,3,4,5,6])
offsets=sorted((d+6)%7 for d in days)
dialogs=[]
class Handler(SimpleHTTPRequestHandler):
 def __init__(self,*a,**kw):super().__init__(*a,directory=str(root),**kw)
 def do_GET(self):
  if down:
   self.connection.close()
   return
  if 'If-Modified-Since' in self.headers:del self.headers['If-Modified-Since']
  super().do_GET()
 def end_headers(self):
  self.send_header("Cache-Control","no-store")
  super().end_headers()
 def log_message(self,*a):pass
srv=ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=srv.serve_forever,daemon=True).start()
origin=f'http://127.0.0.1:{srv.server_port}/'
cases=[]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ['STRIDE_CHROMIUM'],args=['--no-sandbox','--no-proxy-server','--disable-dev-shm-usage','--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
 ctx=b.new_context(timezone_id='Europe/Paris',viewport={'width':390,'height':844},service_workers='allow')
 page=ctx.new_page()
 page.on('dialog',lambda d:(dialogs.append(d.message),d.accept()))
 page.goto(origin,wait_until='domcontentloaded')
 t0=datetime(2026,1,5,18,tzinfo=timezone.utc)
 page.clock.set_fixed_time(t0)
 page.evaluate("""({focus,secondary,lt,days,freq,level})=>{
 localStorage.setItem('onestride-goal-pilot:synthetic','on');
 const gym='Salle fictive';d={gym,birthDate:'1984-07-01',strideGymConfirmed:true,strideGoalsConfirmed:true,focus,secondary,preferredFrequency:0,lastDuration:lt,level,strideResistanceExperience:level==='advanced'?'familiar':'new',coachScreen:'none',history:[],health:[],photos:[],readiness:[],settings:{}};
 profiles={current:'synthetic',items:{synthetic:{name:'Témoin fictif',data:d}}};
 gyms={[gym]:{present:['bike','press','incline','pec','row','lat','leg','ham','hip','shoulder','tri','curl','pal','dead','calf','cablefly','dbpress','pushup','pushupknee','legext','lateral','rear','abduct','pullover','kick','overheadtri','facepull','preacher','lyingham'],absent:[]}};

 show('home');save();goalEditor(true);
 }""",{'focus':focus,'secondary':secondary,'lt':lt,'days':days,'freq':freq,'level':level})
 day_names={1:'lundi',2:'mardi',3:'mercredi',4:'jeudi',5:'vendredi',6:'samedi',0:'dimanche'}
 intent='Je veux développer mes pectoraux et renforcer mes jambes.'
 day_list=', '.join(day_names[d] for d in days[:-1])+' et '+day_names[days[-1]]
 page.locator('#goaltext').fill(intent+" Je peux m’entraîner uniquement le "+day_list+".")
 page.locator('#aibutton').click()
 page.locator('[data-stride-days-draft]').get_by_role('button').click()
 assert page.locator('#preferredfreq').input_value()==str(freq)
 assert page.evaluate('!d.program && !d.stridePreferredWeekdays')
 page.locator('#strideIntakeDuration').select_option(str(lt))
 page.locator('#focus').select_option(focus)
 remove=page.get_by_role('button',name='Retirer cet objectif')
 while remove.count():remove.first.click()
 for goal in secondary:page.locator('#secondaryPicker').select_option(goal)
 def choose_layout(value):
  sec=page.locator('[data-stride-layout]')
  if not sec.evaluate("(x)=>x.open"):sec.locator('summary').click()
  sec.locator('#strideLayoutOption').select_option(value)
  panel=page.locator('[data-stride-deep-show]').locator('xpath=..')
  if not panel.evaluate("(x)=>x.open"):panel.locator('summary').click()
  panel.locator('[data-stride-deep-show]').click()
  return panel.locator('[data-stride-deep-result]')
 forbidden={'fullbody','upperlower','ppl6','prioritysplit'}
 stdoptions=page.locator('#strideLayoutOption option').evaluate_all('(xs)=>xs.map(x=>x.value)')
 assert forbidden.isdisjoint(stdoptions)
 page.get_by_role('button',name='Créer mon programme personnalisé').click()
 page.wait_for_function('!!d.program')
 assert page.evaluate("d.program.frequency")==freq and page.evaluate("d.program.completed===0 && !d.history.length")
 assert page.evaluate("d.program.strideWeekdays")==days
 assert page.evaluate("d.program.focus")==focus and page.evaluate("d.program.secondary")==secondary
 def now_shift(ms):
  page.clock.set_fixed_time(datetime.fromtimestamp(ms/1000,timezone.utc))
 def complete():
  empty_value=None;seen_alt=False
  for n in range(110):
   st=page.evaluate("""()=>({now:Date.now(),i:d.active.i,n:d.active.plan.length,rest:d.active.rest,k:d.active.plan[d.active.i],timer:d.active.cardioTimer?.end,kind:d.active.sessionKind,timed:!!document.querySelector('#strideCardioAction')})""")
   if st['i']>=st['n']:break
   if st['rest']:
    now_shift(max(st['rest'],st['now'])+1000)
    page.locator('button[onclick="strideFinishExerciseRest(d.active)"]').click()
    continue
   if st['timed']:
    page.locator('#strideCardioAction').click()
    end=page.evaluate('d.active.cardioTimer.end')
    now_shift(end+1000)
    page.evaluate("strideUpdateCardioAction()")
    page.locator('#strideCardioAction').click()
    continue
   kg=page.locator('#kg')
   if st['k'] in ('seatedcalf','overheadtri') and not seen_alt:
    empty_value=kg.input_value();seen_alt=True
   kg.fill('20')
   page.locator('#reps').fill('10')
   page.locator('#strideWorkSetAction').click()
  assert page.evaluate('d.active.i>=d.active.plan.length')
  page.locator('button[onclick="finish()"]').click()
  page.get_by_role('button',name='Enregistrer mon bilan').click()
  page.wait_for_function('!d.active')
  return empty_value

 # Cache identity and document bytes are measured for each real worker, not inferred from its URL.
 import re
 cdp=ctx.new_cdp_session(page)
 versions={}
 def observe(event):
  for v in event['versions']:versions[v['versionId']]=v
 cdp.on('ServiceWorker.workerVersionUpdated',observe)
 cdp.send('ServiceWorker.enable')
 prior_worker=None
 def activate(directory,cut=False,reload=True):
  global root,down
  root=directory
  down=False
  ctx.set_offline(False)
  page.evaluate("""async()=>{const r=await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}); await r.update()}""")
  key=re.search("const C='([^']+)'",(root/'sw.js').read_text())[1]
  page.wait_for_function("""async k=>!!navigator.serviceWorker.controller&&
     (await caches.keys()).filter(x=>x.startsWith('coach-demo2-')).join()===k""",arg=key,timeout=15000)
  for _ in range(100):
   active=[v for v in versions.values() if v['status']=='activated' and v['scriptURL']==origin+'sw.js']
   if len(active)==1 and (prior_worker is None or (active[0]['versionId']!=prior_worker and versions[prior_worker]['status']=='redundant')):break
   page.wait_for_timeout(100)
  else:raise AssertionError(versions)
  digest=page.evaluate("""async k=>{const c=await caches.open(k),r=await c.match(new URL('index.html',location.href));
    return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await r.arrayBuffer())),b=>b.toString(16).padStart(2,'0')).join('');}""",key)
  assert digest==hashlib.sha256((root/'index.html').read_bytes()).hexdigest(),(digest,root)
  module_hash=page.evaluate("""async k=>{const c=await caches.open(k),u=new URL('stride-coach-weekdays.js?v='+(k.endsWith('-stock')?'1':'4'),location.href);const r=await c.match(u);if(!r)return '';return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await r.arrayBuffer())),b=>b.toString(16).padStart(2,'0')).join('');}""",key)
  assert module_hash==hashlib.sha256((root/'stride-coach-weekdays.js').read_bytes()).hexdigest(),(key,module_hash)
  if cut:
   down=True
   ctx.set_offline(True)
  if reload:page.reload(wait_until='domcontentloaded')
  assert page.evaluate("!!navigator.serviceWorker.controller")
  print(json.dumps({'version':key,'offline':cut,'cacheIndexSHA256':digest,'cacheWeekdaysSHA256':module_hash,'worker':active[0]['versionId']},ensure_ascii=False),flush=True)
  return active[0]['versionId']
 def digest_state():return page.evaluate("JSON.stringify([d.program,d.active,d.history,d.programHistory||[]])")
 def week():
  return page.evaluate("""t=> {
   const p=d.program;
   return Array.from({length:p.frequency*2},(_,i)=>{
    const q={...p,completed:i};
    const s=coachPrescription(t,q,Date.now(),{futurePreview:true});
    return {k:sessionKind(q,i),valid:s.valid,plan:s.plan,dose:s.details};
   });
  }""",lt)
 prior_worker=activate(stock,reload=False)
 # Start and personalize a real stock programme session from the application UI.
 page.evaluate("show('home')")
 page.get_by_role('button',name='C’est parti',exact=False).first.click()
 if page.locator('[data-stride-ordinary-launch]').count():page.locator('[data-stride-ordinary-launch]').click()
 page.wait_for_function('!!d.active')
 for _ in range(12):
  phase=page.evaluate("()=>[!!document.querySelector('#strideCardioAction'),!!d.active.rest,!!document.querySelector('#strideWorkSetAction')]")
  if phase[2] and not phase[1]:break
  if phase[1]:
   page.get_by_role('button',name='Reprendre maintenant',exact=True).click()
  elif phase[0]:
   page.locator('#strideCardioAction').click()
   until=page.evaluate('d.active.cardioTimer.end')
   now_shift(until+1000)
   page.evaluate('strideUpdateCardioAction()')
   page.locator('#strideCardioAction').click()
  else:raise AssertionError(phase)
 else:raise AssertionError('No real strength step')
 k=page.evaluate('d.active.plan[d.active.i]')
 def native_add(target):
  button=target.get_by_role('button',name='Ajouter une série',exact=True).first
  button.click()
  offer=target.locator('#strideQuickModal button').filter(has_text='Je me sens bien · Ajouter une série')
  if offer.count():offer.click()
 base_sets=page.evaluate('k=>d.active.prescription[k].sets',k)
 native_add(page)
 assert page.evaluate('k=>d.active.prescription[k].sets',k)==base_sets+1,(k,base_sets,page.evaluate('d.active.setAdjustments'))
 assert page.evaluate('k=>!!d.active.setAdjustments?.[k]',k)
 stock_state=digest_state()
 stock_week=week()
 # This peer retains an independently loaded r265 JavaScript document.
 legacy=ctx.new_page()
 legacy.on('dialog',lambda msg:msg.accept())
 legacy.goto(origin,wait_until='domcontentloaded')
 legacy.clock.set_fixed_time(datetime.fromtimestamp(page.evaluate('Date.now()')/1000,timezone.utc))
 legacy.get_by_role('button',name='Reprendre →',exact=True).click()
 fingerprint="()=>({bridge:typeof strideBridgeOwnsFormat==='function',active:!!d.active,period:document.querySelector('meta[name=application-version]')?.content||'',ready:!!navigator.serviceWorker.controller})"
 assert legacy.evaluate(fingerprint)['bridge'] is False
 legacy.evaluate("window.qaLegacyController=navigator.serviceWorker.controller")
 prior_worker=activate(reader)
 assert digest_state()==stock_state and week()==stock_week
 assert page.evaluate('k=>d.active.prescription[k].sets',k)==base_sets+1
 assert legacy.evaluate(fingerprint)['bridge'] is False
 legacy.wait_for_function("navigator.serviceWorker.controller!==window.qaLegacyController")
 assert legacy.evaluate("navigator.serviceWorker.controller?.state")=='activated'
 def preparation(ack):
  # QA preflight of inspectable pages only, not a feature or a fleet-wide
  # readiness claim. Worker controller alone cannot prove JS document age.
  actual=page.evaluate("""async()=>await caches.keys()""")
  application=[x for x in actual if x.startswith('coach-demo2-')]
  if application!=['coach-demo2-qa-ch13-reader']:return 'cache-not-A'
  marks=[]
  for tab in ctx.pages:
   if not tab.url.startswith(origin):return 'unknown-client'
   try:
    f=tab.evaluate("()=>typeof d==='undefined'?null:("+fingerprint+")()")
   except Exception:
    return 'unknown-client'
   if not f or not f.get('ready'):return 'unknown-client'
   marks.append(f)
  if not marks or any(not item['bridge'] for item in marks):return 'legacy-open'
  if any(item['active'] for item in marks):return 'active-session'
  if len(marks)!=1:return 'multiple-writers-not-proven'
  return 'allowed-in-harness-only' if ack else 'await-explicit-QA-ack'
 assert preparation(True)=='legacy-open'
 print(json.dumps({'gate':'legacy-open','r265StillRunsAfterAActivation':True,'activeAndManualSetExact':True,'knownTabs':len(ctx.pages),'sharedControllerNotEnough':True}),flush=True)
 if gate_case=='stale':
  page.get_by_role('button',name='Reprendre →',exact=True).click()
  page.locator('#kg').fill('12')
  page.locator('#reps').fill('8')
  page.locator('#strideWorkSetAction').click()
  saved="()=>{const p=JSON.parse(localStorage.getItem(profileKey));return p.items[p.current].data.active}"
  fresh=page.evaluate(saved)
  stale=legacy.evaluate('d.active.logs.length')
  assert len(fresh['logs'])==stale+1
  native_add(legacy)
  after=page.evaluate(saved)
  assert len(after['logs'])==stale and fresh['logs']!=after['logs'],(stale,fresh['logs'],after['logs'])
  print(json.dumps({'gate':'legacy-open','unsafeNativeWriteReproduced':True,'testOnly':True,'freshLoggedSets':len(fresh['logs']),'afterLegacyWrite':len(after['logs']),'producerActivated':False}),flush=True)
  b.close()
  raise SystemExit(0)
 legacy.close()
 assert preparation(True)=='active-session'
 page.get_by_role('button',name='Reprendre →',exact=True).click()
 complete()
 assert page.evaluate("d.history.length===1 && d.program.completed===1 && !d.active")
 first_history=page.evaluate("JSON.stringify(d.history[0])")
 first_program=page.evaluate("d.program.id")
 stock_state=digest_state()
 if gate_case=='unknown':
  unqualified=ctx.new_page()
  unqualified.goto(origin+'manifest.webmanifest',wait_until='domcontentloaded')
  assert preparation(True)=='unknown-client'
  print(json.dumps({'gate':'unknown-client','activeClearedNatively':True,'unknownWindowBlocked':True,'producerActivated':False}),flush=True)
  b.close()
  raise SystemExit(0)
 assert preparation(False)=='await-explicit-QA-ack'
 assert preparation(True)=='allowed-in-harness-only'
 print(json.dumps({'gate':'allowed-in-harness-only','explicitInput':True,'activeClearedNatively':True,'onlyOneObservedPage':True}),flush=True)
 assert page.evaluate("typeof strideBridgeOwnsFormat==='function'")
 page.evaluate("goalEditor(false)")
 opts=page.locator('#strideLayoutOption option').evaluate_all('(xs)=>xs.map(x=>x.value)')
 assert forbidden.isdisjoint(opts),opts
 page.get_by_role('button',name='Annuler',exact=True).click()
 assert digest_state()==stock_state
 if pending_mode:
  page.evaluate("show('home')")
  page.get_by_role('button',name='C’est parti',exact=False).first.click()
  if page.locator('[data-stride-ordinary-launch]').count():page.locator('[data-stride-ordinary-launch]').click()
  page.wait_for_function('!!d.active')
  complete()
  assert page.evaluate('d.program.completed===1 && d.history.length===1')
  stock_state=digest_state()
 prior_worker=activate(producer)
 assert digest_state()==stock_state and not page.evaluate("typeof strideBridgeOwnsFormat==='function'")
 page.clock.set_fixed_time(t0+timedelta(days=3))
 page.evaluate("goalEditor(false)")
 sec=page.locator('[data-stride-layout]')
 sec.locator('summary').click()
 choice={'ppl6':'ppl6','split5':'prioritysplit','split6':'prioritysplit','full2':'fullbody','full-new':'fullbody','upper-new':'upperlower'}[variant]
 sec.locator('#strideLayoutOption').select_option(choice)
 if pending_mode:
  page.get_by_role('button',name='Mettre à jour mon programme actuel',exact=True).click()
  assert page.evaluate("d.program.stridePendingLayout.value==='ppl6' && d.program.stridePendingLayout.at===6 && d.history.length===1")
 else:
  page.get_by_role('button',name='Commencer un nouveau programme',exact=True).click()
  assert page.evaluate("x=>d.program.coachSplit===x",choice)
  assert page.evaluate("d.programHistory.length===1 && d.history.length===1")
 original=week()
 roles=[x['k'] for x in original[:freq]]
 if variant in ('full2','full-new'): assert roles==['fullA','fullB','fullA'][:freq],roles
 if variant=='upper-new': assert roles==['upperA','lowerA','upperB','lowerB'],roles
 if variant=='split5': assert roles.count('lowerA')==2 and roles.count('lowerB')==1 and roles.count('upperA')==1 and roles.count('upperB')==1,roles
 if variant=='split6': assert roles.count('recovery')==1 and roles.count('lowerA')==2 and roles.count('lowerB')==1,roles
 if variant=='ppl6' and not pending_mode: assert roles==['push','pull','lowerSplit']*2,roles
 print(json.dumps({'actualRoles':roles,'variant':mode}),flush=True)
 if pending_mode:
  assert [x['k'] for x in original[:6]]==[x['k'] for x in stock_week[:6]]
  assert [x['k'] for x in original[6:]]==['push','pull','lowerSplit']*2
  page.clock.set_fixed_time(t0+timedelta(days=2))
 savedid=page.evaluate("d.program.id")
 page.evaluate("show('home')")
 page.get_by_role('button',name='C’est parti',exact=False).first.click()
 if page.locator('[data-stride-ordinary-launch]').count():page.locator('[data-stride-ordinary-launch]').click()
 page.wait_for_function('!!d.active')
 live=digest_state()
 prior_worker=activate(reader,cut=True)
 assert page.evaluate("typeof strideBridgeOwnsFormat==='function' && strideBridgeOwnsFormat(d.program)")
 assert digest_state()==live and week()==original
 page.get_by_role('button',name='Reprendre →',exact=True).click()
 complete()
 closure=page.evaluate("()=>({program:d.program.id,completed:d.program.completed,active:!!d.active,journal:d.history.map(h=>[h.programId,h.closureKind]),first:JSON.stringify(d.history[0])})")
 assert savedid!=first_program and closure=={'program':savedid,'completed':1,'active':False,'journal':[[first_program,'finished'],[savedid,'finished']],'first':first_history},closure
 print(json.dumps({'distinctProgramClosures':len(closure['journal']),'newProgramCompletion':closure['completed'],'oldJournalExact':True}),flush=True)
 stable=digest_state()
 if pending_mode:
  page.evaluate("show('journey');strideUpcomingSession(6)")
  next_week=page.locator('#strideUpcomingSession[open] .stride-route-preview-row .journey-step b').all_text_contents()
  assert next_week and any('Press' in x for x in next_week),next_week
  page.locator('#strideUpcomingSession[open]').evaluate('(x)=>x.close()')
  assert stable==digest_state()
 def next_signature():
  return page.evaluate("""()=>{
   const p=d.program,target=strideRouteTarget();
   const advice=strideRouteProgramAt(p,p.completed,target);
   const usual=strideQaOrdinaryChoice(advice,target,p);
   const s=usual?strideRouteOrdered(usual,strideRouteProgramKey(p,target),strideRouteFull(usual)):advice;
   return [s.kind,s.plan,s.details];
  }""")
 accepted_next=next_signature()
 page.evaluate("show('journey')")
 page.locator('button[onclick="strideUpcomingSession()"]').click()
 nextdlg=page.locator('#strideUpcomingSession[open]')
 actual=nextdlg.locator('.stride-route-preview-row .journey-step b').all_text_contents()
 assert actual and digest_state()==stable
 nextdlg.evaluate('(x)=>x.close()')
 page.evaluate("goalEditor(false)")
 opts=page.locator('#strideLayoutOption option').evaluate_all('(xs)=>xs.map(x=>x.value)')
 assert forbidden.isdisjoint(opts),opts
 page.get_by_role('button',name='Mettre à jour mon programme actuel',exact=True).click()
 assert digest_state()==stable and 'Ton programme et ton journal sont conservés' in dialogs[-1]
 page.get_by_role('button',name='Annuler',exact=True).click()
 prior_worker=activate(producer)
 assert digest_state()==stable and page.evaluate("d.program.id")==savedid
 page.evaluate("show('journey')")
 page.locator('button[onclick="strideUpcomingSession()"]').click()
 wanted=page.locator('#strideUpcomingSession[open] .stride-route-preview-row .journey-step b').all_text_contents()
 assert actual==wanted and next_signature()==accepted_next,(actual,wanted)
 assert digest_state()==stable
 print(json.dumps({'variant':mode,'nextDoseExact':True,'pendingBoundaryKept':pending_mode,'stockPrescriptionsExact':len(stock_week),'newPrescriptionsExact':len(original),
   'activeExactOnRollback':True,'closedOfflineExactlyOnce':1,'nextPreviewExact':actual,'creationDisabled':True,
   'editorNoWrite':True,'historyStable':True},ensure_ascii=False),flush=True)
 b.close()
srv.shutdown()

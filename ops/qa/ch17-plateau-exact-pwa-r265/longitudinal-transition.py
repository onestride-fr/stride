from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from datetime import datetime,timezone,timedelta
import threading,sys,json,os,math,hashlib,socket,re
from urllib.request import urlopen
from uuid import uuid4
candidate_dir=Path(sys.argv[1]).resolve()
stock_dir=Path(os.environ['STOCK_DIR']).resolve()
root=stock_dir
wire_offline=False
refused=0
expected_candidate='c130dd2c2186d6229194b3a2f830bab3979ed8499dcd12f824c1e4cbeac9c382'
expected_stock='2b5ecd98cf51b7fefcb53152f783cde53284d72a5466866564745a4e2151ba6a'
assert hashlib.sha256((candidate_dir/'index.html').read_bytes()).hexdigest()==expected_candidate
assert hashlib.sha256((stock_dir/'index.html').read_bytes()).hexdigest()==expected_stock
focus=sys.argv[2]
secondary=(os.environ.get('SECONDARY') or '').split(',') if os.environ.get('SECONDARY') else []
experience=os.environ.get('EXPERIENCE','familiar')
expect_advice=os.environ.get('EXPECT_ADVICE')=='yes'
candidate=sys.argv[3]=='1'
weeks=int(sys.argv[4])
scenario='slot-renewal'
key=sys.argv[5]
level=sys.argv[7] if len(sys.argv)>7 else 'regular'
switch_venue=len(sys.argv)>6 and sys.argv[6]=='switch'
negatives_done=False
dialogs=[]
trajectory=[]
cycle_no=1
exposures=0
class Handler(SimpleHTTPRequestHandler):
 def __init__(self,*a,**kw):super().__init__(*a,directory=str(root),**kw)
 def do_GET(self):
  global refused
  if wire_offline:
   refused+=1
   self.connection.shutdown(socket.SHUT_RDWR)
   self.connection.close()
   return
  if 'If-Modified-Since' in self.headers:del self.headers['If-Modified-Since']
  super().do_GET()
 def end_headers(self):
  self.send_header('Cache-Control','no-store')
  super().end_headers()
 def log_message(self,*a):pass
srv=ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=srv.serve_forever,daemon=True).start()
origin=f'http://127.0.0.1:{srv.server_port}/'
cases=[]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ['STRIDE_CHROMIUM'],args=['--no-sandbox','--no-proxy-server','--disable-dev-shm-usage','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1, EXCLUDE localhost'])
 ctx=b.new_context(timezone_id='Europe/Paris',viewport={'width':390,'height':844},service_workers='allow')
 ctx.set_default_timeout(15000)
 ctx.set_default_navigation_timeout(20000)
 page=ctx.new_page()
 witness=ctx.new_page()
 cdp=ctx.new_cdp_session(page)
 versions={}
 cdp.on('ServiceWorker.workerVersionUpdated',lambda event:versions.update({v['versionId']:v for v in event['versions']}))
 cdp.send('ServiceWorker.enable')
 observed=None
 page.on('dialog',lambda d:(dialogs.append(d.message),d.accept()))
 page.goto(origin,wait_until='domcontentloaded')
 t0=datetime(2026,1,5,18,tzinfo=timezone.utc)
 page.clock.set_fixed_time(t0)
 page.evaluate("""([focus,key,level,secondary,experience])=>{
 const gym='Salle fictive';d={gym,birthDate:'1984-07-01',strideGymConfirmed:true,strideGoalsConfirmed:true,focus,secondary,preferredFrequency:3,lastDuration:45,level,strideSeriesPreference:'two',strideResistanceExperience:experience,coachScreen:'none',history:[],health:[],photos:[],readiness:[],settings:{}};
 profiles={current:'synthetic',items:{synthetic:{name:'Témoin fictif',data:d}}};
 gyms={[gym]:{present:['bike','press','incline','pec','row','lat','leg','ham','hip','shoulder','tri','curl','pal','dead','calf','cablefly','dbpress','seatedcalf','overheadtri','abduct','kick','highrow','lowrow','legext','lyingham','lateral','rear','triext','adduct','hack','crunch'],absent:[]}};
 show('home');save();programDialog();programSetup();
 }""",[focus,key,level,secondary,experience])
 page.evaluate('manualProgram()')
 page.locator('#pweeks').select_option(str(weeks))
 page.locator('#pfreq').select_option('3')
 page.get_by_role('button',name='Valider',exact=True).click()
 assert page.evaluate("d.program.frequency===3 && d.program.completed===0 && !d.history.length")
 def now_shift(ms):
  page.clock.set_fixed_time(datetime.fromtimestamp(ms/1000,timezone.utc))
 def persisted(p=page):
  return p.evaluate("""k=>JSON.stringify([d.program,d.history,d.active,d.focus,d.secondary,d.gym,
    Array.from(strideSetMemory(k,false,d.active?.gym||d.gym)||[])])""",key)
 def cut():
  global wire_offline
  wire_offline=True
  ctx.set_offline(True)
  probe=origin+'server-cut-'+uuid4().hex
  try:urlopen(probe,timeout=5)
  except OSError:pass
  else:raise AssertionError('local origin is still responding')
  assert page.evaluate("""async u=>{try{await fetch(u,{cache:'no-store'});return false}catch{return true}}""",probe)
 def reconnect():
  global wire_offline
  wire_offline=False
  ctx.set_offline(False)
 def exact(response,want):
  assert response.from_service_worker
  assert hashlib.sha256(response.body()).hexdigest()==want
 def switch_edition(to,sha):
  global root
  reconnect()
  root=to
  page.evaluate("""async()=>await Promise.race([(async()=>{const r=await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'});await r.update()})(),new Promise((_,no)=>setTimeout(()=>no(Error('worker update timed out')),15000))])""")
  before=globals().get('observed')
  for _ in range(160):
   active=[v for v in versions.values() if v['status']=='activated' and v['runningStatus']=='running' and v.get('targetId') and v['scriptURL']==origin+'sw.js']
   if len(active)==1 and (before is None or versions[before]['status']=='redundant'):break
   page.wait_for_timeout(100)
  else:raise AssertionError(versions)
  v=active[0]
  bcdp=b.new_browser_cdp_session()
  sid=bcdp.send('Target.attachToTarget',{'targetId':v['targetId'],'flatten':False})['sessionId']
  replies=[]
  bcdp.on('Target.receivedMessageFromTarget',lambda e:replies.append(json.loads(e['message'])) if e['sessionId']==sid else None)
  bcdp.send('Target.sendMessageToTarget',{'sessionId':sid,'message':json.dumps({'id':1,'method':'Runtime.evaluate','params':{'expression':'C','returnByValue':True}})})
  for _ in range(100):
   if any(x.get('id')==1 for x in replies):break
   page.wait_for_timeout(50)
  x=next(x for x in replies if x.get('id')==1)
  cache_key=x['result']['result']['value']
  bcdp.detach()
  assert cache_key==re.search("const C='([^']+)'",(to/'sw.js').read_text())[1]
  assert page.evaluate("""async k=>{const c=await caches.open(k),r=await c.match('./index.html');
      const bytes=await crypto.subtle.digest('SHA-256',await r.arrayBuffer());
      return [...new Uint8Array(bytes)].map(x=>x.toString(16).padStart(2,'0')).join('');}""",cache_key)==sha
  assert page.evaluate("""async k=>(await caches.keys()).filter(x=>x.startsWith('coach-demo2-')).every(x=>x===k)""",cache_key)
  globals()['observed']=v['versionId']
  if before is not None:
   witness.wait_for_function('navigator.serviceWorker.controller!==window.qaPriorController')
   assert witness.evaluate('typeof strideCycleReviewedPlateau')==('undefined' if to==candidate_dir else 'function')
   print(json.dumps({'readOnlyOldRealm':True,'incoming':cache_key}),flush=True)
  cut()
  keep=persisted()
  exact(page.goto(origin+'?transition='+v['versionId'],wait_until='domcontentloaded'),sha)
  assert persisted()==keep
  exact(witness.goto(origin+'?witness='+v['versionId'],wait_until='domcontentloaded'),sha)
  assert persisted(witness)==keep
  witness.evaluate('window.qaPriorController=navigator.serviceWorker.controller')
  print(json.dumps({'edition':cache_key,'activeSnapshotPreserved':bool(page.evaluate('d.active')),
   'sha256':sha,'previousRedundant':before is not None,'offlineResumeTest':True}),flush=True)
  # Keep the entire cycle offline; reconnect only for the next real worker update.
 switch_edition(stock_dir,expected_stock)
 def complete():
  global exposures
  # Native DOM workout controls; accelerate only the synthetic clock inside
  # this browser call. No direct writes to the state or Journal by the harness.
  done=page.evaluate("""({key,firstNewVenue})=>{
   const Old=Date;let now=Date.now(),observed=[],events=0;
   window.Date=class extends Old{constructor(...a){super(...(a.length?a:[now]));}static now(){return now;}};
   function click(selector){
    const button=document.querySelector(selector);
    if(!button||button.disabled)throw Error('No enabled workout control '+selector);
    button.click();events++;
   }
   try{
    for(let count=0;count<125;count++){
     const a=d.active;
     if(!a||a.i>=a.plan.length)break;
     const k=a.plan[a.i],slot=a.s+1;
     if(a.rest){
      now=Math.max(now,a.rest)+1000;
      click('button[onclick="strideFinishExerciseRest(d.active)"]');
      continue;
     }
     if(document.querySelector('#strideCardioAction')){
      click('#strideCardioAction');
      if(!a.cardioTimer?.end)throw Error('No native cardio timer');
      now=a.cardioTimer.end+1000;
      strideUpdateCardioAction();
      click('#strideCardioAction');
      continue;
     }
     const kg=document.querySelector('#kg'),reps=document.querySelector('#reps'),feel=document.querySelector('#feel');
     if(!kg||!reps||!feel)throw Error('Invalid work-set UI');
     if(firstNewVenue&&!observed.length&&k===key&&!['','0','0.0','0.00'].includes(kg.value))
       throw Error('Charge transférée à un autre poste : '+kg.value);
     const row=a.prescription[k],hint=row.cycleTarget,target=Number(String(row.reps).match(/^\\d+/)?.[0]||10);
     if(hint?.action==='reps_advisory'&&hint.slot===slot&&+reps.value===hint.target)throw Error('Optional advice prefilled');
     if(k===key&&a.s===0)observed.push(row);
     kg.value='20';reps.value=String(target);feel.value='normal';
     click('#strideWorkSetAction');
    }
    if(!d.active||d.active.i!==d.active.plan.length)throw Error('Workout did not reach completion');
    return {now,observed,events};
   }finally{window.Date=Old;}
  }""",{ 'key':key,'firstNewVenue':switch_venue and cycle_no==2 and exposures==0 })
  now_shift(done['now'])
  for row in done['observed']:
   exposures+=1
   trajectory.append({'cycle':cycle_no,'exposure':exposures,'index':i+1,'key':key,'dose':row})
  assert done['events']>0
  page.locator('button[onclick="finish()"]').click(force=True)
  page.get_by_role('button',name='Enregistrer mon bilan').click(force=True)
  page.wait_for_function('!d.active')

 states=[]
 prior_id=None
 initial_history=None
 for i in range(2*weeks*3):
  if i==weeks*3:
   cycle_no=2
   exposures=0
   prior_id=page.evaluate("d.program.id")
   initial_history=page.evaluate("JSON.stringify(d.history)")
   assert page.evaluate('d.program.completed===d.program.total')
   last=page.evaluate('d.history.at(-1).end')
   gap=2
   now_shift(last+gap*86400000)
   page.evaluate("show('journey');programDialog()")
   page.get_by_role('heading',name='Bilan du programme',exact=True).wait_for()
   snapshot=page.evaluate("JSON.stringify([d.program,d.history,d.active,d.focus,d.secondary])")
   plateau=page.locator('[data-stride-cycle-plateau]')
   assert plateau.count()==1,page.locator('#programdialog').inner_text()
   cut()
   snapshot_persisted=persisted()
   plateau.locator('[data-stride-plateau-keep] summary').click()
   assert 'Aucun objectif' in plateau.inner_text()
   assert page.evaluate("JSON.stringify([d.program,d.history,d.active,d.focus,d.secondary])")==snapshot
   exact(page.reload(wait_until='domcontentloaded'),expected_candidate)
   assert persisted()==snapshot_persisted
   page.evaluate("show('journey');programDialog()")
   plateau=page.locator('[data-stride-cycle-plateau]')
   assert plateau.count()==1 and plateau.locator('details[open]').count()==0
   plateau.locator('[data-stride-plateau-try] summary').click()
   assert 'deux nouveaux passages' in plateau.inner_text()
   assert persisted()==snapshot_persisted
   page.get_by_role('button',name='Actualiser ou confirmer mes objectifs',exact=False).click()
   page.get_by_role('button',name='Annuler',exact=True).click()
   assert persisted()==snapshot_persisted
   exact(page.reload(wait_until='domcontentloaded'),expected_candidate)
   assert persisted()==snapshot_persisted
   page.evaluate("show('journey');programDialog()")
   page.get_by_role('button',name='Actualiser ou confirmer mes objectifs',exact=False).click()
   page.get_by_role('button',name='Valider mes objectifs et voir le prochain programme',exact=False).click()
   page.locator('button[onclick="manualProgram()"]').click()
   page.locator('#pweeks').select_option('12')
   page.locator('#pfreq').select_option('2')
   page.get_by_role('button',name='Retour au coach',exact=True).click()
   assert persisted()==snapshot_persisted
   exact(page.reload(wait_until='domcontentloaded'),expected_candidate)
   assert persisted()==snapshot_persisted
   print(json.dumps({'actualReviewedPlateau':key,'unchangedByBothChoices':True,'dismissedGoalsAndManualDraft':True,
    'fullClosuresInFirstCycle':weeks*3,'historicalLoadsPreserved':True,'reviewWorkedOffline':True}),flush=True)
   # Only venue/equipment fixtures change here, never the existing journal.
   if switch_venue:
    page.evaluate("""()=>{const p=gyms[d.gym];d.gym='Autre salle fictive';gyms[d.gym]={present:[...p.present],absent:[]};save()}""")
   page.evaluate("show('journey');programDialog()")
   page.get_by_role('heading',name='Bilan du programme',exact=True).wait_for()
   if switch_venue:assert page.locator('[data-stride-cycle-plateau]').count()==0
   page.get_by_role('button',name='Actualiser ou confirmer mes objectifs',exact=False).click()
   page.get_by_role('button',name='Valider mes objectifs et voir le prochain programme',exact=False).click()
   page.locator('button[onclick="manualProgram()"]').click()
   page.locator('#pweeks').select_option(str(weeks))
   page.locator('#pfreq').select_option('3')
   page.get_by_role('button',name='Valider',exact=True).click()
   assert page.evaluate("id=>d.program.id!==id&&d.program.completed===0&&d.programHistory.at(-1).id===id&&d.strideReviewedCycleId===id",prior_id)
   assert page.evaluate("JSON.stringify(d.history)")==initial_history
   renew=page.evaluate('d.program.started')
  # 18 idle days before a later slot of each cycle, with remaining dates shifted.
  pos=i%(weeks*3)
  gap_slot=999
  ordinary_day=pos//3*7+[0,2,4][pos%3]+(18 if pos>=gap_slot else 0)
  if i>=weeks*3:
   now_shift(renew+ordinary_day*86400000)
  day=ordinary_day
  if i<weeks*3: page.clock.set_fixed_time(t0+timedelta(days=day))
  before=page.evaluate('JSON.stringify([d.program,d.history,d.active])')
  page.evaluate("show('journey')")
  page.locator('button[onclick="strideUpcomingSession()"]').click()
  dlg=page.locator('#strideUpcomingSession[open]');dlg.wait_for()
  assert before==page.evaluate('JSON.stringify([d.program,d.history,d.active])')
  desired=page.evaluate("""()=>{
   const p=d.program, minutes=strideRouteTarget(), advised=strideRouteProgramAt(p,p.completed,minutes);
   const usual=strideQaOrdinaryChoice(advised,minutes,p);
   return usual?strideRouteOrdered(usual,strideRouteProgramKey(p,minutes),strideRouteFull(usual)):advised;
   }""")
  titles=page.evaluate("plan=>plan.map(k=>strideGuidedTextStep(k)?E[k][0]:strideRouteExerciseName(k))",desired['plan'])
  assert dlg.locator('.stride-route-preview-row .journey-step b').all_inner_texts()==titles
  hint=dlg.locator('[data-stride-renewal-anchor]')
  mode=hint.get_attribute('data-stride-renewal-anchor') if hint.count() else None
  if mode:
   assert i>=weeks*3 and page.evaluate("d.program.completed<d.program.frequency")
   assert 'REPÈRE DU CYCLE PRÉCÉDENT' in hint.inner_text()
   assert 'charge' in hint.inner_text() and 'kg' not in hint.inner_text()
   states.append(mode)
  intents={v['cycleIntent'] for v in desired['details'].values() if v.get('cycleIntent')}
  if intents:
   assert len(intents)==1 and next(iter(intents)) in dlg.inner_text(),(i+1,intents,dlg.inner_text())
  dlg.evaluate('(x)=>x.close()')
  page.evaluate("show('home')")
  page.get_by_role('button',name='C’est parti',exact=False).first.click()
  if page.locator('[data-stride-ordinary-launch]').count():page.locator('[data-stride-ordinary-launch]').click()
  page.wait_for_function('!!d.active')
  seen=page.evaluate("()=>({plan:d.active.plan,details:d.active.prescription})")
  assert desired['plan']==seen['plan'] and desired['details']==seen['details'],(i+1,desired['plan'],seen['plan'])
  if i==10 or i==weeks*6-1:
   switch_edition(candidate_dir if i==10 else stock_dir,expected_candidate if i==10 else expected_stock)
   page.get_by_role('button',name='Reprendre',exact=False).first.click()
   assert seen==page.evaluate("()=>({plan:d.active.plan,details:d.active.prescription})")
  row=seen['details'].get(key)
  positive=(row or {}).get('cycleTarget',{}).get('action')=='reps_advisory'
  if pos==gap_slot: assert not positive,('stale proof',key,i+1,row)
  if cycle_no==2 and exposures<2:
   assert not positive, ('old-cycle carry-over',key,i+1,row)
  if i==weeks*3 or positive and not negatives_done:
   # Reload the real active session while its prescription is already saved.
   prior_snapshot=page.evaluate("JSON.stringify([d.active,d.history,d.program])")
   page.reload(wait_until='domcontentloaded')
   page.wait_for_function('!!d.active')
   page.get_by_role('button',name='Reprendre',exact=False).first.click()
   assert seen==page.evaluate("()=>({plan:d.active.plan,details:d.active.prescription})"),'session active changed on reload'
   assert page.evaluate("JSON.stringify([d.active.plan,d.active.prescription,d.active.logs,d.program,d.history])")==page.evaluate("""serialized=>{const [a,h,p]=JSON.parse(serialized);return JSON.stringify([a.plan,a.prescription,a.logs,p,h])}""",prior_snapshot)
  if positive and not negatives_done:
   assert expect_advice and row['cycleTarget']['slot']==2,row
   print(json.dumps({'native_optional':True,'key':key,'session':i+1,'dose':row}),flush=True)
   negatives_done=True
  complete()
  assert page.evaluate("d.program.completed===d.history.filter(h=>h.programId===d.program.id).length && d.history.at(-1).closureKind==='finished'")
  if i>=weeks*3:
   assert page.evaluate("id=>JSON.stringify(d.history.filter(h=>h.programId===id))",prior_id)==initial_history
  prior=page.evaluate("d.history.at(-1)")
  targets={k:v['cycleTarget'] for k,v in seen['details'].items() if 'cycleTarget' in v}
  progressions=sum(t['action'] in ('load','reps','reps_advisory') for t in targets.values())
  if intents:
   assert progressions<=2
   if 'Construction sur un repère' in intents: assert progressions<=1
   if intents.intersection({'Repères de départ','Consolidation du cycle'}): assert progressions==0
  cases.append(targets)
  page.evaluate("show('history');sessionDetail(d.history.length-1)")
  assert page.locator('.journal-target').count()>0
  clean={k:{field:v for field,v in row.items() if field not in ('cycleTarget','cycleIntent')} for k,row in seen['details'].items()}
  ledger=[[z.get(k) for k in ('k','kg','loadKind','reps','feel','setNumber','status','durationSeconds','gym')] for z in prior['logs']]
  print(json.dumps({'scenario':scenario,'cycle':cycle_no,'session':i+1,'kind':desired['kind'],'plan':seen['plan'],'dose':clean,'targets':targets,'sets':len(prior['logs']),'ledger':ledger}),flush=True)
 assert len(cases)==weeks*6
 counts=[sum(row.get(key,{}).get('action')=='reps_advisory' for row in cases[i*weeks*3:(i+1)*weeks*3]) for i in range(2)]
 print(json.dumps({'numbered_targets':counts,'key':key,'exposures':[sum(x['cycle']==i for x in trajectory) for i in (1,2)],'switch_venue':switch_venue}),flush=True)
 assert not any(counts)
 assert all(any(z['cycle']==i for z in trajectory) for i in (1,2)),trajectory
 assert expect_advice==False and refused>0
 print(json.dumps({'refusedByServer':refused,'successfulClosures':len(cases),'completedCycles':2}),flush=True)
 b.close()
srv.shutdown()

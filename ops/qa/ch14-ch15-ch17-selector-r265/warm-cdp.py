"""Synthetic isolated native end-to-end r265 fixture. The calendar is simulated; UI and saves are native."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from datetime import datetime,timezone,timedelta
import threading,sys,json,hashlib,os,re,socket
from urllib.request import urlopen
from uuid import uuid4
root=Path(sys.argv[1]).resolve(); weeks=int(sys.argv[2]); trial=sys.argv[3]
warm=len(sys.argv)>4
stock=Path(sys.argv[4]).resolve() if warm else root
activeRoot=stock; cut=False; networkFailed=0
assert weeks in [8,12]
focus,secondary,mode,lt,level,experience,sportfreq,freq='strength',[],'gym',90,'advanced','experienced',0,4
weekdays=[1,2,4,6]
name={1:'lundi',2:'mardi',4:'jeudi',6:'samedi'}
class Handler(SimpleHTTPRequestHandler):
 def __init__(self,*a,**kw):super().__init__(*a,directory=str(activeRoot),**kw)
 def end_headers(self):
  self.send_header('Cache-Control','no-store');super().end_headers()
 def do_GET(self):
  global networkFailed
  if cut:
   networkFailed+=1;self.connection.shutdown(socket.SHUT_RDWR);self.connection.close();return
  if 'If-Modified-Since' in self.headers:del self.headers['If-Modified-Since']
  super().do_GET()
 def log_message(self,*a):pass
srv=ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=srv.serve_forever,daemon=True).start()
origin=f'http://127.0.0.1:{srv.server_port}/'
t0=datetime(2026,1,5,18,tzinfo=timezone.utc)
rest='button[onclick="strideFinishExerciseRest(d.active)"]'
def date(page,day):page.clock.set_fixed_time(t0+timedelta(days=day))
def advance(page,ms):page.clock.set_fixed_time(datetime.fromtimestamp(ms/1000,timezone.utc))
def identity(page):return page.evaluate('JSON.stringify([d.program.id,d.program.focus,d.program.secondary,d.program.frequency,d.program.weeks])')
def history(page):return page.evaluate('JSON.stringify(d.history)')
def prep(page,owner='synthetic',first=True):
 if first:
  page.on('dialog',lambda dialog:dialog.accept())
  page.goto(origin,wait_until='domcontentloaded')
 date(page,0)
 page.evaluate("""({mode,lt,experience,level,owner,first})=>{
 d={gym:mode==='gym'?'QA':strideHome,birthDate:'1994-07-01',strideGymConfirmed:true,strideGoalsConfirmed:false,
  strideHomeGear:['light','box'].includes(mode)?{items:['mat','dumbbells','bench','kettlebell',...(mode==='box'?['box']:[])],details:{dumbbells:[5],kettlebell:[6]}}:mode==='band'?{items:['mat','bands'],details:{}}:mode==='dbonly'?{items:['mat','dumbbells'],details:{dumbbells:[5]}}:mode==='trx'?{items:['mat','trx'],details:{}}:mode==='mat'?{items:['mat'],details:{}}:{items:[],details:{}},
  homeMode:'classic',lastDuration:lt,level:level,strideResistanceExperience:experience,coachScreen:'none',history:[],health:[],photos:[],readiness:[],settings:{}};
 profiles={current:owner,items:{...(first?{}:profiles.items),[owner]:{name:'Témoin fictif '+owner,data:d}}};gyms=mode==='gym'?{QA:{present:Object.keys(E).filter(k=>!k.startsWith('strideVid_')),absent:[]}}:{}; show('home');save();goalEditor(true);
 }""",{'mode':mode,'lt':lt,'experience':experience,'level':level,'owner':owner,'first':first})
 dlg=page.locator('#goaldialog[open]');dlg.wait_for()
 for sel,value in [('#focus',focus),('#level',level),('#preferredfreq',str(freq)),('#sportfreq',str(sportfreq))]:
  dlg.locator(sel).select_option(value)
 words=[name[i] for i in weekdays]
 text='Je veux progresser en force. Je peux m’entraîner '+', '.join(words[:-1])+' et '+words[-1]+'.'
 dlg.locator('#goaltext').fill(text)
 dlg.locator('#aibutton').click()
 choice=dlg.locator('[data-stride-days-draft] button');choice.wait_for();choice.click()
 assert json.loads(dlg.get_attribute('data-stride-weekdays'))==weekdays
 dlg.locator('#focus').select_option(focus)
 # The local goal text may have inferred another focus, then its native options
 # are deliberately replaced by the user’s separately chosen exact goals.
 for remove in dlg.locator('#secondaryList button').all():remove.click()
 for value in secondary:dlg.locator('#secondaryPicker').select_option(value)
 if sportfreq:dlg.locator('#sports').fill('Handball et course à pied')
 pick=dlg.locator('#strideIntakeDuration')
 if pick.count() and pick.is_visible():pick.select_option(str(lt))
 dlg.locator('button[onclick="saveGoals()"]').click()
 page.wait_for_function('!!d.program')
 if page.locator('#duration').input_value()!=str(lt):page.locator('#duration').select_option(str(lt))
 if page.evaluate('d.program.weeks')!=weeks:
  page.evaluate("show('journey');programDialog();manualProgram()")
  page.locator('#pweeks').select_option(str(weeks))
  page.locator('#pfreq').select_option('4')
  page.locator('button[onclick="confirmProgram()"]').click()
 assert page.evaluate('d.program.weeks')==weeks
 assert page.evaluate("""({focus,secondary,sportfreq,level,freq})=>
  d.program.focus===focus && JSON.stringify(d.program.secondary)===JSON.stringify(secondary) &&
  d.program.frequency===freq && d.program.completed===0 && d.program.sportFrequency===sportfreq && d.level===level""",{'focus':focus,'secondary':secondary,'sportfreq':sportfreq,'level':level,'freq':freq})
def add_fatigue(page):
 page.evaluate('readinessDialog(false)')
 pane=page.locator('#readydialog[open]')
 pane.locator('#readyenergy').select_option('low')
 pane.locator('#readystress').select_option('high')
 pane.locator('#readysymptoms').select_option('no')
 pane.get_by_role('button',name='Enregistrer',exact=True).click()
 assert page.evaluate("readinessState().level==='low'")
def planned(page,idx):
 p=datetime.fromisoformat('2026-01-05T18:00:00+00:00')
 before=page.evaluate('JSON.stringify([d.program,d.history,d.active])')
 page.evaluate("show('journey')")
 page.locator('button[onclick="strideUpcomingSession()"]').click()
 dlg=page.locator('#strideUpcomingSession[open]');dlg.wait_for()
 assert before==page.evaluate('JSON.stringify([d.program,d.history,d.active])')
 target=page.evaluate('strideRouteTarget()')
 displayed=dlg.locator('.stride-route-preview-row').all_inner_texts()
 gap=dlg.locator('[data-stride-home-role-gap]').all_inner_texts()
 warnings=dlg.locator('p').all_inner_texts()
 warnings=[s for s in warnings if re.search(r'tirage|direct|inventaire|estim',s,re.I)][:14]
 desired=page.evaluate("""n=>{const p=d.program;const raw=strideRouteProgramAt(p,p.completed,n);const ordinary=strideQaOrdinaryChoice(raw,n,p);const v=ordinary?strideRouteOrdered(ordinary,strideRouteProgramKey(p,n),strideRouteFull(ordinary)):raw;return {plan:v.plan,details:v.details,rawPlan:raw.plan,ordinary:!!ordinary,estimate:strideEstimateTarget(v,n).planned};}""",target)
 dlg.evaluate('(x)=>x.close()')
 page.evaluate("show('home')")
 launch_target=page.locator('#duration').input_value()
 date_view=page.evaluate('localDay(Date.now())')
 assert int(launch_target)==target==lt,(launch_target,target,lt)
 page.get_by_role('button',name='C’est parti',exact=False).first.click()
 advisory=None
 if not page.evaluate('!!d.active'):
  page.wait_for_function("!!d.active || !!document.querySelector('dialog[open]')")
  if not page.evaluate('!!d.active'):
   dlg=page.locator('dialog[open]').last
   advisory=dlg.inner_text()
   actions=dlg.locator('button').all_inner_texts()
   print('RECOVERY',advisory,actions,flush=True)
   choices=dlg.locator('[data-stride-ordinary-launch]')
   if not choices.count():choices=dlg.get_by_role('button',name=re.compile('maintenir ma séance|séance habituelle|séance normale|séance prévue|continuer quand même|démarrer le renforcement adapté',re.I))
   assert choices.count(),(idx,advisory,actions)
   choices.first.click()
 page.wait_for_function('!!d.active')
 seen=page.evaluate("""()=>({plan:d.active.plan,details:d.active.prescription,gym:gymName(),coach:d.active.coachRevision,pt:cyclePhase(d.program,d.program.completed),unsafe:d.active.plan.filter(k=>!safeAvailable(k)),roles:Object.fromEntries(d.active.plan.map(k=>[k,muscleFor(k)]))})""")
 seen['preview']={'plan':desired['plan'],'rawPlan':desired['rawPlan'],'displayed':displayed,'ordinary':desired['ordinary'],'exact':desired['plan']==seen['plan'] and desired['details']==seen['details']}
 print(json.dumps({'observation':'preview','i':page.evaluate('d.program.completed'),'venue':seen['gym'],'target':target,'actual':seen['plan'],'preview':seen['preview'],'recovery':advisory},ensure_ascii=False),flush=True)
 assert not seen['unsafe'],seen
 seen['day']=date_view
 seen['advisory']=advisory;seen['gap']=gap;seen['warnings']=warnings;seen['estimate']=desired['estimate']
 return seen
def snapshot(page):
 return page.evaluate("""()=>JSON.stringify([d.program,d.active,d.history,d.lastDuration,d.strideHomeGear,
   Object.fromEntries(['dbpress','dbrow','glutebridge','strideSquat'].map(k=>[k,Array.from(strideSetMemory(k,false,gymName())||[])]))])""")
def resume(page):page.get_by_role('button',name=re.compile(r'^Reprendre\s*→$')).click()
def batch(page,stop_after_set=False):
 out=page.evaluate("""({mode,stop})=>{
  const Clock=Date;let now=Date.now(),sets=0,before={};
  window.Date=class extends Clock{constructor(...args){super(...(args.length?args:[now]));}static now(){return now;}};
  function click(el){if(!el||el.disabled)throw Error('Native control unavailable');el.click();}
  try{
   for(let n=0;n<130;n++){
    const a=d.active;
    if(a.i>=a.plan.length)break;
    const recover=document.querySelector('button[onclick="strideFinishExerciseRest(d.active)"]');
    if(recover){now=Math.max(now,a.rest||now)+1000;click(recover);continue;}
    const timer=document.getElementById('strideCardioAction');
    if(timer){click(timer);now=a.cardioTimer.end+1000;strideUpdateCardioAction();click(document.getElementById('strideCardioAction'));continue;}
    const k=a.plan[a.i],kg=document.getElementById('kg'),rep=document.getElementById('reps'),feel=document.getElementById('feel');
    if(!kg||!rep)throw Error('Native fields unavailable: '+k);
    if(!a.s)before[k]=kg.value;
    const role=a.prescription[k].strideForceRole;const load=role==='force'?24:20;
    kg.value=String(load);
    const nums=[...String(a.prescription[k].reps||'').matchAll(/\\d+/g)].map(Number);
    rep.value=String(nums.length?Math.min(20,Math.max(...nums)):10);
    if(feel)feel.value='easy';
    click(document.getElementById('strideWorkSetAction'));sets++;
    if(stop)break;
   }
   const finished=d.active.i>=d.active.plan.length;
   if(!stop&&!finished||stop&&!sets)throw Error('Native actions incomplete, '+sets+' sets');
   return {now,sets,before,finished};
  }finally{window.Date=Clock;}
 }""",{'mode':mode,'stop':stop_after_set})
 advance(page,out['now'])
 return out
def finish(page,feedback='medium'):
 page.locator('button[onclick="finish()"]').click(force=True)
 page.locator('#fd').select_option('easy');page.locator('#ff').select_option(feedback)
 page.get_by_role('button',name='Enregistrer mon bilan').click(force=True)
 page.wait_for_function('!d.active')
 
def bridge(page,ctx,dst,stage):
 global activeRoot,cut
 before=page.evaluate('JSON.stringify([d.program,d.history,d.active])')
 activeRoot=dst
 cut=False;ctx.set_offline(False)
 key=re.search(r"const C='([^']+)'",(dst/'sw.js').read_text())[1]
 print('WARM_UPDATE_REQUEST',stage,key,flush=True)
 old=[v for v in versions.values() if v['status']=='activated' and v['scriptURL']==origin+'sw.js']
 assert len(old)==1 and old[0].get('targetId'),old
 previous=old[0]['versionId']
 page.evaluate("""async()=>{const r=await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'});await r.update()}""")
 for _ in range(200):
  active=[v for v in versions.values() if v['status']=='activated' and v['runningStatus']=='running' and v['scriptURL']==origin+'sw.js']
  if len(active)==1 and versions[previous]['status']=='redundant' and active[0].get('targetId'):break
  page.wait_for_timeout(100)
 else:raise AssertionError(versions)
 assert page.evaluate("async key=>(await caches.keys()).includes(key)",key)
 print('WARM_ACTIVE_WORKER',stage,active[0]['versionId'],'previous',versions[previous]['status'],flush=True)
 cut=True;ctx.set_offline(True)
 try:
  probe=origin+'bridge-not-cached-'+uuid4().hex
  try:urlopen(probe,timeout=3)
  except OSError:pass
  else:raise AssertionError('origin answered')
  assert page.evaluate("""async url=>{try{await fetch(url,{cache:'no-store'});return false}catch(e){return true}}""",probe)
  result=page.goto(origin+'?warm-proof='+stage,wait_until='domcontentloaded')
  assert result.from_service_worker and result.body()==(dst/'index.html').read_bytes()
  assert page.evaluate('JSON.stringify([d.program,d.history,d.active])')==before
  modules=['stride-coach-force.js','coach-salle-exercise-variation.js']
  for f in modules:
   digest=page.evaluate("""async file=>{
    const src=[...document.scripts].find(x=>x.src.includes('/'+file))?.src;
    if(!src)return null;
    const res=await caches.match(src);
    if(!res)return null;
    const arr=await crypto.subtle.digest('SHA-256',await res.arrayBuffer());
    return Array.from(new Uint8Array(arr)).map(v=>v.toString(16).padStart(2,'0')).join('');
   }""",f)
   assert digest==hashlib.sha256((dst/f).read_bytes()).hexdigest(),(stage,f,digest)
  print('WARM_ACTUAL',stage,key,hashlib.sha256(result.body()).hexdigest(),flush=True)
 finally:
  cut=False;ctx.set_offline(False)

try:
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path=os.environ['STRIDE_CHROMIUM'],args=['--no-sandbox','--no-proxy-server','--disable-dev-shm-usage','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
  ctx=b.new_context(timezone_id='Europe/Paris',viewport={'width':390,'height':844},service_workers='allow')
  page=ctx.new_page();page.set_default_timeout(10000)
  errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  cdp=ctx.new_cdp_session(page);versions={}
  def update(event):
   for v in event['versions']:versions[v['versionId']]=v
  cdp.on('ServiceWorker.workerVersionUpdated',update)
  cdp.send('ServiceWorker.enable')
  print('WARM_NATIVE_BEFORE_PROFILE',flush=True)
  prep(page)
  page.wait_for_function('!!navigator.serviceWorker.controller',timeout=15000)
  if warm:bridge(page,ctx,root,'stock-to-junction')
  program_id=identity(page)
  calendar=page.evaluate('d.program.strideWeekdays')
  print('PROGRAM',weeks,trial,calendar,page.evaluate('weekKinds(d.program)'),flush=True)
  assert calendar==weekdays
  rows=[];pause_at=None
  for i in range(weeks*4):
   day=(i//4)*7+[0,1,3,5][i%4]+(17 if pause_at is not None else 0)
   date(page,day)
   if trial=='adapter' and i in (16,20,24):
    trace=page.evaluate("""()=>{
     const raw=forcePilot, tried=[];let marker;
     window.forcePilot={...raw,decideFromHistory(input){
      const result=raw.decideFromHistory(input), evidence=raw.historyEvidence(input);
      tried.push({key:input.stationKey,slot:input.plan.slot,proof:evidence,result});return result;
     },followsRotation(input){const value=raw.followsRotation(input);tried.push({rotation:value});return value}};
     try{
      const p=d.program,now=Date.now(), spec=strideRouteProgramAt(p,p.completed,90);
      const ordinary=strideQaOrdinaryChoice(spec,90,p);
      const native=(p,k)=>forcePilot.historyEvidence({history:d.history,plan:{programId:p.id,venue:gymName(),now},stationKey:k,dayKey:localDay,healthSignal:strideHistoryHealthSignal}).map(x=>({slot:x.slot,reps:x.reps,series:x.series,finished:x.finished,healthClear:x.healthClear,reachedTop:x.reachedTop}));
      marker={current:spec.kind,rawReason:spec.reason,base:ordinary?.plan,anchor:Object.fromEntries(['press','row','lat'].map(k=>[k,[ordinary?.details[k]?.reps,native(p,k)]])),roles:Object.fromEntries(['press','row','lat'].map(k=>[k,spec.details[k]])),pilot:window.__strideForcePilot,
       guards:{fatigue:hardFatigue(now),readiness:readinessState(now).factor,external:externalExposure(now).muscles.size,
        health:strideRecentHealthSignal(now),coach:d.coachScreen,level:d.level,event:eventContext(p,now).stage}};
     }finally{window.forcePilot=raw;}
     return {marker,tried};
    }""")
    print('NATIVE_GATE',i,json.dumps(trace,ensure_ascii=False),flush=True)
   seen=planned(page,i)
   roles={k:[v.get('strideForceRole'),v['reps']] for k,v in seen['details'].items() if v.get('strideForceRole')}
   before=history(page)
   if warm and i==18:
    assert roles and roles['press'][0]=='technique'
    bridge(page,ctx,stock,'junction-to-stock-active')
    assert page.evaluate("d.active.originalPrescription.press.strideForceRole==='technique'")
    bridge(page,ctx,root,'stock-to-junction-active')
    resume(page)
   elif trial=='adapter' and i==18:
    cut=True;ctx.set_offline(True)
    try:
     probe=origin+'not-preloaded-'+uuid4().hex
     try:urlopen(probe,timeout=5)
     except OSError:pass
     else:raise AssertionError('origin is serving after circuit break')
     state=page.evaluate('JSON.stringify([d.program,d.history,d.active])')
     saved_index=(root/'index.html').read_bytes()
     response=page.reload(wait_until='domcontentloaded')
     assert response.from_service_worker and response.body()==saved_index
     response2=page.evaluate("""async()=>{const src=[...document.scripts].find(x=>x.src.includes('/stride-coach-force.js'))?.src;const r=src?await caches.match(src):null;if(!r)throw Error('Force module missing from cache: '+src);return await r.text()}""")
     assert hashlib.sha256(response2.encode()).hexdigest()=='cf91dc3dfa9a2dff823593b944a61f212a91494c60a807134c408941059204ac'
     assert page.evaluate('JSON.stringify([d.program,d.history,d.active])')==state
     assert page.evaluate("!!d.active && Object.values(d.active.prescription).some(x=>x.strideForceRole==='technique')")
     resume(page)
     assert networkFailed>0
     print('NATIVE_COLD_TECHNIQUE',networkFailed,hashlib.sha256(saved_index).hexdigest(),flush=True)
    finally:
     cut=False;ctx.set_offline(False)
   loaded=batch(page)
   assert history(page)==before
   if pause_at is not None and i==pause_at+1:
    assert not roles
    for k in {k for r in rows for k in r['roles']}:
     if k in seen['details']:
      assert loaded['before'].get(k) not in ('24','20'),(k,loaded)
   bad=trial=='pause' and len([r for r in rows if r['roles']])>=3 and any(v[0]=='technique' for v in roles.values()) and pause_at is None
   finish(page,'high' if bad else 'medium')
   if warm and i==18:
    assert page.evaluate("d.program.completed===19&&d.history.length===19&&d.history.at(-1).originalPrescription.press.strideForceRole==='technique'")
    assert page.evaluate("JSON.stringify(d.history.slice(0,-1))")==before
    assert not errors,errors
    print('WARM NATIVE TECHNIQUE: one real closure, prior 18 entries identical',flush=True)
    b.close()
    break
   if bad:pause_at=i+1
   assert page.evaluate('d.program.completed')==i+1
   assert page.evaluate('d.history.length')==i+1
   assert identity(page)==program_id
   last=page.evaluate("""()=>{const x=d.history.at(-1);return {gym:x.gym,kind:x.sessionKind,feedback:x.feedback.fatigue,roles:Object.fromEntries(Object.entries(x.originalPrescription).filter(([_,v])=>v.strideForceRole).map(([k,v])=>[k,v.strideForceRole])),logs:x.logs.length}}""")
   assert last['feedback']==('high' if bad else 'medium')
   assert last['roles']=={k:v[0] for k,v in roles.items()}
   row={'i':i,'day':day,'roles':roles,'memory':{k:loaded['before'].get(k) for k in ('press','row','lat')},'saved':last,'advisory':bool(seen['advisory'])}
   print('TRUE_CLOSURE',json.dumps(row,ensure_ascii=False),flush=True);rows.append(row)
  if not warm:
   journal=history(page);page.evaluate("show('journey');programDialog()")
   assert 'Bilan du programme' in page.locator('#programdialog[open]').inner_text()
   assert history(page)==journal and not errors,errors
   positives=[r for r in rows if r['roles']]
   if trial=='control':assert not positives,positives
   if trial in ('adapter','pause'):
    order=[v[0] for r in positives for k,v in r['roles'].items()]
    assert order==['force','technique']*(3 if weeks==8 else 2),order
    assert all(set(r['roles'])=={'press'} for r in positives)
    assert any(r['saved']['feedback']=='high' for r in positives)==(weeks==12)
    if weeks==12:assert pause_at is not None and rows[pause_at+1]['memory']['press']=='0'
    if not positives:
     print('HOLD_NATIVE_ADMISSION: no eligible Force role from an untouched native cycle',flush=True)
    else:
     assert any(v[0]=='force' and v[1]=='5–7' for r in positives for v in r['roles'].values())
     if not any(v[0]=='technique' for r in positives for v in r['roles'].values()):print('HOLD_NATIVE_TECHNIQUE: Force found, but no native technical exposure',flush=True)
   print('NATIVE_SUMMARY',json.dumps({'trial':trial,'w':weeks,'closures':len(rows),'alternated':positives,'pauseAt':pause_at},ensure_ascii=False),flush=True)
   b.close()
finally:srv.shutdown()

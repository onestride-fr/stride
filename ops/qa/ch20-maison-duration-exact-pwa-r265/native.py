"""Synthetic isolated native end-to-end r265 fixture. The calendar is simulated; UI and saves are native."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from datetime import datetime,timezone,timedelta
import threading,sys,json,hashlib,os,re,socket
from urllib.request import urlopen
from uuid import uuid4
stock,candidate=map(lambda p:Path(p).resolve(),sys.argv[1:3]); root=stock; scenario=sys.argv[3]; requested=int(sys.argv[4]); origin_mode=sys.argv[5] if len(sys.argv)>5 else 'stock-origin'
stocksha='2b5ecd98cf51b7fefcb53152f783cde53284d72a5466866564745a4e2151ba6a'
candidatesha='5af7c4333f28871a57ecac07f96e5e0e4f2a091a4e79c9d612bc29554a20d8a9'
for edition,h in [(stock,stocksha),(candidate,candidatesha)]:assert hashlib.sha256((edition/'index.html').read_bytes()).hexdigest()==h
activeRoot=root; cut=False; networkFailed=0
configs={
 'glutes-upper3-mat':('glutes',['upper'],'mat',60,'regular','new',2,3),
 'legs-upper2-body':('legs',['upper'],'body',60,'beginner','new',2,2),
 'upper-glutes3-light':('upper',['glutes'],'light',60,'beginner','new',2,3),
 'chest-back2-light':('chest',['back'],'light',60,'regular','new',2,2),
 'back-chest3-band':('back',['chest'],'band',60,'regular','returning',2,3),
 'chest-back4-light':('chest',['back'],'light',60,'beginner','new',2,4),
 'legs-glutes4-body':('legs',['glutes'],'body',60,'regular','new',2,4),
 'gym3-witness':('glutes',['upper'],'gym',60,'regular','new',2,3),
}
focus,secondary,mode,lt,level,experience,sportfreq,freq=configs[scenario]
lt=requested
weekdays={2:[1,4],3:[1,2,5],4:[1,2,4,6]}[freq]
name={1:'lundi',2:'mardi',4:'jeudi',5:'vendredi',6:'samedi'}
schedule=[str(i)+' '+name[i] for i in weekdays]
A='Maison';B='Maison'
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
 profiles={current:owner,items:{...(first?{}:profiles.items),[owner]:{name:'Témoin fictif '+owner,data:d}}};gyms=mode==='gym'?{QA:{present:['press','row','leg','lat','ham','hip','shoulder','curl','legext'],absent:[]}}:{}; show('home');save();goalEditor(true);
 }""",{'mode':mode,'lt':lt,'experience':experience,'level':level,'owner':owner,'first':first})
 dlg=page.locator('#goaldialog[open]');dlg.wait_for()
 for sel,value in [('#focus',focus),('#level',level),('#preferredfreq',str(freq)),('#sportfreq',str(sportfreq))]:
  dlg.locator(sel).select_option(value)
 words=[name[i] for i in weekdays]
 text='Je veux renforcer mes fessiers. Je peux m’entraîner '+', '.join(words[:-1])+' et '+words[-1]+'.'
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
    const load=mode!=='light'||k.startsWith('stride')||['glutebridge','pushup','pushupknee','bird','stepup'].includes(k)?0:5;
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
def finish(page):
 page.locator('button[onclick="finish()"]').click(force=True)
 page.locator('#fd').select_option('easy');page.locator('#ff').select_option('low')
 page.get_by_role('button',name='Enregistrer mon bilan').click(force=True)
 page.wait_for_function('!d.active')
try:
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path=os.environ['STRIDE_CHROMIUM'],args=['--no-sandbox','--no-proxy-server','--disable-dev-shm-usage','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
  ctx=b.new_context(timezone_id='Europe/Paris',viewport={'width':390,'height':844},service_workers='allow')
  ctx.set_default_timeout(15000);ctx.set_default_navigation_timeout(25000)
  page=ctx.new_page();witness=ctx.new_page();errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.on('dialog',lambda d:d.accept())
  page.goto(origin,wait_until='domcontentloaded')
  cdp=ctx.new_cdp_session(page);versions={}
  cdp.on('ServiceWorker.workerVersionUpdated',lambda e:versions.update({v['versionId']:v for v in e['versions']}))
  cdp.send('ServiceWorker.enable')
  prev=None
  def exact(response,digest):
   assert response.from_service_worker
   assert hashlib.sha256(response.body()).hexdigest()==digest
  def cold():
   global cut
   cut=True;ctx.set_offline(True)
   probe=origin+'not-preloaded-'+uuid4().hex
   try:urlopen(probe,timeout=5)
   except OSError:pass
   else:raise AssertionError('Origin is still serving new requests')
   assert page.evaluate("""async url=>{try{await fetch(url,{cache:'no-store'});return false}catch{return true}}""",probe)
  def switch(to,digest):
   global activeRoot,cut,prev
   state=snapshot(page);activeRoot=to;cut=False;ctx.set_offline(False)
   page.evaluate("""async()=>await Promise.race([(async()=>{const r=await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'});await r.update()})(),new Promise((_,j)=>setTimeout(()=>j(Error('worker update timeout')),15000))])""")
   for _ in range(220):
    seen=[v for v in versions.values() if v['status']=='activated' and v['runningStatus']=='running' and v.get('targetId') and v['scriptURL']==origin+'sw.js']
    if len(seen)==1 and (prev is None or versions[prev]['status']=='redundant'):break
    page.wait_for_timeout(100)
   else:raise AssertionError(versions)
   v=seen[0];browserCDP=b.new_browser_cdp_session()
   sid=browserCDP.send('Target.attachToTarget',{'targetId':v['targetId'],'flatten':False})['sessionId']
   replies=[]
   browserCDP.on('Target.receivedMessageFromTarget',lambda e:replies.append(json.loads(e['message'])) if e['sessionId']==sid else None)
   browserCDP.send('Target.sendMessageToTarget',{'sessionId':sid,'message':json.dumps({'id':1,'method':'Runtime.evaluate','params':{'expression':'C','returnByValue':True}})})
   for _ in range(100):
    if any(x.get('id')==1 for x in replies):break
    page.wait_for_timeout(50)
   cache=next(x for x in replies if x.get('id')==1)['result']['result']['value']
   browserCDP.detach()
   assert cache==re.search("const C='([^']+)'",(to/'sw.js').read_text())[1]
   verify=page.evaluate("""async key=>{
    const c=await caches.open(key),r=await c.match('./index.html'),d=await crypto.subtle.digest('SHA-256',await r.arrayBuffer());
    return {hex:[...new Uint8Array(d)].map(x=>x.toString(16).padStart(2,'0')).join(''),old:(await caches.keys()).filter(x=>x.startsWith('coach-demo2-')&&x!==key)};
   }""",cache)
   assert verify=={'hex':digest,'old':[]},verify
   if prev is not None:
    witness.wait_for_function('navigator.serviceWorker.controller!==window.qaPreviouslyControlled')
    # Older tab is read only: its loaded source is still from its own edition.
    assert witness.evaluate("typeof strideHomeUseAthleteEvidence")==('undefined' if to==candidate else 'function')
   assert snapshot(page)==state
   cold()
   exact(page.goto(origin+'?exact='+v['versionId'],wait_until='domcontentloaded'),digest)
   assert snapshot(page)==state
   exact(witness.goto(origin+'?witness='+v['versionId'],wait_until='domcontentloaded'),digest)
   assert snapshot(witness)==state
   assert page.evaluate("typeof strideHomeUseAthleteEvidence")==('function' if to==candidate else 'undefined')
   witness.evaluate('window.qaPreviouslyControlled=navigator.serviceWorker.controller')
   print(json.dumps({'transition':v['versionId'],'cache':cache,'hash':digest,'priorRedundant':prev is not None,'history':page.evaluate('d.history.length'),'active':page.evaluate('!!d.active')}),flush=True)
   prev=v['versionId']
  switch(stock,stocksha)
  if origin_mode=='candidate-origin':switch(candidate,candidatesha)
  prep(page,first=False)
  if origin_mode=='candidate-origin':
   assert page.evaluate("d.program.strideHomePair==='pecs-dos-v1'")
   print(json.dumps({'pairedProgramCreatedNatively':True,'mode':origin_mode,'program':page.evaluate("d.program.strideHomePair")}),flush=True)
  days=[i for i in range(42) if i%7+1 in weekdays]
  progression=None;reopened=False;rolled=False;notes=[];last=None
  for idx,day in enumerate(days):
   date(page,day)
   assert page.evaluate('d.program.completed')==idx
   assert page.evaluate("JSON.stringify(d.program.strideWeekdays)")==json.dumps(weekdays,separators=(',',':'))
   seen=planned(page,idx)
   assert seen['preview']['exact'],seen
   assert 0<seen['estimate']<=lt and sum(x['minutes'] for x in seen['details'].values())<=lt,seen
   deps=page.evaluate("""()=>d.active.plan.filter(k=>!isTimed(k)&&(strideHomeDeps[k]||[]).some(t=>!strideGear(t)))""")
   assert not deps,deps
   if mode=='body':assert not any(k in seen['plan'] for k in ('dbrow','trxrow','dbpress','kbgoblet','kbdead'))
   if idx==1 and origin_mode!='candidate-origin':
    before=snapshot(page);switch(candidate,candidatesha);resume(page)
    assert snapshot(page)==before
   if idx==3:
    step=batch(page,True)
    before=snapshot(page)
    assert page.evaluate('d.active.logs.some(z=>z.reps>0)')
    exact(page.reload(wait_until='domcontentloaded'),candidatesha)
    assert snapshot(page)==before
    resume(page);assert snapshot(page)==before
    reopened=True
   if lt==90 and idx>=4 and seen['details'].get('dbpress',{}).get('reps') in ('9–12','9-12') and not rolled:
    assert page.evaluate("d.history.some(h=>h.logs.some(z=>z.k==='dbpress'&&z.kg===5))")
    progression={'slot':idx+1,'reps':seen['details']['dbpress']['reps'],'estimate':seen['estimate'],'before':last}
   if not rolled and ((lt<45 and idx==4) or progression):
    batch(page,True)
    before=snapshot(page)
    switch(stock,stocksha)
    resume(page)
    assert snapshot(page)==before
    rolled=True
   before=history(page);out=batch(page);finish(page)
   assert history(page)!=before and before==page.evaluate('JSON.stringify(d.history.slice(0,-1))')
   assert page.evaluate('d.history.at(-1).closureKind')=='finished'
   last=seen['details'].get('dbpress',{}).get('reps')
   notes.append({'slot':idx+1,'estimate':seen['estimate'],'dbpress':last,'loadSeen':out['before'].get('dbpress')})
   if rolled:break
  assert reopened and rolled and (lt<45 or progression) and networkFailed>0,(scenario,notes)
  assert not errors,errors
  print(json.dumps({'scenario':scenario,'originMode':origin_mode,'target':lt,'observations':notes,'progression':progression,'reopenedDuringProgram':reopened,'rollback':rolled,'refused':networkFailed}),flush=True)
  ctx.close();b.close()
finally:srv.shutdown()

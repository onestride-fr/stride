from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from datetime import datetime,timezone,timedelta
import threading,sys,json,hashlib,os
root=Path(sys.argv[1]).resolve()
focus=sys.argv[2]
mode=sys.argv[3]
hash=hashlib.sha256((root/'index.html').read_bytes()).hexdigest()
stock=root.parent/'pages-stock'
activeRoot=[stock]
offline=[False]
expected={stock:('908b65cbb98e1f0e25ae6f5455ee28c57cd3d4b4dcbd549191204d68f21edbed','73a31963e5fc43f2dd2352c3ca089c118aeacb030617f38d81fc4ba77c9cfe6f'),root:('070f45279f24dc6e174b43fada7764648f7e50f099eede8d9ed8be2ed9709969','0191a07b45de86ccde05645d4018c5cf5fddd9c3777136614d8d13f9bf6322d5')}
for tree,fps in expected.items():
 assert tuple(hashlib.sha256((tree/f).read_bytes()).hexdigest() for f in ['index.html','sw.js'])==fps
import re
proven=[]
reject=False
dialogs=[]
class Handler(SimpleHTTPRequestHandler):
 def __init__(self,*a,**kw):super().__init__(*a,directory=str(activeRoot[0]),**kw)
 def log_message(self,*a):pass
 def do_GET(self):
  if offline[0]:
   self.close_connection=True
   self.connection.shutdown(2)
   return
  return super().do_GET()
 def end_headers(self):
  self.send_header('Cache-Control','no-store')
  return super().end_headers()
srv=ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=srv.serve_forever,daemon=True).start()
origin=f'http://localhost:{srv.server_port}/'
cases=[]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ['STRIDE_CHROMIUM'],args=['--no-sandbox','--no-proxy-server','--disable-dev-shm-usage'])
 ctx=b.new_context(timezone_id='Europe/Paris',viewport={'width':390,'height':844},service_workers='allow')
 ctx.route(re.compile('^(?!'+re.escape(origin)+')'),lambda route: route.abort())
 page=ctx.new_page()
 def dialog(d):
  dialogs.append(d.message)
  if reject and (d.message.startswith('Reprendre à ') or d.message.startswith('Reprendre uniquement')):d.dismiss()
  else:d.accept()
 page.on('dialog',dialog)
 page.goto(origin,wait_until='domcontentloaded')
 cdp=ctx.new_cdp_session(page)
 cdp.send('Network.enable')
 cdp.send('Network.setCacheDisabled',{'cacheDisabled':True})
 cdp.send('ServiceWorker.enable')
 target=cdp.send('Target.getTargetInfo')['targetInfo']['targetId']
 versions={}
 docs=[]
 cdp.on('ServiceWorker.workerVersionUpdated',lambda v:versions.update({x['versionId']:x for x in v['versions']}))
 cdp.on('Network.responseReceived',lambda v:docs.append(v['response']) if v['type']=='Document' else None)
 page.wait_for_function("navigator.serviceWorker.controller?.state==='activated'")
 def take(tree,keep_offline=False):
  page.evaluate("window.qaChanges=0;navigator.serviceWorker.addEventListener('controllerchange',()=>window.qaChanges++)")
  activeRoot[0]=tree
  page.evaluate("async()=>{const reg=await navigator.serviceWorker.ready;await reg.update()}")
  page.wait_for_function("async()=>window.qaChanges>0 && (await navigator.serviceWorker.ready).active===navigator.serviceWorker.controller")
  cache=(tree/'sw.js').read_text().split("'")[1]
  sha=expected[tree][0]
  page.wait_for_function("""async ([cache,sha])=>{let keys=(await caches.keys()).filter(x=>x.startsWith('stride-demo-current-'));if(keys.length!==1||keys[0]!==cache)return false;const c=await caches.open(cache);for(const path of ['/','/index.html']){const r=await c.match(path);if(!r)return false;const bytes=new Uint8Array(await crypto.subtle.digest('SHA-256',await r.arrayBuffer()));if(Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('')!==sha)return false}return true}""",arg=[cache,sha])
  state=page.evaluate('JSON.stringify([d.program,d.history,d.active])')
  clients=[{'versionId':v['versionId'],'state':v['status']} for v in versions.values() if target in v.get('controlledClients',[])]
  offline[0]=True
  n=len(docs)
  result=page.goto(origin,wait_until='load')
  observed=hashlib.sha256(result.body()).hexdigest()
  page.wait_for_function('document.readyState==="complete"')
  stages={'tree':tree.name,'cache':cache,'expected':sha,'actual':observed,'fromServiceWorker':result.from_service_worker,'cdpWitness':any(r['url']==origin and r.get('fromServiceWorker') for r in docs[n:]),'controlledClients':clients,'stateIntact':state==page.evaluate('JSON.stringify([d.program,d.history,d.active])')}
  print(json.dumps(stages),flush=True);proven.append(stages)
  assert all([observed==sha,stages['fromServiceWorker'],stages['cdpWitness'],stages['stateIntact']]),stages
  offline[0]=keep_offline
 take(root)
 t0=datetime(2026,1,5,18,tzinfo=timezone.utc)
 page.clock.set_fixed_time(t0)
 page.evaluate("""focus=>{
 const gym='Salle fictive';d={gym,birthDate:'1984-07-01',strideGymConfirmed:true,strideGoalsConfirmed:true,focus,secondary:[],preferredFrequency:3,lastDuration:60,level:focus==='glutes'?'beginner':'regular',strideResistanceExperience:focus==='glutes'?'new':'familiar',coachScreen:'none',history:[],health:[],photos:[],readiness:[],settings:{}};
 profiles={current:'synthetic',items:{synthetic:{name:'Témoin fictif',data:d}}};
 gyms={[gym]:{present:['bike','press','incline','pec','row','lat','leg','ham','hip','shoulder','tri','curl','pal','dead','calf','cablefly','dbpress','seatedcalf','overheadtri','abduct','kick'],absent:[]}};
 gyms['Salle jumelle fictive']=structuredClone(gyms[gym]);gyms['Salle differente fictive']=structuredClone(gyms[gym]);
 for(const k of ['seatedcalf','overheadtri']){gyms['Salle differente fictive'].present=gyms['Salle differente fictive'].present.filter(x=>x!==k);gyms['Salle differente fictive'].absent.push(k)}
 show('home');save();programDialog();programSetup();
 }""",focus)
 page.locator('#pfreq').select_option('3')
 page.get_by_role('button',name='Accepter mon programme').click()
 assert page.evaluate("d.program.frequency===3 && d.program.completed===0 && !d.history.length")
 def now_shift(ms):
  page.clock.set_fixed_time(datetime.fromtimestamp(ms/1000,timezone.utc))
 def complete(travel_mode=False):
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
   if st['k'] in ('tri',) and not seen_alt:
    empty_value=kg.input_value();seen_alt=True
    if travel_mode:return st['k']
   kg.fill('57.5' if st['k'] in ('calf','tri') and not travel_mode else '13.5')
   page.locator('#reps').fill('10')
   page.locator('#strideWorkSetAction').click()
  assert page.evaluate('d.active.i>=d.active.plan.length')
  page.locator('button[onclick="finish()"]').click()
  page.get_by_role('button',name='Enregistrer mon bilan').click()
  page.wait_for_function('!d.active')
  return empty_value
 def travel(mode,alt):
  prior=page.evaluate('JSON.stringify([d.program,d.history,d.active])')
  dest='Salle jumelle fictive' if mode=='same' else 'Salle differente fictive'
  asyncdef="dashboardSettings()"
  def choose_dest():
   page.evaluate(asyncdef)
   page.locator('#dashsettings select[onchange="selectGym(this.value)"]').select_option(dest)
   page.locator('#dashsettings select[onchange="selectGym(this.value)"]').wait_for()
   page.locator('#dashsettings').evaluate('(x)=>x.close()')
  page.evaluate("show('home')")
  choose_dest()
  assert any('Termine ta séance avant de changer de lieu' in x for x in dialogs),dialogs
  assert prior==page.evaluate('JSON.stringify([d.program,d.history,d.active])')
  assert page.evaluate('gymName()')=='Salle fictive'
  page.get_by_role('button',name='Reprendre',exact=False).first.click()
  original=page.evaluate('structuredClone(d.active)')
  page.locator('#kg').fill('17')
  page.locator('#reps').fill('10')
  page.locator('#strideWorkSetAction').click()
  assert page.evaluate("(alt)=>d.active.logs.some(z=>z.k===alt&&z.kg===17&&z.gym==='Salle fictive')",alt)
  completed=page.evaluate('d.program.completed')
  logged=page.evaluate('structuredClone(d.active.logs)')
  page.evaluate("show('home')")
  page.locator('button[onclick="stopSession()"]').first.click()
  page.get_by_role('button',name='Enregistrer mon bilan',exact=True).click()
  page.wait_for_function('!d.active')
  assert page.evaluate('d.program.completed')==completed
  count=page.evaluate('d.history.length')
  h=page.evaluate('structuredClone(d.history.at(-1))')
  assert h['start']==original['start'] and h['logs']==logged and h['closureKind']=='interrupted'
  def backup_data():
   page.evaluate('routeBackup()')
   with page.expect_download() as download:
    page.get_by_role('button',name='Exporter le profil actif',exact=True).click()
   value=json.loads(Path(download.value.path()).read_text())
   page.locator('#healthbackup').evaluate('(x)=>x.remove()')
   return value
  archived_backup=backup_data()
  assert archived_backup['data']['history'][-1]==h and not archived_backup['data']['active']
  if mode!='local':choose_dest()
  else:dest='Salle fictive'
  assert page.evaluate('gymName()')==dest
  frozen=page.evaluate('JSON.stringify([d.program,d.history,d.active])')
  n=count-1
  def open_partial():
   page.evaluate("show('history')")
   page.locator(f'[onclick="sessionDetail({n})"]').first.click()
   return page.locator(f'button[onclick="reopenSession({n})"]').first
  global reject
  reject=True
  open_partial().click()
  assert frozen==page.evaluate('JSON.stringify([d.program,d.history,d.active])')
  assert any(x.startswith(('Reprendre à ','Reprendre uniquement')) for x in dialogs), dialogs
  reject=False
  button=page.locator(f'button[onclick="reopenSession({n})"]').first
  button.click()
  page.wait_for_function('!!d.active')
  resumed=page.evaluate('structuredClone(d.active)')
  assert resumed['start']==h['start'] and resumed['programId']==h['programId'] and resumed['sessionNumber']==h['sessionNumber']
  assert resumed['logs']==logged
  assert resumed['gym']==dest and resumed['originalGym']=='Salle fictive'
  assert page.evaluate('d.history.length')==count-1 and page.evaluate('d.program.completed')==completed
  assert resumed['resumeEvents'][-1]['fromGym']=='Salle fictive' and resumed['resumeEvents'][-1]['toGym']==dest
  current=resumed['plan'][resumed['i']]
  remaining=resumed['prescription'][current]['sets']-resumed['s']
  seed=page.locator('#kg').input_value()
  print(json.dumps({'travel':mode,'selectedGym':dest,'variant':alt,'resumedAt':current,'newDisplayedKg':seed,
   'oldValidatedKg':17,'remaining':remaining,'resumeEvents':resumed['resumeEvents'],'priorLogRetained':True,'cancelWasReadOnly':True,
   'originalPrescription':h['originalPrescription'].get(alt),'resumedPrescription':resumed['prescription'].get(current),
   'appDialogs':dialogs,'resumeAdaptations':resumed.get('skipEvents')},ensure_ascii=False),flush=True)
  assert remaining==original['prescription'][alt]['sets']-1
  if mode in ('same','local'):assert current==alt
  else:assert current!=alt
  assert seed==('57.5' if mode=='local' else '0'),(mode,seed)
  legacy=page.evaluate("""(k)=>stridePrefillWorkSet({...d.active,coachRevision:undefined},k)?.kg??null""",current)
  assert legacy==(57.5 if mode=='local' else None),(mode,legacy)
  resumed_backup=backup_data()
  assert resumed_backup['data']['active']==resumed
  other=b.new_context(timezone_id='Europe/Paris',viewport={'width':390,'height':844},service_workers='block',locale='fr-FR',is_mobile=True,has_touch=True)
  other.route('**/*',lambda route:route.continue_() if route.request.url.startswith(origin) else route.abort())
  restored=other.new_page();restored.on('dialog',lambda d:d.accept())
  restored.clock.set_fixed_time(datetime.fromtimestamp(resumed['resumeEvents'][-1]['date']/1000,timezone.utc))
  restored.goto(origin,wait_until='domcontentloaded')
  restored.evaluate("""()=>{
   d={history:[],health:[],settings:{},strideGymConfirmed:true,strideGoalsConfirmed:true,level:'regular',gym:'Salle jumelle fictive',birthDate:'1984-07-01',active:null};
   profiles={current:'restored-fictif',items:{'restored-fictif':{name:'Témoin de restauration fictif',data:d}}};
   gyms={'Salle fictive':{present:['tri'],absent:[]},'Salle jumelle fictive':{present:['tri'],absent:[]}};
   show('home');save();routeBackup();
  }""")
  restored.locator('#restorefile').set_input_files({'name':'profil-test.json','mimeType':'application/json','buffer':json.dumps(resumed_backup).encode('utf-8')})
  restored.wait_for_function('!!d.active')
  assert restored.evaluate('structuredClone(d.active)')==resumed
  assert restored.evaluate('structuredClone(d.history)')==resumed_backup['data']['history']
  assert restored.evaluate('d.program.completed')==completed
  restored.locator('#healthbackup').evaluate('(x)=>x.remove()')
  restored.evaluate("show('home')")
  restored.get_by_role('button',name='Reprendre',exact=False).first.click()
  assert restored.locator('#kg').input_value()=='0'
  print(json.dumps({'backup':'native-download-and-native-restore','hostname':restored.evaluate('location.hostname'),'resumeRoundsPreserved':remaining,'restoredDisplayedKg':'0','journalAndActiveRestoredExactly':True,
      'originLoadStillRecorded':any(z.get('kg')==17 and z.get('gym')=='Salle fictive' for z in resumed['logs'])}),flush=True)
  other.close()
  freeze=page.evaluate('JSON.stringify([d.program,d.history,d.active])')
  page.reload(wait_until='domcontentloaded');page.evaluate("show('home')")
  page.get_by_role('button',name='Reprendre',exact=False).first.click()
  assert freeze==page.evaluate('JSON.stringify([d.program,d.history,d.active])')
  take(stock)
  page.evaluate("show('home')")
  page.get_by_role('button',name='Reprendre',exact=False).first.click()
  assert page.locator('#kg').input_value()=='17'
  take(root,True)
  page.evaluate("show('home')")
  page.get_by_role('button',name='Reprendre',exact=False).first.click()
  assert page.locator('#kg').input_value()=='0'
  complete(False)
  journal=page.evaluate('JSON.stringify([d.program,d.history,d.active])')
  response=page.goto(origin,wait_until='load')
  assert response.from_service_worker
  assert journal==page.evaluate('JSON.stringify([d.program,d.history,d.active])')
  offline[0]=False
  assert page.evaluate('d.history.length')==count and page.evaluate('d.program.completed')==completed+1
  final=page.evaluate('structuredClone(d.history.at(-1))')
  assert final['start']==h['start'] and final['sessionNumber']==h['sessionNumber'] and final['logs'][:len(logged)]==logged
  assert all(l['gym']==dest for l in final['logs'][len(logged):])
  print(json.dumps({'travel':mode,'closedOnce':True,'after':[[l['k'],l.get('kg'),l['gym']] for l in final['logs'][len(logged):]],'hash':hash},ensure_ascii=False),flush=True)

 for i in range(12):
  day=i//3*7+[0,2,4][i%3]
  page.clock.set_fixed_time(t0+timedelta(days=day))
  before=page.evaluate('JSON.stringify([d.program,d.history,d.active])')
  page.evaluate("show('journey')")
  page.locator('button[onclick="strideUpcomingSession()"]').click()
  dlg=page.locator('#strideUpcomingSession[open]');dlg.wait_for()
  assert before==page.evaluate('JSON.stringify([d.program,d.history,d.active])')
  desired=page.evaluate('strideRouteProgramAt(d.program,d.program.completed,60)')
  guards=page.evaluate("""(trade)=>{
   if(!trade)return null;
   const first=Math.floor(d.program.completed/3)*3,orig=d.history[first],ref=orig.logs.find(z=>z.k===trade.from),settings=gyms[d.gym],
    before=JSON.stringify([d.program,d.history,d.active,settings]);
   const any=()=>!!strideRouteProgramAt(d.program,d.program.completed,60).qaComplement;
   const checks={};
   const field=(o,k,v,test)=>{const had=Object.hasOwn(o,k),old=o[k];try{o[k]=v;checks[test]=any()}finally{if(had)o[k]=old;else delete o[k]}};
   field(settings,'present',settings.present.filter(k=>k!==trade.to),'alternativeUnconfirmed');
   field(d,'movementRestrictions',['overhead'],'declaredMovementRestriction');
   field(d.program,'gym','Une autre salle fictive','legacyProgramWrongGym');
   field(orig,'gym','Une autre salle fictive','historyWrongGym');
   field(orig,'partial',true,'partial');
   field(orig,'end',Date.now()+1,'futureRecord');
   field(ref,'feel','pain','painInEarlierSet');
   field(orig,'skipEvents',[{k:trade.from,reason:'still_occupied'}],'machineUnavailability');
   field(orig,'sessionNumber',orig.sessionNumber-1,'otherOrdinal');
   checks['duplicate']=(()=>{d.history.push({...orig});try{return any()}finally{d.history.pop()}})();
   checks['futurePreview']=!!coachPrescription(60,d.program,Date.now(),{futurePreview:true}).qaComplement;
   return {checks,readOnly:before===JSON.stringify([d.program,d.history,d.active,settings]),naturalAfter: any()};
  }""",desired.get('qaComplement'))
  if guards:
   assert guards['readOnly'] and guards['naturalAfter'] and not any(guards['checks'].values()),guards

  dlg.evaluate('(x)=>x.close()')
  page.evaluate("show('home')")
  page.get_by_role('button',name='C’est parti',exact=False).first.click()
  page.wait_for_function('!!d.active')
  seen=page.evaluate("()=>({plan:d.active.plan,details:d.active.prescription})")
  assert desired['plan']==seen['plan'] and desired['details']==seen['details'],(i+1,desired['plan'],seen['plan'])
  if i==8:
   assert 'tri' in seen['plan'] and not desired.get('qaComplement')
   alt=complete(True)
   assert alt=='tri'
   travel(mode,alt)
   break
   break
  take(stock)
  page.evaluate("show('home')")
  page.get_by_role('button',name='Reprendre',exact=False).first.click()
  assert page.locator('#kg').input_value()=='17'
  take(root,True)
  page.evaluate("show('home')")
  page.get_by_role('button',name='Reprendre',exact=False).first.click()
  assert page.locator('#kg').input_value()=='0'
  complete(False)
  journal=page.evaluate('JSON.stringify([d.program,d.history,d.active])')
  response=page.goto(origin,wait_until='load')
  assert response.from_service_worker
  assert journal==page.evaluate('JSON.stringify([d.program,d.history,d.active])')
  offline[0]=False
  assert page.evaluate("d.program.completed===d.history.length && d.history.at(-1).closureKind==='finished'")
 else:raise AssertionError('no natural variant appeared')
 b.close()
srv.shutdown()

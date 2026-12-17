from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from datetime import datetime,timezone,timedelta
import threading,sys,json,hashlib,os
stock,candidate=map(lambda x:Path(x).resolve(),sys.argv[1:3])
root=stock
down=False
topic=sys.argv[3]
assert topic in ('arms','trunk')
variant='glutesarms3' if topic=='arms' else 'glutescore3'
waves=2
keys={
 'glutesarms5':('regular','glutes',['arms'],5,[1,2,3,5,6],55,''),
 'glutesback6':('regular','glutes',['back'],6,[1,2,3,4,5,6],55,''),
 'upperglutes6':('advanced','upper',['glutes'],6,[1,2,3,4,5,6],55,''),
 'chestcore5':('regular','chest',['core'],5,[1,2,3,5,6],55,''),
 'chestcore4':('regular','chest',['core'],4,[1,2,4,6],55,''),
 'glutesarms3':('regular','glutes',['arms'],3,[1,3,5],55,'lowerfocus'),
 'glutescore3':('regular','glutes',['core'],3,[1,3,5],55,'lowerfocus'),
 'noarms5':('regular','glutes',[],5,[1,2,3,5,6],55,''),
 'armspost5':('regular','glutes',['arms'],5,[1,2,3,5,6],55,''),
}
level,focus,secondary,freq,days,lt,layout=keys[variant]
lt=65 if topic=='arms' else 55
expected_keys={'curl','tri'} if topic=='arms' else {'pal'}
cta='Ajouter le rappel bras' if topic=='arms' else 'Ajouter le rappel tronc'
offsets=sorted((d+6)%7 for d in days)
dialogs=[]
class Handler(SimpleHTTPRequestHandler):
 def __init__(self,*a,**kw):super().__init__(*a,directory=str(root),**kw)
 def do_GET(self):
  if down:
   self.connection.close();return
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
 b=p.chromium.launch(executable_path=os.environ['STRIDE_CHROMIUM'],args=['--no-sandbox','--no-proxy-server','--disable-dev-shm-usage','--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
 ctx=b.new_context(timezone_id='Europe/Paris',viewport={'width':390,'height':844},service_workers='allow')

 page=ctx.new_page()
 page.on('dialog',lambda d:(dialogs.append(d.message),d.accept()))
 page.goto(origin,wait_until='domcontentloaded')
 t0=datetime(2026,1,5,18,tzinfo=timezone.utc)
 page.clock.set_fixed_time(t0)
 page.evaluate("""({focus,secondary,lt,days,freq,level,variant})=>{
 localStorage.setItem('onestride-goal-pilot:synthetic','on');
 const gym='Salle fictive';d={gym,birthDate:'1984-07-01',strideGymConfirmed:true,strideGoalsConfirmed:true,focus,secondary,preferredFrequency:0,lastDuration:lt,level,strideResistanceExperience:level==='beginner'?'new':'familiar',coachScreen:'none',history:[],health:[],photos:[],readiness:[],settings:{}};
 profiles={current:'synthetic',items:{synthetic:{name:'Témoin fictif',data:d}}};
 gyms={[gym]:{present:['bike','press','incline','pec','row','lat','leg','ham','hip','shoulder','tri','curl','pal','dead','calf','cablefly','dbpress','abduct','kick','kbdead','stepup','legext','eq_kettlebell','eq_box'],absent:[]}};

 if(variant==='glutescore3'){
   gyms[gym].present=gyms[gym].present.filter(k=>k!=='pal');
   gyms[gym].present.push('eq_singlepulley','eq_handle');
 }
 if(variant==='armspost5'){gyms[gym].present=gyms[gym].present.filter(k=>!['curl','tri'].includes(k));gyms[gym].absent.push('curl','tri');}
 if(variant==='running-no-pull'){
   const noPull=['row','lat','barrow','dbrow','lowrow','cablerow','pullup','rear','reversefly','pulldown','latpulldown'];
   gyms[gym].absent=noPull;gyms[gym].present=gyms[gym].present.filter(k=>!noPull.includes(k));
 }
 if(variant==='running-unconfirmed')d.strideGymConfirmed=false;
 if(variant.endsWith('-absent')){
   gyms[gym].present=gyms[gym].present.filter(k=>!['stepup','eq_box'].includes(k));
   gyms[gym].absent.push('stepup','eq_box');
 }
 if(variant==='dual3-no-leg'){
   const missing=['leg','ham','hip','abduct','kick','kbdead','stepup','legext','hack','belt','kbgoblet','lyingham','standingham','glutebridge','calf','seatedcalf','dbsquat'];
   gyms[gym].absent=missing;gyms[gym].present=gyms[gym].present.filter(k=>!missing.includes(k));
 }
 show('home');save();goalEditor(true);
 }""",{'focus':focus,'secondary':secondary,'lt':lt,'days':days,'freq':freq,'level':level,'variant':variant})
 page.get_by_text('Autres sports ou épreuve (facultatif)',exact=True).click()
 sport_type='racket' if variant in ('glutes5','glutes6','upper6') else ('hiking' if variant=='force5' else 'auto')
 external=int(sport_type!='auto')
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
 page.locator('#sports').fill({'racket':'Padel','hiking':'Randonnée','auto':''}[sport_type])
 page.locator('#sportpriority').select_option(sport_type)
 page.locator('#sportfreq').select_option(str(external))
 def choose_layout(value):
  sec=page.locator('[data-stride-layout]')
  if not sec.evaluate("(x)=>x.open"):sec.locator('summary').click()
  sec.locator('#strideLayoutOption').select_option(value)
  panel=page.locator('[data-stride-deep-show]').locator('xpath=..')
  if not panel.evaluate("(x)=>x.open"):panel.locator('summary').click()
  panel.locator('[data-stride-deep-show]').click()
  return panel.locator('[data-stride-deep-result]')
 if layout:
  pr=choose_layout(layout)
  assert 'Semaine 1' in pr.inner_text() and pr.locator(':scope > details').count()==freq
 page.get_by_role('button',name='Créer mon programme personnalisé').click()
 page.wait_for_function('!!d.program')
 assert page.evaluate("d.program.frequency")==freq and page.evaluate("d.program.completed===0 && !d.history.length")
 assert page.evaluate("d.program.strideWeekdays")==days
 assert page.evaluate("d.program.sportPriority")==sport_type
 assert page.evaluate("d.program.sportFrequency")==external
 assert page.evaluate("d.program.focus")==focus and page.evaluate("d.program.secondary")==secondary
 print(json.dumps({'discipline':sport_type,'confirmed':page.evaluate("exercisePresent('stepup')"),'preferredEquipment':page.evaluate("gyms[d.gym].present"), 'directSportGoal': 'sport' in secondary}),flush=True)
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
 def program():
  return page.evaluate("""()=>({id:d.program.id,done:d.program.completed,total:d.program.total,weeks:d.program.weeks,frequency:d.program.frequency,days:d.program.strideWeekdays,profileDays:d.stridePreferredWeekdays,profileFrequency:d.preferredFrequency,role:weekKinds(d.program),layout:strideProgramLayout(d.program),future:d.program.stridePendingLayout||null,duration:d.lastDuration,method:methodFor(d.program),archives:d.programHistory?.length||0,history:JSON.stringify(d.history)})""")
 def launch():
  page.evaluate("show('home')")
  page.get_by_role('button',name='C’est parti',exact=False).first.click()
  if page.locator('[data-stride-ordinary-launch]').count():page.locator('[data-stride-ordinary-launch]').click()
  page.wait_for_function('!!d.active')
 def edit_days(days,wanted,mins):
  page.evaluate('goalEditor(false)')
  dlg=page.locator('#goaldialog[open]')
  text=', '.join(day_names[d] for d in days[:-1])+' et '+day_names[days[-1]]
  dlg.locator('#goaltext').fill('Priorité aux fessiers, entretenir le haut. Je peux m’entraîner uniquement le '+text+'.')
  dlg.locator('#aibutton').click()
  offer=dlg.locator('[data-stride-days-draft]').get_by_role('button')
  offer.click()
  assert dlg.locator('#preferredfreq').input_value()==str(wanted)
  dlg.locator('#strideIntakeDuration').select_option(str(mins))
  return dlg
 def preview(dlg,kind):
  panel=dlg.locator('[data-stride-deep-show]').locator('xpath=..')
  if not panel.evaluate("(p)=>p.open"):panel.locator('summary').click()
  panel.locator('[data-stride-preview-program]').select_option(kind)
  panel.locator('[data-stride-deep-show]').click()
  res=panel.locator('[data-stride-deep-result]')
  return {'message':res.inner_text().split('\n')[:8],'slots':res.locator(':scope > details > summary').all_text_contents()}
 def resume_paq():
  state=page.evaluate("JSON.stringify(d.active)")
  page.reload(wait_until='domcontentloaded')
  page.wait_for_function('!!d.active')
  assert page.evaluate("JSON.stringify(d.active)")==state
  page.get_by_role('button',name='Reprendre →',exact=True).click()

 def dose_preview_UNUSED():
  page.evaluate('goalEditor(false)')
  dlg=page.locator('#goaldialog[open]')
  before_ui=page.evaluate('JSON.stringify([d.program,d.history,d.active])')
  panel=dlg.locator('[data-stride-deep-show]').locator('xpath=..')
  panel.locator('summary').click()
  panel.locator('[data-stride-deep-show]').click()
  res=panel.locator('[data-stride-deep-result]')
  note=res.locator('[data-stride-week-dose]')
  if os.environ.get('DOSE_UI')=='after':
   assert note.count()==1,res.inner_text()
   result=note.evaluate('x=>({...x.dataset})')
   print(json.dumps({'scenario':variant,'phase':'dose','dataset':result,'caption':note.inner_text()}),flush=True)
   assert int(result['available'])==freq
   assert sum(int(result[k]) for k in ('strength','recovery','other','unavailable'))<=freq
   menu=res.locator('[data-stride-week-dose-wish]')
   if freq>=5 and page.evaluate("d.program.completed")%freq==0:
    menu.select_option(str(freq))
    advice=res.locator('[data-stride-week-dose-advice]').inner_text()
    assert advice and (int(result['strength'])==freq or 'ne propose pas' in advice)
    menu.select_option(result['strength'] if int(result['strength']) else '1')
    if int(result['strength']):assert 'correspond' in res.locator('[data-stride-week-dose-advice]').inner_text()
   else:assert not menu.count()
  else:
   assert not note.count()
   print(json.dumps({'scenario':variant,'phase':'stock-details','countCards':res.locator(':scope > details').count(),'frequencyLabel':dlg.locator('#preferredfreq').locator('xpath=..').inner_text().split('\n')[0]}),flush=True)
  assert page.evaluate('JSON.stringify([d.program,d.history,d.active])')==before_ui
  dlg.get_by_role('button',name='Annuler',exact=True).click()
 def guide():
  page.evaluate('routeFaq()')
  faq=page.locator('#strideFaq[open]')
  q=faq.get_by_text('Un créneau disponible est-il une séance de musculation ?',exact=True)
  assert q.count()==(os.environ.get('DOSE_UI')=='after')
  if q.count():
   parent=q.locator('xpath=ancestor::details[1]')
   if parent.count():parent.locator('summary').first.click()
   assert 'récupérations facultatives' in faq.text_content()
  faq.evaluate('x=>x.close()')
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
  for _ in range(100):
   active=[v for v in versions.values() if v['status']=='activated' and v['scriptURL']==origin+'sw.js']
   settled=page.evaluate("""async key=>{const reg=await navigator.serviceWorker.getRegistration(), c=navigator.serviceWorker.controller;
     return c?.state==='activated'&&c===reg?.active&&!reg.installing&&!reg.waiting&&
      (await caches.keys()).filter(k=>k.startsWith('coach-demo2-')).join()===key&&
      !!(await caches.match(new URL('index.html',location.href),{cacheName:key}));}""",key)
   if settled and len(active)==1 and (prior_worker is None or (active[0]['versionId']!=prior_worker and versions[prior_worker]['status']=='redundant')):break
   page.wait_for_timeout(100)
  else:raise AssertionError(versions)
  digest=page.evaluate("""async k=>{const c=await caches.open(k),r=await c.match(new URL('index.html',location.href));
    return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await r.arrayBuffer())),b=>b.toString(16).padStart(2,'0')).join('');}""",key)
  assert digest==hashlib.sha256((root/'index.html').read_bytes()).hexdigest(),(digest,root)
  module_hash=page.evaluate("""async k=>{const c=await caches.open(k),u=new URL('stride-coach-weekdays.js?v='+(k==='coach-demo2-v1.0.212-r265'?'1':'4'),location.href);const r=await c.match(u);if(!r)return '';return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await r.arrayBuffer())),b=>b.toString(16).padStart(2,'0')).join('');}""",key)
  assert module_hash==hashlib.sha256((root/'stride-coach-weekdays.js').read_bytes()).hexdigest(),(key,module_hash)
  if cut:
   down=True
   ctx.set_offline(True)
  if reload:
   response=page.reload(wait_until='domcontentloaded')
   assert hashlib.sha256(response.body()).hexdigest()==digest
  assert page.evaluate("!!navigator.serviceWorker.controller")
  print(json.dumps({'version':key,'offline':cut,'cacheIndexSHA256':digest,'cacheWeekdaysSHA256':module_hash,'worker':active[0]['versionId']},ensure_ascii=False),flush=True)
  return active[0]['versionId']
 def digest_state():return page.evaluate("JSON.stringify([d.program,d.active,d.history,d.programHistory||[]])")

 def plan():
  return page.evaluate("JSON.stringify(d.active.originalPrescription)")
 def offer(value):
  page.evaluate("show('journey')")
  page.locator('button[onclick="strideUpcomingSession()"]').click()
  dlg=page.locator('#strideUpcomingSession[open]')
  toggle=dlg.locator('[data-stride-'+('arm' if topic=='arms' else 'trunk')+'-recall-toggle]')
  assert toggle.count()==1,dlg.inner_text()
  if value is not None:
   if toggle.inner_text()!=value:toggle.click()
   assert toggle.inner_text()==value,dlg.inner_text()
  dlg.evaluate('x=>x.close()')
 prior_worker=activate(stock,reload=False)
 page.clock.set_fixed_time(t0)
 launch();complete()
 if topic=='trunk':
  page.evaluate("goalEditor(false)")
  page.locator('#strideIntakeDuration').select_option('45')
  page.get_by_role('button',name='Mettre à jour mon programme actuel',exact=True).click()
  page.wait_for_function("!document.getElementById('goaldialog')")
  assert program()['duration']==45
 page.clock.set_fixed_time(t0+timedelta(days=2))
 launch()
 initial=digest_state()
 prior_worker=activate(candidate,cut=True)
 assert digest_state()==initial and len(ctx.pages)==1
 page.get_by_role('button',name='Reprendre →',exact=True).click()
 complete()
 page.clock.set_fixed_time(t0+timedelta(days=4))
 if topic=='trunk':
  page.evaluate("show('journey')")
  page.locator('button[onclick="strideUpcomingSession()"]').click()
  offer0=page.locator('#strideUpcomingSession[open]')
  assert not offer0.locator('[data-stride-trunk-recall-toggle]').count()
  offer0.evaluate('x=>x.close()')
  launch();complete()
 # Return online to the same candidate without opening a second writer.
 down=False;ctx.set_offline(False)
 normal_week=0 if topic=='arms' else 1
 chosen_week=normal_week+1
 def two_slots(week):
  for j in [0,2]:
   page.clock.set_fixed_time(t0+timedelta(days=7*week+j))
   launch();complete()
 if normal_week:two_slots(normal_week)
 page.clock.set_fixed_time(t0+timedelta(days=7*normal_week+4))
 before_offer=digest_state()
 offer(cta) # untouched default: the normal workout is available
 offer('Garder la séance habituelle') # opt in
 offer(cta) # opt out again
 assert digest_state()==before_offer
 launch()
 assert not expected_keys & set(page.evaluate('d.active.plan'))
 complete()
 assert page.evaluate('d.history.length')==3*(normal_week+1)
 two_slots(chosen_week)
 page.clock.set_fixed_time(t0+timedelta(days=7*chosen_week+4))
 def no_trunk_option():
  page.evaluate("show('journey')")
  page.locator('button[onclick="strideUpcomingSession()"]').click()
  dialog=page.locator('#strideUpcomingSession[open]')
  assert not dialog.locator('[data-stride-trunk-recall-toggle]').count(),dialog.inner_text()
  dialog.evaluate('x=>x.close()')
 def edit_pulley(status):
  page.evaluate('gymInventory()')
  inv=page.locator('#inventorydialog[open]')
  field=inv.locator('select[onchange*="eq_singlepulley"]')
  assert field.count()==1
  field.select_option(status)
  inv.get_by_role('button',name='Terminé',exact=True).click()
 def edit_restriction(flag):
  page.evaluate("goalEditor(false)")
  d0=page.locator('#goaldialog[open]')
  field=d0.locator('#movement_trunk')
  field.evaluate("x=>{for(let p=x.parentElement;p;p=p.parentElement){if(p.tagName==='DETAILS')p.open=true}}")
  field.set_checked(flag)
  d0.get_by_role('button',name='Mettre à jour mon programme actuel',exact=True).click()
  page.wait_for_function("!document.getElementById('goaldialog')")
 h0=digest_state()
 if topic=='trunk':
  offer(cta)
  assert page.evaluate("exercisePresent('pal')===true")
  edit_pulley('absent')
  gate_snapshot=page.evaluate("()=>({confirmed:exercisePresent('pal'),safe:safeAvailable('pal'),deps:equipmentDeps.pal,present:gyms[gymName()].present,absent:gyms[gymName()].absent})")
  print(json.dumps({'gate':'pulley-absent','snapshot':gate_snapshot}),flush=True)
  # A past Pallof log may retain the exercise-confirmed badge; the absent dependency must still veto it.
  assert 'eq_singlepulley' in gate_snapshot['absent'] and gate_snapshot['safe'] is False,gate_snapshot
  no_trunk_option()
  edit_pulley('present')
  assert page.evaluate("exercisePresent('pal')===true")
  offer(cta)
  edit_restriction(True)
  assert page.evaluate("d.movementRestrictions.includes('trunk') && !safeAvailable('pal')")
  no_trunk_option()
  edit_restriction(False)
  assert page.evaluate("!d.movementRestrictions.includes('trunk')")
  offer(cta)
  assert json.loads(digest_state())[1:] == json.loads(h0)[1:]
  print('NATIVE GATES: poulie inventaire absente et restriction Tronc bloquent chacune le choix sans altérer le Journal ; restauration confirmée.',flush=True)
 before_offer=digest_state()
 offer('Garder la séance habituelle')
 assert digest_state()==before_offer
 launch()
 assert all(page.evaluate("k=>d.active.originalPrescription[k]?.sets",k)==(2 if topic=='arms' else 1) for k in expected_keys)
 stored_plan=plan()
 live=digest_state()
 prior_worker=activate(stock,cut=True)
 assert digest_state()==live and plan()==stored_plan and len(ctx.pages)==1
 page.get_by_role('button',name='Reprendre →',exact=True).click()
 complete()
 expected_rows=3*(chosen_week+1)
 assert page.evaluate("d.history.length")==expected_rows and page.evaluate('d.program.completed')==expected_rows
 assert page.evaluate("d.history.map(h=>h.sessionNumber)")==list(range(1,expected_rows+1))
 dose=page.evaluate("keys=>d.history.at(-1).logs.filter(z=>keys.includes(z.k)).map(z=>[z.k,z.reps])",list(expected_keys))
 expected_dose=[['curl',10],['curl',10],['tri',10],['tri',10]] if topic=='arms' else [['pal',10]]
 assert sorted(dose)==sorted(expected_dose),dose
 assert page.evaluate("keys=>d.history.at(-2).logs.filter(z=>keys.includes(z.k)).length",list(expected_keys))==0
 print(json.dumps({'topic':topic,'singleWriter':len(ctx.pages),'rollbackJournal':dose,'normalSessionKept':True,'activeExactAcrossBothTransitions':True,'historyRows':expected_rows}),flush=True)
 b.close()
srv.shutdown()

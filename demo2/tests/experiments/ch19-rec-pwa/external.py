"""Synthetic isolated native end-to-end r265 fixture. The calendar is simulated; UI and saves are native."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from datetime import datetime,timezone,timedelta
import threading,sys,json,hashlib,os,re
root=Path(sys.argv[1]).resolve(); mode=sys.argv[2]; lt=45
assert mode in ('stock','composed','candidate')
A='Salle A fictive';B='Salle B fictive'
class Handler(SimpleHTTPRequestHandler):
 def __init__(self,*a,**kw):super().__init__(*a,directory=str(root),**kw)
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


cases=['bonus-external','bonus-moderate','programmed-external','programmed-moderate','neutral-external','neutral-moderate','one-off-interrupted-external','one-off-interrupted-moderate']
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.environ['STRIDE_CHROMIUM'],args=['--no-sandbox','--disable-dev-shm-usage','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
  out=[]
  for story in cases:
   for age in (18,44):
    ctx=b.new_context(timezone_id='Europe/Paris',viewport={'width':390,'height':844},service_workers='block')
    ctx.route('**/*',lambda r:r.continue_() if r.request.url.startswith(origin) else r.abort())
    page=ctx.new_page();page.set_default_timeout(12000);page.on('dialog',lambda dialog:dialog.accept())
    page.goto(origin,wait_until='domcontentloaded');date(page,20)
    page.evaluate(r"""([story,hours])=>{
     const gym='Salle fictive',now=Date.now(),day=86400000;
     const p={id:'rec19',name:'Fictif',focus:'glutes',secondary:['upper'],frequency:3,weeks:8,completed:3,total:24,started:now-16*day,sessions:[],changes:[],gym};
     d={name:'Profil fictif',history:[],programHistory:[],health:[],photos:[],settings:{},active:null,focus:p.focus,secondary:p.secondary,level:'regular',
      lastDuration:60,preferredFrequency:3,stridePreferredWeekdays:[1,3,5],birthDate:'1990-01-01',gym,theme:'green',coachScreen:'none',
      readiness:[],externalSports:[],sportFrequency:2,sports:'Padel et vélo',strideGymConfirmed:true,strideGoalsConfirmed:true,
      strideResistanceExperience:'new',program:p};
     gyms={[gym]:{present:['bike','press','row','lat','shoulder','ham','leg','hip','calf','curl','tri','pec','abduct','kick','eq_handle','eq_latbar','eq_dumbbells','eq_bench','eq_mat'],absent:[]}};
     profiles={items:{fixture:{name:d.name,data:d},neighbor:{name:'Voisin',data:{marker:'unchanged',history:[]}}},current:'fixture'};
     const at=now-hours*3600000, hip={sets:2,reps:'8–12',rest:90}, a={id:'history1',start:at-20*60000,end:at,gym,
      programId:p.id,sessionNumber:1,sessionKind:'lowerA',closureKind:'finished',
      originalPlan:['hip'],originalPrescription:{hip},feedback:{difficulty:'extreme',fatigue:'high'}};
     a.logs=[1,2].map(n=>({k:'hip',gym,setNumber:n,kg:18,reps:9,status:'complete',feel:'normal'}));
     if(story.startsWith('trial')){a.programId='trial';d.programHistory=[{id:'trial',trial:true}];if(story!=='trial-full')a.logs.splice(1);}
     if(story.startsWith('supplement')){a.supplemental=true;if(story!=='supplement-full')a.logs.splice(1);}
     if(story.startsWith('bonus')){a.originalPlan=['leg'];a.logs.splice(1);}
     if(story==='interrupted'){a.partial=true;a.closureKind='interrupted';a.logs.splice(1);}
     if(story.startsWith('one-off')){a.once={focus:'legs'};a.programId=null;}
     if(story.startsWith('one-off-interrupted')){a.partial=true;a.closureKind='interrupted';a.logs.splice(1);}
     if(story==='legacy')delete a.originalPlan;
     // Recent but well tolerated work naturally uses the rolling set budget.
     d.history=[6,4].map(n=>({id:'routine'+n,start:now-n*day-28e5,end:now-n*day,gym,
      programId:'preceding',closureKind:'finished',originalPlan:['hip','leg','ham'],
      originalPrescription:{hip,leg:hip,ham:hip},feedback:{difficulty:'normal',fatigue:'medium'},
      logs:['hip','leg','ham'].flatMap(k=>[1,2,3].map(setNumber=>({k,gym,setNumber,kg:18,reps:9,status:'complete',feel:'normal'})))}));
     if(!story.startsWith('neutral'))d.history.push(a);
     document.querySelector('nav').style.visibility='';show('home');save();
    }""",[story,age])
    # Native Parcours → programme → saisie effort récent (history stays synthetic).
    page.locator('nav [data-route="journey"]').click()
    page.get_by_role('button',name='Consulter le programme complet').click()
    page.get_by_role('button',name='Sport hors OneStride').click()
    activity=page.locator('#activitydialog[open]')
    activity.locator('#exttype').select_option('cycling')
    hard=story.endswith('-external'); effort_age=age if hard else 8
    # Fixture clock is UTC; Europe/Paris is UTC+1 for the chosen January date.
    activity.locator('#extdate').fill((t0+timedelta(days=20,hours=1-effort_age)).strftime('%Y-%m-%dT%H:%M'))
    activity.locator('#extminutes').fill('55')
    activity.locator('#exteffort').select_option('hard' if hard else 'moderate')
    activity.get_by_role('button',name='Enregistrer',exact=True).click()
    assert page.evaluate("d.externalSports.length===1 && d.externalSports[0].minutes===55")
    assert page.evaluate("externalExposure().muscles.has('glutes')")
    assert page.evaluate("externalExposure().hard")==(hard and age==18)
    activity.get_by_role('button',name='Fermer',exact=True).click()
    page.locator('#programdialog').get_by_role('button',name='Retour',exact=True).click()
    before=page.evaluate("JSON.stringify([d.program,d.history])")
    page.locator('nav [data-route="journey"]').click()
    page.locator('button[onclick="strideUpcomingSession()"]').click()
    dlg=page.locator('#strideUpcomingSession[open]')
    rows=dlg.locator('.stride-route-preview-row').all_inner_texts()
    dlg.get_by_role('button',name='Fermer',exact=True).click()
    assert before==page.evaluate("JSON.stringify([d.program,d.history])")
    page.locator('nav [data-route="home"]').click()
    page.get_by_role('button',name='C’est parti',exact=False).first.click()
    chooser=page.locator('#launchadvice[open] [data-stride-ordinary-launch]')
    found=bool(chooser.count())
    if found:
     note=page.locator('#launchadvice[open]').inner_text()
     if story=='trial-with-external':assert 'activité sportive exigeante' in note
     else:assert 'forte fatigue' in note
     chooser.click()
    page.wait_for_function('!!d.active')
    assert page.evaluate("d.active.programId===d.program.id&&!d.active.supplemental&&profiles.items.neighbor.data.marker==='unchanged'")
    assert before==page.evaluate("JSON.stringify([d.program,d.history])")
    state=page.evaluate("""()=>({plan:d.active.plan,dose:d.active.prescription,fatigue:hardFatigue(Date.now()),program:d.program.id,gym:d.active.gym})""")
    out.append([story,age,found,rows,state,note if found else ''])
    print('CASE',mode,story,age,found,flush=True)
    ctx.close()
  print('REC19 '+json.dumps(out,ensure_ascii=False),flush=True);b.close()
finally:srv.shutdown()

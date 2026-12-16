"""Synthetic isolated native end-to-end r265 fixture. The calendar is simulated; UI and saves are native."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from datetime import datetime,timezone,timedelta
import threading,sys,json,hashlib,os,re
root=Path(sys.argv[1]).resolve(); mode=sys.argv[2]; lt=45
assert mode in ('stock','candidate')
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

try:
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path=os.environ['STRIDE_CHROMIUM'],args=['--no-sandbox','--disable-dev-shm-usage','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
  ctx=b.new_context(timezone_id='Europe/Paris',viewport={'width':390,'height':844},service_workers='block')
  ctx.route('**/*',lambda route:route.continue_() if route.request.url.startswith(origin) else route.abort())
  page=ctx.new_page();page.set_default_timeout(12000);page.on('dialog',lambda x:x.accept())
  result=[]
  for story in ('none','planned','bonus','replacement','other-post','absent-proof'):
   page.goto(origin,wait_until='domcontentloaded');date(page,20)
   key=page.evaluate("""story=>{
    localStorage.clear();
    const venue='Salle A fictive',now=Date.now(),day=86400000;
    const p={id:'ch18',name:'Fictif',focus:'muscle',secondary:[],frequency:3,weeks:8,completed:6,total:24,started:now-20*day,sessions:[],changes:[]};
    d={name:'Profil fictif',history:[],programHistory:[],health:[],photos:[],settings:{},active:null,focus:p.focus,secondary:[],level:'advanced',preferredFrequency:3,birthDate:'1990-01-01',gym:venue,coachScreen:'none',lastDuration:45,readiness:[],externalSports:[],strideGymConfirmed:true,strideGoalsConfirmed:true,program:p};
    gyms={[venue]:{present:Object.keys(E).filter(k=>!k.startsWith('strideVid_')&&!k.startsWith('strideWarm')),absent:[]}};
    profiles={items:{fixture:{name:d.name,data:d},neighbor:{name:'Voisin',data:{marker:'unchanged',history:[]}}},current:'fixture'};
    let spec,k;
    for(let i=0;i<3;i++){
     p.completed=6+i;
     spec=coachPrescription(45,p,now);
     k=spec.plan.find(k=>!isTimed(k)&&!strideTimedSeries(k)&&!strideCompound(k)&&exercisePresent(k)&&spec.details[k]?.sets===3&&/^\d+[–-]\d+$/.test(spec.details[k].reps)&&!['assistpull','assistdip'].includes(k));
     if(k)break;
    }
    if(!k)throw Error('no playable baseline repère');
    const dose=spec.details[k],low=Number(dose.reps.split(/[–-]/)[0]);
    if(story!=='none')d.history=[16,8].map((n,i)=>({
      programId:p.id,gym:venue,sessionKind:spec.kind,sessionNumber:i+1,closureKind:'finished',
      start:now-n*day-1e6,end:now-n*day,
      ...(story==='absent-proof'?{}:{originalPlan:story==='bonus'?['bike']:[k]}),
      originalPrescription:{[k]:dose},feedback:{fatigue:'high',difficulty:'hard'},
      skipEvents:story==='replacement'?[{k:'row',replacement:k,reason:'replacement'}]:[],
      logs:[1,2,3].map(setNumber=>({k,kg:18,reps:low-1,setNumber,gym:story==='other-post'?'Autre salle':venue,status:'complete',feel:'hard'}))
    }));
    document.querySelector('nav').style.visibility='';show('home');save();
    return k;
   }""",story)
   before=history(page)
   page.locator('nav button[onclick="show(\'journey\')"]').click()
   page.locator('button[onclick="strideUpcomingSession()"]').click()
   dlg=page.locator('#strideUpcomingSession[open]');dlg.wait_for()
   marker=dlg.locator('[data-stride-local-consolidation]').count()>0
   raw=page.evaluate("k=>({marker:!!coachPrescription(45,d.program,Date.now()).details[k]?.strideLocalConsolidation,n:performanceHistory(k,Date.now(),gymName(),{programId:d.program.id}).length})",key)
   ordinary=dlg.locator('[data-stride-normal-program-choice]').count()>0
   want=story=='planned' or mode=='stock' and story in ('bonus','absent-proof','replacement')
   assert raw['marker']==want and (marker or ordinary if want else not marker),(story,mode,key,raw,dlg.inner_text())
   assert history(page)==before
   dlg.get_by_role('button',name='Fermer',exact=True).click()
   page.evaluate("show('home')")
   page.get_by_role('button',name='C’est parti',exact=False).first.click()
   offered=not page.evaluate('!!d.active')
   if offered:
    visible=page.get_by_role('button',name=re.compile('habituelle|prévue|initiale',re.I))
    assert visible.count(),page.locator('dialog[open]').all_inner_texts()
    visible.first.click()
   page.wait_for_function('!!d.active')
   assert history(page)==before
   assert page.evaluate("profiles.items.neighbor.data.marker==='unchanged'")
   opened=page.evaluate("JSON.stringify([d.active.plan,d.active.prescription,d.active.logs,d.program,d.history])")
   if story in ('bonus','planned'):
    page.reload(wait_until='domcontentloaded');date(page,20)
    assert opened==page.evaluate("JSON.stringify([d.active.plan,d.active.prescription,d.active.logs,d.program,d.history])")
    page.get_by_role('button',name=re.compile(r'^Reprendre\s*→$')).click()
   picked=page.evaluate("d.active.prescription")[key]['sets']
   result.append([story,key,raw['marker'],marker,raw['n'],ordinary,offered,picked])
   assert picked==3,(story,mode,picked)
   if story in ('bonus','planned'):
    prior=json.loads(before)
    initial=page.evaluate('d.program.completed')
    complete(page,0,A)
    final=json.loads(history(page))
    assert final[:-1]==prior and len(final)==len(prior)+1 and page.evaluate('d.program.completed')==initial+1
    page.locator('nav [data-route="history"]').click()
    assert page.locator('#sessionpage .journalstatus').first.inner_text()=='Terminée'
  print('CH18_NATIVE '+json.dumps({'mode':mode,'cases':result,'chrome':b.version}),flush=True)
  ctx.close();b.close()
finally:srv.shutdown()

"""Synthetic isolated native end-to-end r265 fixture. The calendar is simulated; UI and saves are native."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from datetime import datetime,timezone,timedelta
import threading,sys,json,hashlib,os,re
root=Path(sys.argv[1]).resolve(); mode=sys.argv[2]; lt=45
assert mode in ('stock','previous','candidate')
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
  ctx.route('**/*',lambda r:r.continue_() if r.request.url.startswith(origin) else r.abort())
  page=ctx.new_page();page.set_default_timeout(10000);page.on('dialog',lambda x:x.accept())
  controls={}
  for story in ('new','new-no-sport','valid','valid-no-sport','bonus','other-venue','under-target','two-preference'):
   page.goto(origin,wait_until='domcontentloaded');date(page,20)
   page.evaluate(r"""story=>{
    localStorage.clear();
    const gym='Salle A fictive',now=Date.now(),day=86400000,k='press';
    const program={id:'dose-ch14',name:'Fictif',focus:'upper',secondary:[],frequency:3,weeks:8,completed:story.startsWith('new')?0:3,total:24,started:now-15*day,sessions:[],changes:[]};
    d={name:'Profil fictif',history:[],programHistory:[],health:[],photos:[],settings:{},active:null,focus:program.focus,secondary:[],level:'regular',preferredFrequency:3,birthDate:'1990-01-01',gym,coachScreen:'none',lastDuration:60,readiness:[],externalSports:[],sportFrequency:story.endsWith('no-sport')?0:3,sports:story.endsWith('no-sport')?'':'Padel et vélo',strideGymConfirmed:true,strideGoalsConfirmed:true,strideResistanceExperience:'familiar',program};
    if(story==='two-preference')d.strideSeriesPreference='two';
    gyms={[gym]:{present:['bike','press','row','lat','shoulder','ham','leg','hip','calf','curl','tri','pec','eq_handle','eq_latbar','eq_dumbbells','eq_bench','eq_mat'],absent:[]}};
    profiles={items:{fixture:{name:d.name,data:d},neighbor:{name:'Voisin',data:{marker:'unchanged',history:[]}}},current:'fixture'};
    if(!story.startsWith('new')){
     const venue=story==='other-venue'?'Salle étrangère':gym;
     d.history=[{start:now-8*day-30e5,end:now-8*day,gym:venue,programId:program.id,sessionNumber:1,sessionKind:'upperA',closureKind:'finished',
      originalPlan:story==='bonus'?['row']:[k],originalPrescription:{[k]:{sets:3,reps:'8–12',rest:90}},feedback:{fatigue:'medium',difficulty:'normal'},
      logs:[1,2,3].map(setNumber=>({k,gym:venue,setNumber,kg:18,reps:story==='under-target'?7:9,status:'complete',feel:'normal'}))}];
    }
    document.querySelector('nav').style.visibility='';show('home');save();
   }""",story)
   prior=history(page); ident=identity(page)
   page.locator('nav button[onclick="show(\'journey\')"]').click()
   page.locator('button[onclick="strideUpcomingSession()"]').click()
   dlg=page.locator('#strideUpcomingSession[open]');dlg.wait_for()
   rows=dlg.locator('.stride-route-preview-row').all_inner_texts()
   dlg.get_by_role('button',name='Fermer',exact=True).click()
   page.evaluate("show('home')")
   page.get_by_role('button',name='C’est parti',exact=False).first.click()
   page.wait_for_function('!!d.active')
   data=page.evaluate("({plan:d.active.plan,dose:d.active.prescription.press,details:d.active.prescription})")
   assert data['dose'] and history(page)==prior and identity(page)==ident
   assert any(f"{data['dose']['sets']} série" in row and data['dose']['reps'] in row and 'Chest Press' in row for row in rows),(story,rows,data)
   assert page.evaluate("profiles.items.neighbor.data.marker==='unchanged'")
   if mode!='stock':assert data['dose']['sets']==(3 if story.startswith('valid') and mode=='candidate' else 2),(story,mode,data['dose'])
   if story.endswith('no-sport'):
    assert controls[story.removesuffix('-no-sport')]==data['dose'],(mode,story,data['dose'])
   elif story in ('new','valid'):controls[story]=data['dose']
   if story=='valid':
    before=page.evaluate("JSON.stringify([d.active.plan,d.active.prescription,d.active.logs,d.program,d.history])")
    page.reload(wait_until='domcontentloaded');date(page,20)
    assert before==page.evaluate("JSON.stringify([d.active.plan,d.active.prescription,d.active.logs,d.program,d.history])")
    page.get_by_role('button',name=re.compile(r'^Reprendre\s*→$')).click()
    route,completed=json.loads(prior),page.evaluate('d.program.completed')
    complete(page,0,A)
    observed=json.loads(history(page));assert observed[:-1]==route and page.evaluate('d.program.completed')==completed+1
    page.locator('nav [data-route="history"]').click()
    assert page.locator('#sessionpage .journalstatus').first.inner_text()=='Terminée'
   print('DOSE_CONTINUITY',mode,story,json.dumps({'dose':data['dose'],'plan':data['plan']},ensure_ascii=False),flush=True)
  ctx.close();b.close()
finally:srv.shutdown()

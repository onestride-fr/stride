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
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.environ['STRIDE_CHROMIUM'],args=['--no-sandbox','--disable-dev-shm-usage','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
  ctx=b.new_context(timezone_id='Europe/Paris',viewport={'width':390,'height':844},service_workers='block')
  ctx.route('**/*',lambda r:r.continue_() if r.request.url.startswith(origin) else r.abort())
  page=ctx.new_page();page.set_default_timeout(12000);page.on('dialog',lambda x:x.accept())
  found=[]
  for freq in (2,3,4):
   for profile in ('clean','bonus','single','legacy'):
    day=freq*7
    page.goto(origin,wait_until='domcontentloaded');date(page,day)
    key=page.evaluate(r"""([freq,profile])=>{
     localStorage.clear();
     const g='Salle A fictive',now=Date.now(),day=86400000;
     const p={id:'tech-force',name:'Force fictive',focus:'strength',secondary:[],frequency:freq,weeks:8,completed:3*freq,total:8*freq,started:now-22*day,sessions:[],changes:[]};
     d={gym:g,birthDate:'1984-01-01',level:'regular',strideResistanceExperience:'new',strideGoalsConfirmed:true,
        strideGymConfirmed:true,focus:p.focus,secondary:[],preferredFrequency:freq,lastDuration:45,coachScreen:'none',
        sports:'Padel et vélo',sportFrequency:3,history:[],settings:{},readiness:[],health:[],photos:[],program:p,active:null};
     gyms={[g]:{present:['bike','leg','ham','hip','press','row','lat','shoulder','calf','curl','pec','eq_handle','eq_latbar','eq_dumbbells','eq_bench','eq_mat'],absent:[]}};
     profiles={current:'test',items:{test:{name:'Fictif',data:d},neighbor:{name:'Voisin',data:{marker:'protected',history:[]}}}};
     let k;
     for(let i=0;i<freq;i++){
       p.completed=3*freq+i;
       const s=coachPrescription(45,p,now);
       k=s.plan.find(k=>['press','row','leg','hip','lat','shoulder'].includes(k)&&s.details[k]?.techniqueIntro&&s.details[k]?.sets>=2);
       if(k)break;
     }
     if(!k)throw Error('No eligible strength movement in fixture');
     for(const [ix,n] of [15,8].entries()){
      if(profile==='single'&&ix===1)break;
      const h={gym:g,programId:p.id,sessionNumber:ix+1,sessionKind:'fullA',closureKind:'finished',
        start:now-n*day-2000,end:now-n*day,originalPlan:profile==='bonus'?['bike']:[k],
        originalPrescription:{[k]:{sets:3,reps:'8–10',rest:120,techniqueIntro:true}},
        feedback:{difficulty:'normal',fatigue:'medium'},
        logs:[1,2,3].map(setNumber=>({k,gym:g,kg:18,reps:9,setNumber,status:'complete',feel:'normal'}))};
      if(profile==='legacy')delete h.originalPlan;
      d.history.push(h);
     }
     document.querySelector('nav').style.visibility='';show('home');save();
     return k;
    }""",[freq,profile])
    before=history(page)
    page.locator('nav button[onclick="show(\'journey\')"]').click()
    page.locator('button[onclick="strideUpcomingSession()"]').click()
    dlg=page.locator('#strideUpcomingSession[open]');dlg.wait_for()
    expected=page.evaluate("""k=>{const p=d.program;const raw=strideRouteProgramAt(p,p.completed,strideRouteTarget());const alt=strideQaOrdinaryChoice(raw,strideRouteTarget(),p);return {dose:(alt||raw).details[k],plan:(alt||raw).plan};}""",key)
    assert expected['dose'] and any(expected['dose']['reps'] in row for row in dlg.locator('.stride-route-preview-row').all_inner_texts())
    dlg.get_by_role('button',name='Fermer',exact=True).click()
    page.evaluate("show('home')")
    page.get_by_role('button',name='C’est parti',exact=False).first.click()
    page.wait_for_function('!!d.active')
    act=page.evaluate("k=>({dose:d.active.prescription[k],plan:d.active.plan})",key)
    similar=profile=='clean' or mode=='stock' and profile in ('bonus','legacy')
    assert act==expected and history(page)==before and bool(act['dose'].get('techniqueIntro'))!=similar,(freq,profile,act,expected)
    assert page.evaluate("profiles.items.neighbor.data.marker==='protected'")
    if profile=='bonus':
     before_active=page.evaluate("JSON.stringify([d.active,d.program,d.history])")
     page.reload(wait_until='domcontentloaded');date(page,day)
     assert before_active==page.evaluate("JSON.stringify([d.active,d.program,d.history])")
     page.get_by_role('button',name=re.compile(r'^Reprendre\s*→$')).click()
     prior=json.loads(before);completed=page.evaluate('d.program.completed')
     complete(page,0,A)
     assert json.loads(history(page))[:-1]==prior and page.evaluate('d.program.completed')==completed+1
    found.append([freq,profile,key,act['dose']['sets'],act['dose']['reps'],act['dose']['rest'],act['dose'].get('cycleTarget')])
  print('FORCE_PROVENANCE '+json.dumps({'mode':mode,'cases':found}),flush=True)
finally:srv.shutdown()

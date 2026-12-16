"""Fictitious r265 profile and true Profile → Parcours → séance → Journal pathways."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from datetime import datetime,timezone,timedelta
import threading,sys,json,os,re
root=Path(sys.argv[1]);variant=sys.argv[2];orientation=sys.argv[3]
t0=datetime(2026,1,5,18,tzinfo=timezone.utc)
class Handler(SimpleHTTPRequestHandler):
 def __init__(self,*a,**kw):super().__init__(*a,directory=str(root),**kw)
 def log_message(self,*a):pass
srv=ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=srv.serve_forever,daemon=True).start()
origin=f'http://127.0.0.1:{srv.server_port}/'
def clock(page,ms):page.clock.set_fixed_time(datetime.fromtimestamp(ms/1000,timezone.utc))
def preview(page):
 page.locator('nav button[onclick="show(\'journey\')"]').click()
 page.locator('button[onclick="strideUpcomingSession()"]').click()
 dlg=page.locator('#strideUpcomingSession[open]');dlg.wait_for()
 rows=dlg.locator('.stride-route-preview-row').all_inner_texts()
 notice=dlg.locator('[data-stride-daily-advice]').all_inner_texts()
 dlg.get_by_role('button',name='Fermer',exact=True).click()
 return rows,notice
try:
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path=os.environ['STRIDE_CHROMIUM'],args=['--no-sandbox','--no-proxy-server','--disable-dev-shm-usage'])
  vp={'width':390,'height':844} if orientation=='portrait' else {'width':844,'height':390}
  ctx=b.new_context(timezone_id='Europe/Paris',viewport=vp,service_workers='block')
  ctx.route('**/*',lambda route:route.continue_() if route.request.url.startswith(origin) else route.abort())
  page=ctx.new_page();page.set_default_timeout(12000);dialogs=[];page.on('dialog',lambda d:(dialogs.append(d.message),d.accept()))
  cases=[
   {'level':level,'experience':exp,'sports':sports,'sportCount':sport,'freq':freq,
    'days':{2:[1,4],3:[1,3,5],4:[1,2,4,6]}[freq],'duration':mins,'preference':None}
   for freq,mins in [(2,35),(3,45),(4,60)]
   for level,exp,sports,sport in [('beginner','new','',0),('regular','new','Padel et course',3),('advanced','familiar','',0)]]
  cases += [dict(cases[3], preference='three', duration=60),dict(cases[5], preference='two'),dict(cases[4],experience=None)]
  cases += [dict(cases[0], kit='free'),dict(cases[1], kit='free')]
  out=[]
  for ident,case in enumerate(cases):
   page.goto(origin,wait_until='domcontentloaded');page.clock.set_fixed_time(t0)
   page.evaluate("""(f)=>{
    localStorage.clear();
    const venue='Salle fictive';
    d={gym:venue,birthDate:'1984-07-01',strideGymConfirmed:true,strideGoalsConfirmed:true,focus:'legs',secondary:['upper'],preferredFrequency:f.freq,stridePreferredWeekdays:f.days,lastDuration:f.duration,level:f.level,sports:f.sports,sportFrequency:f.sportCount,coachScreen:'none',history:[],health:[],photos:[],readiness:[],settings:{}};
    if(f.experience)d.strideResistanceExperience=f.experience;
    if(f.preference)d.strideSeriesPreference=f.preference;
    profiles={current:'synthetic',items:{synthetic:{name:'Témoin fictif',data:d},other:{name:'Autre profil fictif',data:{history:[],marker:'intact'}}}};
    gyms={[venue]:{present:['bike','leg','ham','hip','abduct','press','row','lowrow','lat','shoulder','calf','dbrow','dbpress','kbdead','kbgoblet','dbsplit','eq_handle','eq_latbar','eq_singlepulley','eq_highpulley','eq_dumbbells','eq_bench','eq_kettlebell'],absent:[]}};
    if(f.kit==='free'){
     const fixed=['leg','ham','hip','press','row','lowrow','lat','shoulder'];
     gyms[venue].present=gyms[venue].present.filter(k=>!fixed.includes(k));
     gyms[venue].absent=fixed;
    }
    document.querySelector('nav').style.visibility='';show('home');save();programDialog();programSetup();
   }""",case)
   page.locator('#pfreq').select_option(str(case['freq']))
   page.get_by_role('button',name='Accepter mon programme').click()
   base_rows,base_advice=preview(page)
   assert base_rows and not base_advice
   target=page.evaluate('strideRouteTarget()')
   planned=page.evaluate("""n=>{const p=d.program;const raw=strideRouteProgramAt(p,p.completed,n);const ordinary=strideQaOrdinaryChoice(raw,n,p);return ordinary?strideRouteOrdered(ordinary,strideRouteProgramKey(p,n),strideRouteFull(ordinary)):raw}""",target)
   assert planned['valid'],planned
   assert len(base_rows)==len(planned['plan']),(ident,base_rows,planned)
   for k,row in zip(planned['plan'],base_rows):
    dose=planned['details'][k]
    if dose.get('reps'):
     assert f"{dose['sets']} série" in row and dose['reps'] in row.replace(' rép.',''),(ident,k,row,dose)
   if case.get('kit')=='free':
    assert {'dbrow','dbpress','kbgoblet','kbdead'}.intersection(planned['plan']),planned
    assert not {'leg','ham','hip','press','row','lowrow','lat','shoulder'}.intersection(planned['plan']),planned
   weekly=page.evaluate("""n=>{const p=d.program;return Array.from({length:p.frequency},(_,i)=>{
    const z=strideRouteProgramAt(p,i,n);
    return {kind:z.kind,valid:z.valid,remaining:z.remaining,details:z.details,plan:z.plan}
   });}""",target)
   page.evaluate("show('home')")
   page.get_by_role('button',name='C’est parti',exact=False).first.click()
   page.wait_for_function('!!d.active')
   if ident==0:
    assert page.evaluate("!!d.active && !d.active.logs.length")
    page.evaluate("show('home')")
    page.get_by_role('button',name='Annuler le démarrage de la séance',exact=True).click()
    page.wait_for_function("!d.active && !d.history.length && d.program.completed===0")
    page.get_by_role('button',name='C’est parti',exact=False).first.click()
    page.wait_for_function('!!d.active')
   launched=page.evaluate("({plan:d.active.plan,details:d.active.prescription})")
   assert launched['plan']==planned['plan'],(ident,launched['plan'],planned['plan'])
   for k in launched['plan']:
    for field in ('sets','reps','rest'):
     assert launched['details'][k].get(field)==planned['details'][k].get(field),(ident,k,field,launched,planned)
   assert page.evaluate("d.program.completed===0 && !d.history.length")
   resumed=False
   for step in range(120):
    st=page.evaluate("""()=>({i:d.active.i,n:d.active.plan.length,rest:d.active.rest,now:Date.now(),timed:!!document.querySelector('#strideCardioAction')})""")
    if st['i']>=st['n']:break
    if st['rest']:
     clock(page,max(st['rest'],st['now'])+1000)
     if page.evaluate('!!d.active.rest'):page.locator('button[onclick="strideFinishExerciseRest(d.active)"]').click()
     continue
    if st['timed']:
     btn=page.locator('#strideCardioAction');btn.click();end=page.evaluate('d.active.cardioTimer.end')
     clock(page,end+1000);page.evaluate('strideUpdateCardioAction()');btn.click();continue
    page.locator('#kg').fill('18');page.locator('#reps').fill('9');page.locator('#strideWorkSetAction').click()
    if ident in (3,8) and not resumed:
     before=page.evaluate("JSON.stringify([d.active.plan,d.active.prescription,d.active.logs,d.history,d.program.id])")
     now=page.evaluate('Date.now()')
     page.reload(wait_until='domcontentloaded');clock(page,now)
     assert before==page.evaluate("JSON.stringify([d.active.plan,d.active.prescription,d.active.logs,d.history,d.program.id])")
     page.get_by_role('button',name=re.compile(r'^Reprendre\s*→$')).click()
     resumed=True
     if ident==8:
      page.evaluate("show('home')")
      page.get_by_role('button',name='Recommencer la séance',exact=True).click()
      page.wait_for_function("d.active && !d.active.logs.length && d.active.i===0 && d.program.completed===0 && !d.history.length")
      assert page.evaluate("d.active.plan")==launched['plan']
      if page.evaluate("page")=="home":
       page.get_by_role('button',name=re.compile(r'^Reprendre\s*→$')).click()
      else:
       assert page.evaluate("page")=="train"
   assert ident not in (3,8) or resumed
   assert page.evaluate('d.active.i===d.active.plan.length')
   page.locator('button[onclick="finish()"]').click()
   page.get_by_role('button',name='Enregistrer mon bilan').click();page.wait_for_function('!d.active')
   page.locator('nav [data-route="history"]').click()
   assert page.locator('#sessionpage .journalstatus').first.inner_text()=='Terminée'
   h=page.evaluate("""()=>{const h=d.history.at(-1);return {done:d.program.completed,sets:h.logs.filter(x=>x.kg>0).map(x=>[x.k,x.kg,x.reps]),plan:h.originalPlan,other:profiles.items.other.data.marker,program:d.program.id,historyID:h.programId};}""")
   assert h['done']==1 and h['sets'] and h['other']=='intact' and h['program']==h['historyID']
   out.append({'case':case,'preview':base_rows,'weekly':weekly,'launch':launched,'journal':h})
   print('CASE '+str(ident)+' '+str(case),flush=True)
  print('EVIDENCE '+json.dumps(out,ensure_ascii=False),flush=True)
  ctx.close();b.close()
finally:srv.shutdown()

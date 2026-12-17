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


try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.environ['STRIDE_CHROMIUM'],args=['--no-sandbox','--disable-dev-shm-usage','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
  out=[]
  for experience in ('new','familiar'):
   for freq in (2,3,4,5,6):
    for effort in ('neutral','moderate','hard','hard-light'):
     ctx=b.new_context(timezone_id='Europe/Paris',viewport={'width':390,'height':844},service_workers='block')
     ctx.route('**/*',lambda r:r.continue_() if r.request.url.startswith(origin) else r.abort())
     page=ctx.new_page();page.set_default_timeout(12000);page.on('dialog',lambda dialog:dialog.accept())
     page.goto(origin,wait_until='domcontentloaded');date(page,20)
     page.evaluate(r"""([experience,freq])=>{
      localStorage.clear();const gym='Salle fictive',now=Date.now(),day=86400000;
      const p={id:'rec-real',name:'Fictif',focus:'glutes',secondary:['upper'],frequency:freq,weeks:8,completed:freq,total:freq*8,started:now-16*day,sessions:[],changes:[],gym};
      d={name:'Profil fictif',history:[],programHistory:[],health:[],photos:[],settings:{},active:null,focus:p.focus,secondary:p.secondary,level:experience==='new'?'regular':'advanced',
       preferredFrequency:freq,birthDate:'1990-01-01',gym,coachScreen:'none',lastDuration:60,readiness:[],externalSports:[],sportFrequency:2,sports:'Padel et vélo',strideGymConfirmed:true,strideGoalsConfirmed:true,
       strideResistanceExperience:experience,program:p};
      gyms={[gym]:{present:['bike','press','row','lat','shoulder','ham','leg','hip','calf','curl','tri','pec','abduct','kick','eq_handle','eq_latbar','eq_dumbbells','eq_bench','eq_mat'],absent:[]}};
      for(let i=0;i<freq;i++){
       p.completed=freq+i;
       const s=coachPrescription(60,p,now);
       if(s.valid&&s.plan.includes('hip')&&!s.supplemental)break;
      }
      profiles={items:{fixture:{name:d.name,data:d},neighbor:{name:'Voisin',data:{marker:'unchanged',history:[]}}},current:'fixture'};
      document.querySelector('nav').style.visibility='';show('home');save();
     }""",[experience,freq])
     page.locator('nav button[onclick="show(\'journey\')"]').click()
     if effort!='neutral':
      page.get_by_role('button',name='Consulter le programme',exact=True).click()
      page.locator('#programdialog[open]').get_by_role('button',name='Sport hors OneStride',exact=True).click()
      dlg=page.locator('#activitydialog[open]')
      dlg.locator('#exttype').select_option('cycling')
      dlg.locator('#extminutes').fill('55')
      dlg.locator('#exteffort').select_option('hard' if effort=='hard-light' else effort)
      dlg.get_by_role('button',name='Enregistrer',exact=True).click()
      assert page.evaluate("d.externalSports.length===1 && d.history.length===0")
      assert page.evaluate("externalExposure(Date.now()).hard")==(effort in ('hard','hard-light'))
      dlg.get_by_role('button',name='Fermer',exact=True).click()
      page.keyboard.press('Escape');page.locator('#programdialog[open]').wait_for(state='hidden')
     before=page.evaluate("JSON.stringify([d.program,d.history])")
     page.locator('button[onclick="strideUpcomingSession()"]').click()
     preview=page.locator('#strideUpcomingSession[open]')
     normal_preview=preview.locator('[data-stride-normal-program-choice]').count()
     preview.get_by_role('button',name='Fermer',exact=True).click()
     assert before==page.evaluate("JSON.stringify([d.program,d.history])")
     page.evaluate("show('home')")
     page.get_by_role('button',name='C’est parti',exact=False).first.click()
     dlg=page.locator('#launchadvice[open]')
     maintain=dlg.locator('[data-stride-ordinary-launch]')
     if maintain.count():
      assert 'activité sportive exigeante' in dlg.inner_text() and normal_preview
      short=dlg.locator('[data-stride-ordinary-short]')
      if effort=='hard-light' and short.count():short.click();selection='light'
      else:maintain.click();selection='maintained'
     else:selection='direct'
     try:page.wait_for_function('!!d.active')
     except Exception as e:
      print('FAIL_STATE',experience,freq,effort,selection,page.locator('#launchadvice[open]').all_inner_texts(),page.evaluate('d.externalSports'),flush=True);raise
     assert page.evaluate("!d.active.supplemental && d.active.plan.length && d.history.length===0")
     assert page.evaluate("d.active.programId===d.program.id&&profiles.items.neighbor.data.marker==='unchanged'")
     result={'experience':experience,'frequency':freq,'effort':effort,'selection':selection,'normalPreview':bool(normal_preview),'plan':page.evaluate('d.active.plan'),'dose':page.evaluate('d.active.prescription')}
     out.append(result);print('SCENARIO',experience,freq,effort,selection,flush=True);ctx.close()
  assert any(r['selection']=='maintained' and r['effort']=='hard' for r in out),out
  assert all(r['selection']=='direct' for r in out if r['effort'] in ('neutral','moderate')),out
  assert any(r['selection']=='light' and r['effort']=='hard-light' for r in out),out
  print('EXTERNAL_REC '+json.dumps(out,ensure_ascii=False),flush=True)
  b.close()
finally:srv.shutdown()

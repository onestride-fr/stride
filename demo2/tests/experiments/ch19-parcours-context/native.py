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
def wire(page,level,story):
 page.clock.set_fixed_time(t0+timedelta(days=20))
 page.evaluate(r"""([level,story])=>{
 const gym='Salle fictive',now=Date.now(), day=86400000, focus=story==='event'?'sport':'glutes';
 const completed=story==='return'?0:3;
 const p={id:'rec19-context',name:'Programme fictif',focus,secondary:['upper'],frequency:3,weeks:8,completed,total:24,
  started:now-28*day,sessions:[],changes:[],gym,strideWeekdays:story==='regular'?[0,2,4]:[1,3,5]};
 if(story==='event')Object.assign(p,{eventDate:localDay(now+4*day),eventName:'Course fictive',sports:'Course à pied'});
 d={name:'Profil fictif',history:[],programHistory:[],health:[],photos:[],settings:{},active:null,focus:p.focus,secondary:p.secondary,level,
  lastDuration:60,preferredFrequency:3,stridePreferredWeekdays:p.strideWeekdays,birthDate:'1990-01-01',gym,theme:'green',coachScreen:'none',
  readiness:[],externalSports:[],sportFrequency:2,sports:'Padel et vélo',strideGymConfirmed:true,strideGoalsConfirmed:true,
  strideResistanceExperience:level==='advanced'?'familiar':'new',program:p};
 gyms={[gym]:{present:['bike','press','row','lat','shoulder','ham','leg','hip','calf','curl','tri','pec','abduct','kick','eq_handle','eq_latbar','eq_dumbbells','eq_bench','eq_mat'],absent:[]}};
 profiles={items:{fixture:{name:d.name,data:d},neighbor:{name:'Voisin',data:{marker:'unchanged',history:[]}}},current:'fixture'};
 const at=now-2*day, hip={sets:2,reps:'8–12',rest:90};
 const log={id:'archived1',start:at-20*60000,end:at,gym,programId:p.id,sessionNumber:1,sessionKind:'lowerA',closureKind:'finished',
  originalPlan:['hip'],originalPrescription:{hip},feedback:{difficulty:'normal',fatigue:'medium'},logs:[{k:'hip',gym,setNumber:1,kg:18,reps:9,status:'complete',feel:'normal'}]};
 if(['legacy','atypical','real','regular','mixed','event'].includes(story))d.history.push(log);
 if(story==='legacy'){delete log.originalPlan;delete log.originalPrescription;}
 if(story==='atypical'){log.once={focus:'legs'};log.programId=null;log.closureKind='interrupted';log.partial=true;}
 if(story==='mixed'){d.externalSports=[{id:now-4*day,date:now-4*day,type:'cycling',minutes:35,effort:'moderate'}];}
 if(story==='event'){d.externalSports=[{id:now+3*day,date:now+3*day,type:'cycling',minutes:55,effort:'hard'}];localStorage.setItem('onestride-goal-pilot:fixture','on');}
 document.querySelector('nav').style.visibility='';show('home');save();
 }""",[level,story])
def add_sport(page,effort):
 page.get_by_role('button',name='Consulter le programme',exact=True).click()
 page.get_by_role('button',name='Sport hors OneStride').click()
 dlg=page.locator('#activitydialog[open]')
 dlg.locator('#exttype').select_option('cycling');dlg.locator('#extminutes').fill('55')
 dlg.locator('#extdate').fill((t0+timedelta(days=20,hours=-17)).strftime('%Y-%m-%dT%H:%M'))
 dlg.locator('#exteffort').select_option(effort)
 dlg.get_by_role('button',name='Enregistrer',exact=True).click()
 assert page.evaluate("externalSportEvents().some(x=>x.effort===d.externalSports.at(-1).effort)")
 dlg.get_by_role('button',name='Fermer',exact=True).click()
 page.locator('#programdialog').get_by_role('button',name='Retour',exact=True).click()
def preview(page,selector):
 page.locator(selector).click()
 dlg=page.locator('#strideUpcomingSession[open]')
 note=dlg.locator('[data-stride-parcours-recovery-context]')
 message=''
 if note.count():
  note.get_by_text('Repères pour cette séance',exact=True).click()
  message=note.inner_text()
 entry=dlg.locator('.stride-route-preview-row').all_inner_texts()
 dlg.get_by_role('button',name='Fermer',exact=True).click()
 return [entry,message]
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.environ['STRIDE_CHROMIUM'],args=['--no-sandbox','--disable-dev-shm-usage','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
  out=[]
  for level in ('regular','advanced'):
   for story in ('return','legacy','atypical','real','event','mixed','regular'):
    ctx=b.new_context(timezone_id='Europe/Paris',viewport={'width':390,'height':844},service_workers='block')
    ctx.route('**/*',lambda r:r.continue_() if r.request.url.startswith(origin) else r.abort())
    page=ctx.new_page();page.set_default_timeout(7500)
    page.goto(origin,wait_until='domcontentloaded');wire(page,level,story)
    page.locator('nav [data-route="journey"]').click()
    if story in ('real','mixed'):add_sport(page,'hard')
    if story=='event':assert page.evaluate('externalSportEvents().length===0')
    before=page.evaluate("JSON.stringify([d.program,d.history,d.externalSports,profiles.items.neighbor])")
    cur=preview(page,'button[onclick="strideUpcomingSession()"]')
    slot=page.evaluate('d.program.completed+1')
    fut=preview(page,f'button[onclick="strideUpcomingSession({slot})"]')
    assert page.evaluate("JSON.stringify([d.program,d.history,d.externalSports,profiles.items.neighbor])")==before
    if mode=='candidate':
     assert ('hors de tes jours habituels' in cur[1])==(story!='regular'),(level,story,cur)
     assert ('ne contient pas encore' in cur[1])==(story in ('return','legacy','atypical')),(level,story,cur)
     assert ('événement à venir' in cur[1])==(story=='event') and ('événement à venir' in fut[1])==(story=='event'),(level,story,cur,fut)
     assert ('exigeante a été enregistrée' in cur[1])==(story in ('real','mixed')),(level,story,cur)
     assert ('ne prédisent pas' in fut[1])==(story in ('real','mixed')),(level,story,fut)
    else:assert not cur[1] and not fut[1],(level,story)
    page.locator('nav [data-route="home"]').click()
    page.get_by_role('button',name='C’est parti',exact=False).first.click()
    normal=page.locator('#launchadvice[open] [data-stride-ordinary-launch]')
    if normal.count(): normal.click()
    else:
     explicit=page.locator('#launchadvice[open] button').filter(has_text=re.compile(r'Maintenir|séance prévue'))
     if explicit.count(): explicit.first.click()
    page.wait_for_function('!!d.active')
    assert page.evaluate("JSON.stringify([d.program,d.history,d.externalSports,profiles.items.neighbor])")==before
    out.append([level,story,cur[0],fut[0],page.evaluate("JSON.stringify([d.active.programId,d.active.plan,d.active.prescription,d.active.supplemental])")])
    print('CONTEXT19_CASE',mode,level,story,cur[1],fut[1],flush=True)
    ctx.close()
  print('CONTEXT19 '+json.dumps(out,ensure_ascii=False));b.close()
finally:srv.shutdown()

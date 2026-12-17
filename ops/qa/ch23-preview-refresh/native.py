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

def setup(page):
 date(page,20)
 page.evaluate(r"""([A,B])=>{
  const now=Date.now(),p={id:'fictif-ch23',name:'Dos fictif',focus:'back',secondary:['legs'],frequency:3,weeks:8,
   completed:3,started:now-16*86400000,total:24,sessions:[],changes:[],gym:A};
  d={name:'Profil fictif',history:[],programHistory:[],gym:A,birthDate:'1986-01-01',focus:p.focus,secondary:p.secondary,level:'advanced',
   strideGymConfirmed:true,strideGoalsConfirmed:true,preferredFrequency:3,lastDuration:75,coachScreen:'none',readiness:[],health:[],photos:[],settings:{},
   strideResistanceExperience:'familiar',program:p};
  const common=['bike','press','row','lat','shoulder','ham','leg','hip','calf','curl','tri','abduct','kick','eq_latbar','eq_handle','eq_bench','eq_mat'];
  const pull=Object.keys(E).filter(k=>muscleFor(k)==='back'&&k!=='cablelatbar');
  gyms={[A]:{present:common,absent:[]},[B]:{present:common.filter(k=>!pull.includes(k)),absent:[...pull,'eq_highpulley','eq_doublepulley']}};
  const end=now-7*86400000;
  d.history=[{id:'ancien',start:end-200000,end,gym:A,programId:p.id,sessionNumber:1,sessionKind:'upperA',closureKind:'finished',
   originalPlan:['lat','cablelatbar'],originalPrescription:{lat:{sets:2,reps:'8–12',rest:90},cablelatbar:{sets:2,reps:'8–12',rest:90}},
   feedback:{difficulty:'normal',fatigue:'medium'},logs:['lat','cablelatbar'].flatMap(k=>[1,2].map(setNumber=>({
    k,gym:A,setNumber,kg:k==='lat'?37:31,reps:10,status:'complete',feel:'normal',date:end-1000
   })))}];
  profiles={current:'fixture',items:{fixture:{name:d.name,data:d},neighbor:{name:'Voisin fictif',data:{marker:'intact',history:[]}}}};
  document.querySelector('nav').style.visibility='';show('home');save();
 }""",[A,B])
def view(page):
 page.locator('nav [data-route="journey"]').click()
 page.locator('button[onclick="strideUpcomingSession()"]').click()
 return page.locator('#strideUpcomingSession[open]')
def reveal(dlg):
 dt=dlg.locator('[data-stride-equipment-note]')
 if dt.count():dt.locator('summary').click()
 return dt
def p0(page):return page.evaluate("JSON.stringify([d.program,d.history,profiles.items.neighbor])")
def snap(page):return page.evaluate("""()=>{const p=d.program,t=strideRouteTarget(),s=strideRouteProgramAt(p,p.completed,t);
 const o=strideQaOrdinaryChoice(s,t,p),actual=o?strideRouteOrdered(o,strideRouteProgramKey(p,t),strideRouteFull(o)):s;
 return {plan:actual.plan,dose:actual.details,kind:actual.kind,uncovered:!actual.plan.some(k=>muscleFor(k)==='back')};}""")
def open_settings(page,dlg):
 x=reveal(dlg)
 if mode=='candidate':
  x.get_by_role('button',name='Gérer le lieu et le matériel').click()
 else:
  dlg.get_by_role('button',name='Fermer',exact=True).click()
  page.locator('nav [data-route="home"]').click()
  page.get_by_role('button',name=re.compile('Lieu')).first.click()
 settings=page.locator('#dashsettings[open]');settings.wait_for()
 assert not dlg.count()
 return settings
def guide(page,dlg,key):
 title=page.evaluate('k=>strideRouteExerciseName(k)',key)
 dlg.locator('.stride-route-preview-row').filter(has_text=title).locator('button[onclick^="strideExerciseInfo"]').first.click()
 box=page.locator('#strideExerciseInfo[open]')
 note=box.locator('[data-stride-guide-equipment]')
 text=note.inner_text() if note.count() else ''
 box.get_by_role('button',name='Fermer',exact=True).click()
 return text
def launch(page):
 page.locator('nav [data-route="home"]').click();page.get_by_role('button',name='C’est parti',exact=False).first.click()
 b=page.locator('#launchadvice[open] [data-stride-ordinary-launch]')
 if b.count():b.click()
 page.wait_for_function('!!d.active')
 return page.evaluate("()=>({plan:d.active.plan,dose:d.active.prescription,gym:d.active.gym})")
def seek(page,key):
 for _ in range(50):
  x=page.evaluate("""()=>({key:d.active.plan[d.active.i],i:d.active.i,n:d.active.plan.length,rest:d.active.rest,
    timed:!!document.querySelector('#strideCardioAction')})""")
  assert x['i']<x['n'],(x,key)
  if x['rest']:
   advance(page,x['rest']+1000)
   if page.evaluate('!!d.active.rest'):page.locator(rest).click()
  elif x['timed']:
   b=page.locator('#strideCardioAction');b.click();advance(page,page.evaluate('d.active.cardioTimer.end')+1000)
   page.evaluate('strideUpdateCardioAction()');b.click()
  elif x['key']==key:
   return [page.locator('#kg').input_value(),page.locator('[data-stride-foreign-load]').all_inner_texts()]
  else:
   page.locator('#kg').fill('17');page.locator('#reps').fill('9');page.locator('#strideWorkSetAction').click()
 raise AssertionError('could not reach station')
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.environ['STRIDE_CHROMIUM'],args=['--no-sandbox','--disable-dev-shm-usage','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
  out=[]
  for size in ((390,844),(844,390)):
   ctx=b.new_context(timezone_id='Europe/Paris',viewport={'width':size[0],'height':size[1]},service_workers='block')
   rejected=[];ctx.route('**/*',lambda r:r.continue_() if r.request.url.startswith(origin) else (rejected.append(r.request.method),r.abort()))
   page=ctx.new_page();page.set_default_timeout(12000);page.on('dialog',lambda d:d.accept());page.goto(origin,wait_until='domcontentloaded')
   setup(page);saved=p0(page)
   d0=view(page);planA=snap(page);assert not planA['uncovered']
   if mode=='candidate':
    dt=reveal(d0);assert dt.locator('[data-stride-equipment-gap]').count()==0
    # Positive Guide state for an actually selected, explicitly confirmed machine.
    key=next(k for k in planA['plan'] if k in ('row','lat'))
    assert 'Matériel confirmé' in guide(page,d0,key)
    dt.locator('summary').click()
   settings=open_settings(page,d0)
   settings.locator('select[onchange^="selectGym"]').select_option(B)
   page.wait_for_function("g=>d.gym===g&&document.querySelector('#dashsettings select').value===g",arg=B)
   settings.get_by_role('button',name='Retour',exact=True).click();assert saved==p0(page)
   d1=view(page);missing=snap(page);assert missing['uncovered'],missing
   dt=reveal(d1)
   if mode=='candidate':
    assert 'déclare indisponibles' in dt.locator('[data-stride-equipment-gap]').inner_text()
    assert dt.locator('[data-stride-equipment-substitution]').count()==0
   if dt.count():dt.locator('summary').click()
   settings=open_settings(page,d1)
   settings.get_by_role('button',name='Équipements du club').click()
   inv=page.locator('#inventorydialog[open]')
   inv.wait_for()
   label=inv.get_by_text(re.compile(r'^Poulies.*Poulie haute(?: · À vérifier)?
   inv.get_by_role('button',name='Terminé',exact=True).click()
   assert page.evaluate("exercisePresent('cablelatbar')&&safeAvailable('cablelatbar')&&!safeAvailable('lat')")
   assert saved==p0(page)
   d2=view(page);after=snap(page);assert 'cablelatbar' in after['plan'] and not after['uncovered'],after
   dt=reveal(d2)
   if mode=='candidate':
    sub=dt.locator('[data-stride-equipment-substitution]')
    assert sub.count()==1 and 'confirmé' in sub.inner_text()
    assert dt.locator('[data-stride-equipment-gap]').count()==0
    assert 'ne reprend pas la charge' in guide(page,d2,'cablelatbar')
   d2.get_by_role('button',name='Fermer',exact=True).click()
   active=launch(page);assert active=={'plan':after['plan'],'dose':after['dose'],'gym':B},(after,active)
   recalled=seek(page,'cablelatbar')
   assert recalled[0] in ('','0') and all('37' not in t for t in recalled[1]),recalled
   assert p0(page)==saved
   out.append([size,planA,missing,after,active,recalled])
   print('EQ23',mode,size,'confirmed venue A, no pulls in B, pulley substitute in B with no inherited load',flush=True)
   ctx.close()
  print('EQ23_RESULT '+json.dumps(out,ensure_ascii=False));b.close()
finally:srv.shutdown()
))
   print('INV23_SHAPE',mode,inv.get_by_text(re.compile('Poulie haute')).all_text_contents(),flush=True)
   label.first.locator('..').locator('select').select_option('present')
   inv.get_by_role('button',name='Terminé',exact=True).click()
   assert page.evaluate("exercisePresent('cablelatbar')&&safeAvailable('cablelatbar')&&!safeAvailable('lat')")
   assert saved==p0(page)
   d2=view(page);after=snap(page);assert 'cablelatbar' in after['plan'] and not after['uncovered'],after
   dt=reveal(d2)
   if mode=='candidate':
    sub=dt.locator('[data-stride-equipment-substitution]')
    assert sub.count()==1 and 'confirmé' in sub.inner_text()
    assert dt.locator('[data-stride-equipment-gap]').count()==0
    assert 'ne reprend pas la charge' in guide(page,d2,'cablelatbar')
   d2.get_by_role('button',name='Fermer',exact=True).click()
   active=launch(page);assert active=={'plan':after['plan'],'dose':after['dose'],'gym':B},(after,active)
   recalled=seek(page,'cablelatbar')
   assert recalled[0] in ('','0') and all('37' not in t for t in recalled[1]),recalled
   assert p0(page)==saved
   out.append([size,planA,missing,after,active,recalled])
   print('EQ23',mode,size,'confirmed venue A, no pulls in B, pulley substitute in B with no inherited load',flush=True)
   ctx.close()
  print('EQ23_RESULT '+json.dumps(out,ensure_ascii=False));b.close()
finally:srv.shutdown()

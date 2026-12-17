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


cases=[]
for focus,key in [('chest','press'),('glutes','hip')]:
 for freq,mins in [(2,45),(3,60),(4,60)]:
  for story in ['good','bonus','different-rest','hard','quiet','interrupted']:
   cases.append((focus,key,freq,mins,story))
cases += [('chest','press',3,35,'good'),('glutes','hip',3,35,'good'),
 ('chest','press',3,60,'unstarted'),('glutes','hip',3,60,'unknown'),('glutes','hip',3,45,'home'),('glutes','hip',2,45,'bonus-hard'),('glutes','hip',2,45,'interrupted-hard')]
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.environ['STRIDE_CHROMIUM'],args=['--no-sandbox','--disable-dev-shm-usage','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
  ctx=b.new_context(timezone_id='Europe/Paris',viewport={'width':390,'height':844},service_workers='block')
  ctx.route('**/*',lambda r:r.continue_() if r.request.url.startswith(origin) else r.abort())
  page=ctx.new_page();page.set_default_timeout(12000);page.on('dialog',lambda dialog:dialog.accept())
  out=[]
  for case in cases:
   focus,key,freq,mins,story=case
   page.goto(origin,wait_until='domcontentloaded');date(page,20)
   core=page.evaluate(r"""([focus,k,freq,mins,story])=>{
    localStorage.clear();
    const gym=story==='home'?'Maison':'Salle A fictive',now=Date.now(),day=86400000;
    const p={id:'dose-quality',name:'Test',focus,secondary:[],frequency:freq,weeks:8,completed:0,total:freq*8,started:now-16*day,sessions:[],changes:[],gym};
    d={name:'Profil fictif',history:[],programHistory:[],health:[],photos:[],settings:{},active:null,focus,secondary:[],level:'regular',preferredFrequency:freq,birthDate:'1990-01-01',gym,coachScreen:'none',lastDuration:mins,readiness:[],externalSports:[],sportFrequency:story==='quiet'?0:2,sports:story==='quiet'?'':'Padel et vélo',strideGymConfirmed:true,strideGoalsConfirmed:true,strideResistanceExperience:'new',program:p};
    if(story==='unknown')delete d.strideResistanceExperience;
    if(story==='home')d.homeEquipment=['floor','mat'];
    gyms={[gym]:{present:['bike','press','row','lat','shoulder','ham','leg','hip','calf','curl','tri','pec','abduct','kick','eq_handle','eq_latbar','eq_dumbbells','eq_bench','eq_mat'],absent:[]}};
    profiles={items:{fixture:{name:d.name,data:d},neighbor:{name:'Voisin',data:{marker:'unchanged',history:[]}}},current:'fixture'};
    let visit=null;
    if(story!=='home'&&story!=='unstarted'){
     for(let i=0;i<freq;i++){
      p.completed=freq+i;
      const s=coachPrescription(mins,p,now);
      if(s.plan.includes(k)){visit=s.details[k];break;}
     }
     if(!visit)throw Error('Missing fixture anchor '+[focus,k,freq,mins,story,coachPrescription(mins,p,now).plan]);
     if(story!=='unknown'){
      d.history=[9,4].map((n,i)=>({id:'arch'+i,start:now-n*day-24e5,end:now-n*day,gym,programId:p.id,sessionNumber:i+1,sessionKind:'fullA',closureKind:story.startsWith('interrupted')&&i===0?'interrupted':'finished',partial:story.startsWith('interrupted')&&i===0,
       originalPlan:story.startsWith('bonus')&&i===0?['row']:[k],
       originalPrescription:{[k]:{sets:2,reps:'8–12',rest:visit.rest+(story==='different-rest'&&i===0?15:0)}},
       feedback:{fatigue:'medium',difficulty:'normal'},
       logs:[1,2].map(setNumber=>({k,gym,setNumber,kg:18,reps:9,status:'complete',feel:story==='hard'&&i===0?'hard':'normal'}))}));
     }
    }
    if(story.endsWith('-hard'))d.externalSports=[{id:now-3e6,date:now-3e6,type:'cycling',minutes:55,effort:'hard'}];
    document.querySelector('nav').style.visibility='';show('home');save();
    return {preview:coachPrescription(mins,p,now).plan,priority:muscleFor(k)};
   }""",case)
   prior=history(page); ident=identity(page)
   page.locator('nav button[onclick="show(\'journey\')"]').click()
   page.locator('button[onclick="strideUpcomingSession()"]').click()
   dlg=page.locator('#strideUpcomingSession[open]');dlg.wait_for()
   rows=dlg.locator('.stride-route-preview-row').all_inner_texts()
   progression=dlg.locator('[data-stride-progression]').all_inner_texts()
   dlg.get_by_role('button',name='Fermer',exact=True).click()
   page.evaluate("show('home')")
   page.get_by_role('button',name='C’est parti',exact=False).first.click()
   choice=page.locator('#launchadvice[open] [data-stride-ordinary-launch]')
   if story.endswith('-hard'):assert choice.count(),story
   if choice.count():choice.click()
   page.wait_for_function('!!d.active')
   data=page.evaluate("({plan:d.active.plan,details:d.active.prescription})")
   assert history(page)==prior and identity(page)==ident and page.evaluate("profiles.items.neighbor.data.marker==='unchanged'")
   dose=data['details'].get(key)
   if dose:
    title=page.evaluate("k=>E[k][0]",key)
    assert any(f"{dose['sets']} série" in row and title in row for row in rows),(case,rows,data)
   if story in ('bonus','interrupted','bonus-hard','interrupted-hard') and dose:assert dose['sets']<=2,(case,dose)
   if story=='good' and freq==3 and mins==60:
    before=page.evaluate("JSON.stringify([d.active.plan,d.active.prescription,d.active.logs,d.program,d.history])")
    page.reload(wait_until='domcontentloaded');date(page,20)
    assert before==page.evaluate("JSON.stringify([d.active.plan,d.active.prescription,d.active.logs,d.program,d.history])")
    page.get_by_role('button',name=re.compile(r'^Reprendre\s*→$')).click()
    archived=json.loads(prior);completed=page.evaluate('d.program.completed')
    complete(page,0,A)
    assert json.loads(history(page))[:-1]==archived and page.evaluate('d.program.completed')==completed+1
   out.append([case,dose,data['plan'],data['details'],progression])
   print('CASE',case,'sets=',dose and dose['sets'],flush=True)
  print('DOSE_NEW '+json.dumps(out,ensure_ascii=False),flush=True)
  ctx.close();b.close()
finally:srv.shutdown()

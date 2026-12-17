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


cases=[('eligible',2,'new'),('eligible',3,'new'),('eligible',4,'returning'),
 ('one',3,'new'),('one-family',3,'new'),('bonus',3,'new'),('replacement',3,'new'),
 ('other-venue',3,'new'),('missing-station',3,'new'),('rest-different',3,'new'),('fatigue',3,'new'),
 ('outside-hard',3,'new'),('restrict',3,'new'),('familiar',3,'familiar'),('unknown',3,'unknown'),('unstarted',3,'new'),('consent',3,'new')]
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.environ['STRIDE_CHROMIUM'],args=['--no-sandbox','--disable-dev-shm-usage','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
  out=[]
  for story,freq,experience in cases:
   ctx=b.new_context(timezone_id='Europe/Paris',viewport={'width':390,'height':844},service_workers='block')
   ctx.route('**/*',lambda r:r.continue_() if r.request.url.startswith(origin) else r.abort())
   page=ctx.new_page();page.set_default_timeout(12000);page.on('dialog',lambda dialog:dialog.accept())
   page.goto(origin,wait_until='domcontentloaded');date(page,20)
   keys=page.evaluate(r"""([story,freq,experience])=>{
    localStorage.clear();const gym='Salle fictive',now=Date.now(),day=86400000;
    const p={id:'review-tech',name:'Fictif',focus:'balanced',secondary:[],frequency:freq,weeks:8,completed:story==='unstarted'?0:2*freq,total:freq*8,started:now-16*day,sessions:[],changes:[],gym};
    d={name:'Profil fictif',history:[],programHistory:[],health:[],photos:[],settings:{},active:null,focus:p.focus,secondary:[],level:experience==='familiar'?'advanced':'regular',
    lastDuration:60,preferredFrequency:freq,birthDate:'1990-01-01',gym,theme:'green',coachScreen:'none',
    readiness:[],externalSports:[],sportFrequency:2,sports:'Padel et vélo',strideGymConfirmed:true,strideGoalsConfirmed:true,
    strideSeriesPreference:'two',program:p};
    if(experience!=='unknown')d.strideResistanceExperience=experience;
    gyms={[gym]:{present:['bike','press','row','lat','shoulder','ham','leg','hip','calf','curl','tri','pec','abduct','kick','eq_handle','eq_latbar','eq_dumbbells','eq_bench','eq_mat'],absent:[]}};
    profiles={items:{fixture:{name:d.name,data:d},neighbor:{name:'Voisin',data:{marker:'unchanged',history:[]}}},current:'fixture'};
    const choice=()=>{
     const n=strideRouteTarget(),raw=strideRouteProgramAt(p,p.completed,n),x=strideQaOrdinaryChoice(raw,n,p);
     return x?strideRouteOrdered(x,strideRouteProgramKey(p,n),strideRouteFull(x)):raw;
    };
    const seen=new Set(),spec=choice();
    let ks=spec.plan.filter(k=>{
     const m=movementPatterns[k],ok=!seen.has(m)&&['press','row','leg','hip','lat','shoulder','ham','lowrow','highrow'].includes(k)&&spec.details[k].sets>=2;
     if(ok)seen.add(m);return ok;
    }).slice(0,2);
    if(ks.length!==2)throw Error('Missing fixture anchors '+JSON.stringify([story,freq,spec.plan]));
    if(story==='one-family')ks=ks.slice(0,1);
    if(story!=='unstarted'){
     const destination=story==='other-venue'?'Autre fictive':gym;
     for(const [i,n] of (story==='one'?[4]:[9,4]).entries()){
      const goal=Object.fromEntries(ks.map(k=>[k,{...spec.details[k]}]));
      if(story==='rest-different'&&i===0)goal[ks[0]].rest+=15;
      d.history.push({id:'arch'+i,start:now-n*day-24e5,end:now-n*day,gym:destination,programId:p.id,sessionNumber:i+1,sessionKind:'fullA',closureKind:'finished',
       originalPlan:story==='bonus'&&i===0?ks.slice(1):ks,originalPrescription:goal,
       skipEvents:story==='replacement'&&i===0?[{k:ks[0],reason:'replacement',replacement:'calf'}]:[],
       feedback:{fatigue:story==='fatigue'&&i===0?'high':'medium',difficulty:'normal'},
       logs:ks.flatMap(k=>Array.from({length:goal[k].sets},(_,j)=>({k,gym:destination,setNumber:j+1,kg:18,reps:9,status:'complete',feel:'normal'})))});
     }
    }
    const updated=choice();
    for(const [i,entry] of d.history.entries())for(const k of ks){
     if(!updated.details?.[k])continue;
     entry.originalPrescription[k].reps=updated.details[k].reps;
     entry.originalPrescription[k].rest=updated.details[k].rest+(story==='rest-different'&&i===0&&k===ks[0]?15:0);
    }
    if(story==='missing-station'){
     gyms[gym].present=gyms[gym].present.filter(k=>k!==ks[0]);gyms[gym].absent.push(ks[0]);
    }
    if(story==='outside-hard')d.externalSports=[{id:now-3e6,date:now-3e6,type:'cycling',minutes:55,effort:'hard'}];
    if(story==='restrict')d.movementRestrictions=['overhead'];
    document.querySelector('nav').style.visibility='';show('home');save();return ks;
   }""",[story,freq,experience])
   prior=page.evaluate("JSON.stringify([d.program,d.history,d.strideResistanceExperience,d.strideSeriesPreference])")
   def open_preview():
    page.locator('nav button[onclick="show(\'journey\')"]').click()
    page.locator('button[onclick="strideUpcomingSession()"]').click()
    dlg=page.locator('#strideUpcomingSession[open]');dlg.wait_for();return dlg
   dlg=open_preview();proposal=dlg.locator('[data-stride-experience-review]')
   assert proposal.count()==(1 if mode=='candidate' and story in ('eligible','consent') else 0),(story,freq,keys)
   if proposal.count():
    proposal.locator('summary').click()
    assert 'ne peut pas évaluer ta technique' in proposal.inner_text()
    proposal.get_by_role('button',name='Revoir mon expérience',exact=True).click()
    prof=page.locator('#profilepicker[open]')
    assert prof.locator('#strideResistanceExperience').input_value()==experience
    if story=='consent':
     page.keyboard.press('Escape');prof.wait_for(state='hidden')
     assert page.evaluate("d.strideResistanceExperience")==experience
     dlg=open_preview();proposal=dlg.locator('[data-stride-experience-review]')
     proposal.locator('summary').click()
     proposal.get_by_role('button',name='Revoir mon expérience',exact=True).click()
     prof=page.locator('#profilepicker[open]')
     prof.get_by_text('Mon expérience en musculation',exact=True).click()
     prof.locator('#strideResistanceExperience').select_option('familiar')
     state=page.evaluate("JSON.stringify([d.program,d.history,d.strideSeriesPreference])")
     prof.get_by_role('button',name='Enregistrer',exact=True).click();prof.wait_for(state='hidden')
     assert page.evaluate("d.strideResistanceExperience==='familiar'&&JSON.stringify([d.program,d.history,d.strideSeriesPreference])=== "+json.dumps(state))
     assert page.evaluate("JSON.parse(localStorage.getItem(profileKey)).items.fixture.data.strideResistanceExperience")=='familiar'
    if story!='consent':
     page.keyboard.press('Escape');prof.wait_for(state='hidden')
     assert page.evaluate("JSON.stringify([d.program,d.history,d.strideResistanceExperience,d.strideSeriesPreference])")==prior
   else:dlg.get_by_role('button',name='Fermer',exact=True).click()
   if story=='consent':
    if mode=='stock':
     # The stock profile menu is on Accueil, not inside Parcours.
     page.locator('nav [data-route="home"]').click()
     page.get_by_role('button',name='Menu',exact=True).click()
     page.get_by_role('button',name='Gestion des profils',exact=True).click()
     prof=page.locator('#profilepicker[open]')
     prof.get_by_role('button',name='Modifier mon profil',exact=True).click()
     prof.get_by_text('Mon expérience en musculation',exact=True).click()
     prof.locator('#strideResistanceExperience').select_option('familiar')
     state=page.evaluate("JSON.stringify([d.program,d.history,d.strideSeriesPreference])")
     prof.get_by_role('button',name='Enregistrer',exact=True).click();prof.wait_for(state='hidden')
     assert page.evaluate("d.strideResistanceExperience==='familiar'&&JSON.stringify([d.program,d.history,d.strideSeriesPreference])=== "+json.dumps(state))
    date(page,23)
    dlg=open_preview()
    assert not dlg.locator('[data-stride-experience-review]').count()
    dlg.get_by_role('button',name='Fermer',exact=True).click()
    prior=page.evaluate("JSON.stringify([d.program,d.history,d.strideResistanceExperience,d.strideSeriesPreference])")
   page.evaluate("show('home')")
   page.get_by_role('button',name='C’est parti',exact=False).first.click()
   launch=page.locator('#launchadvice[open] [data-stride-ordinary-launch]')
   if launch.count():launch.click()
   page.wait_for_function('!!d.active')
   if story=='unstarted':
    after=page.evaluate("JSON.stringify([d.program,d.history,d.strideResistanceExperience,d.strideSeriesPreference])")
    a0,b0=json.loads(prior),json.loads(after)
    assert a0[1:]==b0[1:] and a0[0]['id']==b0[0]['id'] and a0[0]['completed']==b0[0]['completed']==0
   else:assert page.evaluate("JSON.stringify([d.program,d.history,d.strideResistanceExperience,d.strideSeriesPreference])")==prior
   assert page.evaluate("profiles.items.neighbor.data.marker==='unchanged'")
   if story=='missing-station':assert keys[0] not in page.evaluate('d.active.plan')
   evidence=page.evaluate("({plan:d.active.plan,prescription:d.active.prescription,program:d.program})")
   if story in ('eligible','consent'):
    before=page.evaluate("JSON.stringify([d.active,d.program,d.history])")
    page.reload(wait_until='domcontentloaded');date(page,23 if story=='consent' else 20)
    assert before==page.evaluate("JSON.stringify([d.active,d.program,d.history])")
    page.get_by_role('button',name=re.compile(r'^Reprendre\s*→$')).click()
   if story=='consent':
    archives=json.loads(history(page));done=page.evaluate('d.program.completed')
    complete(page,0,'Salle fictive')
    assert json.loads(history(page))[:-1]==archives and page.evaluate('d.program.completed')==done+1
   out.append([story,freq,experience,evidence])
   print('CASE',story,freq,experience,flush=True)
   ctx.close()
  print('EXPERIENCE_REVIEW '+json.dumps(out,ensure_ascii=False),flush=True);b.close()
finally:srv.shutdown()

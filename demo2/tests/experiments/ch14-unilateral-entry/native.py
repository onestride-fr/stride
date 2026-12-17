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
  ctx.route('**/*',lambda r:r.continue_() if r.request.url.startswith(origin) else r.abort())
  page=ctx.new_page();page.set_default_timeout(12000);page.on('dialog',lambda x:x.accept())
  out=[]
  for case in [('cableone','new',2),('cableone','past-proof',3),('dbrow','new',3),('dbrow','past-proof',4),('stepup','new',2),('stepup','past-proof',3),('stepup','new',4),('stepup','unknown',4),('stepup','restriction',3),('dbrow','familiar',3),('dbrow','returning',3)]:
   wanted,story,week=case
   page.goto(origin,wait_until='domcontentloaded');date(page,20+7*week)
   key=page.evaluate(r"""([wanted,story,week])=>{
    localStorage.clear();
    const venue='Salle A fictive',now=Date.now(),day=86400000;
    const p={id:'ch14',name:'Fictif',focus:wanted==='stepup'?'glutes':'balanced',secondary:[],frequency:3,weeks:8,completed:3*week,total:24,started:now-(20+7*week)*day,sessions:[],changes:[]};
    if(wanted==='stepup')p.coachSplit='lowerfocus';
    d={name:'Profil fictif',history:[],programHistory:[],health:[],photos:[],settings:{},active:null,focus:p.focus,secondary:[],level:story==='familiar'?'advanced':'regular',preferredFrequency:3,birthDate:'1990-01-01',gym:venue,coachScreen:'none',lastDuration:45,readiness:[],externalSports:[],sportFrequency:story==='familiar'?0:2,sports:story==='familiar'?'':'Padel et marche',strideGymConfirmed:true,strideGoalsConfirmed:true,program:p};
    if(story!=='unknown')d.strideResistanceExperience=story==='familiar'?'familiar':story==='returning'?'returning':'new';
    const absent=['row','lowrow','highrow','lat','cablelat','cablelatbar','leg','ham','hip','hack','belt'];
    gyms={[venue]:{present:['bike','dbrow','cableone','dbpress','press','stepup','kbdead','kbgoblet','calf','curl','pec','tri','eq_singlepulley','eq_highpulley','eq_dumbbells','eq_bench','eq_kettlebell','eq_mat','eq_handle'],absent}};
    const kit=gyms[venue];
    if(wanted==='dbrow'){kit.present=kit.present.filter(k=>!['cableone','eq_singlepulley','eq_highpulley'].includes(k));kit.absent.push('cableone','trxrow');}
    if(wanted==='stepup'){kit.present.push('box','hip','ham','row','pal');kit.absent=kit.absent.filter(k=>!['hip','ham','row'].includes(k));}
    if(story==='restriction')d.movementRestrictions=['overhead'];
    profiles={items:{fixture:{name:d.name,data:d},neighbor:{name:'Voisin',data:{marker:'unchanged',history:[]}}},current:'fixture'};
    let k;
    for(let j=0;j<3;j++){
     p.completed=3*week+j;const spec=coachPrescription(45,p,now);
     k=spec.plan.find(k=>k===wanted&&spec.details[k]?.sets>=2);
     if(k)break;
    }
    if(!k)throw Error('Route début du cycle sans mouvement unilatéral principal : '+JSON.stringify(coachPrescription(45,p,now).plan));
    if(story==='past-proof'){
     const dose=coachPrescription(45,p,now).details[k];
     d.history=[16,8].map((n,i)=>({programId:p.id,gym:venue,sessionKind:'fullA',sessionNumber:i+1,closureKind:'finished',
      start:now-n*day-1e6,end:now-n*day,originalPlan:[k],originalPrescription:{[k]:dose},feedback:{fatigue:'medium',difficulty:'normal'},
      logs:Array.from({length:dose.sets},(_,i)=>({k,kg:18,reps:9,setNumber:i+1,gym:venue,status:'complete',feel:'normal'}))
     }));
    }
    document.querySelector('nav').style.visibility='';show('home');save();
    return k;
   }""",case)
   prior=history(page)
   before_objectifs=page.evaluate("JSON.stringify([d.program,d.history,d.strideResistanceExperience,d.movementRestrictions])")
   page.locator('button[onclick="goalEditor()"]').first.click()
   g=page.locator('#goaldialog[open]')
   assert g.locator('#level').input_value()==('advanced' if story=='familiar' else 'regular')
   assert g.locator('#focus').input_value()==('glutes' if wanted=='stepup' else 'balanced')
   assert g.locator('#movement_overhead').is_checked()==(story=='restriction')
   page.keyboard.press('Escape');g.wait_for(state='hidden')
   assert before_objectifs==page.evaluate("JSON.stringify([d.program,d.history,d.strideResistanceExperience,d.movementRestrictions])")
   page.locator('nav button[onclick="show(\'journey\')"]').click()
   page.locator('button[onclick="strideUpcomingSession()"]').click()
   dlg=page.locator('#strideUpcomingSession[open]');dlg.wait_for()
   shown=dlg.locator('.stride-route-preview-row').all_inner_texts()
   note=dlg.locator('[data-stride-unilateral-entry]').all_text_contents()
   assert bool(note)==(mode=='candidate' and story in ('new','returning','past-proof')),(case,note,shown)
   if note:assert all(x in note[0] for x in ('deux côtés','sans les additionner','ne distingue pas les côtés'))
   dlg.get_by_role('button',name='Fermer',exact=True).click()
   page.evaluate("show('home')")
   page.get_by_role('button',name='C’est parti',exact=False).first.click()
   page.wait_for_function('!!d.active')
   evidence=page.evaluate("""k=>({keys:d.active.plan,dose:d.active.prescription,guide:!!d.active.prescription[k]?.techniqueGuidance,variant:d.active.prescription[k],ident:d.program.id,alive:!!d.active})""",key)
   assert not evidence['guide'],(story,mode,key,evidence)
   assert 'par côté' in evidence['variant']['reps'] and history(page)==prior
   assert page.evaluate("profiles.items.neighbor.data.marker==='unchanged'")
   assert len(shown)==len(evidence['keys'])
   if story=='new':
    before=page.evaluate("JSON.stringify([d.active.plan,d.active.prescription,d.active.logs,d.program,d.history])")
    page.reload(wait_until='domcontentloaded');date(page,20+7*week)
    assert before==page.evaluate("JSON.stringify([d.active.plan,d.active.prescription,d.active.logs,d.program,d.history])")
    page.get_by_role('button',name=re.compile(r'^Reprendre\s*→$')).click()
   # Use the existing player and view the exercise's actual coaching copy.
   for i in range(70):
    st=page.evaluate("""()=>({k:d.active.plan[d.active.i],rest:d.active.rest,now:Date.now(),timed:!!document.querySelector('#strideCardioAction')})""")
    if st['k']==key and not st['rest']:break
    if st['rest']:
     advance(page,max(st['rest'],st['now'])+1000)
     if page.evaluate('!!d.active.rest'):page.locator(rest).click()
    elif st['timed']:
     btn=page.locator('#strideCardioAction');btn.click()
     advance(page,page.evaluate('d.active.cardioTimer.end')+1000);page.evaluate('strideUpdateCardioAction()');btn.click()
    else:
     page.locator('#kg').fill('18');page.locator('#reps').fill('9');page.locator('#strideWorkSetAction').click()
   assert page.evaluate("d.active.plan[d.active.i]")==key
   page.locator('button[onclick="strideOpenMovementGuide()"]').click()
   guide=page.locator('#techdialog[open] .techcoach p').first.inner_text()
   exact=page.evaluate('k=>strideNormalTechniqueCue(k)',key)
   assert (exact in guide)==evidence['guide'],(case,guide,exact)
   page.keyboard.press('Escape')
   assert history(page)==prior
   cursor=page.evaluate('d.active.logs.length')
   page.locator('#kg').fill('18');page.locator('#reps').fill('9');page.locator('#strideWorkSetAction').click()
   assert page.evaluate('n=>d.active.logs.length===n+1',cursor)
   row=page.evaluate('d.active.logs.at(-1)')
   assert row['k']==key and row['reps']==9 and not any('side' in c.lower() for c in row)
   assert history(page)==prior
   # Compare dose, time, role and list exactly between editions. Ignore only the
   # cue and its changed coaching wording on the one marked movement.
   entry={k:{f:d.get(f) for f in ('sets','reps','rest','minutes')} for k,d in evidence['dose'].items()}
   out.append({'story':story,'week':week+1,'key':key,'plan':evidence['keys'],'dose':entry,'guided':evidence['guide']})
  print('CH14_GUIDANCE '+json.dumps(out,ensure_ascii=False),flush=True)
finally:srv.shutdown()

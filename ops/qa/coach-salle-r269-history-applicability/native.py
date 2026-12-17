from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from functools import partial
from playwright.sync_api import sync_playwright
import os,sys,threading,json,re
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
srv=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=sys.argv[1]))
threading.Thread(target=srv.serve_forever,daemon=True).start()
env=f'http://127.0.0.1:{srv.server_port}'
setup="""([kind,turn])=>{
 for(const x of document.querySelectorAll('dialog[open]'))x.close();
 const now=Date.now(),day=86400000;
 d={...d,gym:'QA',theme:'green',birthDate:'1994-07-01',strideGymConfirmed:true,strideGoalsConfirmed:true,
  lastDuration:60,focus:'chest',secondary:[],level:'regular',strideResistanceExperience:'familiar',coachScreen:'none',
  history:[],health:[],photos:[],readiness:[],settings:{},active:null,strideOnce:null,strideBackupRecovery:null};
 profiles={current:'test',items:{test:{name:'Profil fictif',data:d}}};
 gyms={QA:{present:Object.keys(E).filter(k=>!k.startsWith('strideVid_')),absent:[]}};
 const p=strideProgramDraft(6,3,undefined,now-(turn?32:12)*day,'qa-ch18-cycle-'+turn);
 p.completed=turn?9:3;
 p.name='Pectoraux et haut du corps';
 if(turn) d.programHistory=[{...strideProgramDraft(6,3,undefined,now-90*day,'qa-previous-program'),completed:18}];
 d.program=p;
 let target=strideRouteTarget(),spec=strideRouteProgramAt(p,p.completed,target);
 const lead=spec.plan.find(k=>spec.details[k]?.doubleProgressionPriority)||spec.plan.find(k=>!isTimed(k)&&strideCompound(k));
 if(!lead)throw Error('Missing native lead '+JSON.stringify(spec));
 const k=kind==='assistance'||kind==='assistance-ok'?'assistpull':lead,dose=spec.details[k]||{sets:2,reps:'8–12',rest:120};
 if(!Number.isInteger(dose.sets)||!Number.isInteger(dose.rest))throw Error('Invalid dose '+JSON.stringify(dose));
 const alt=Object.keys(E).find(x=>x!==k&&strideEquivalentFormat(k,x));
 const logs=()=>Array.from({length:dose.sets},(_,i)=>({k,gym:'QA',kg:20,reps:Number(String(dose.reps).match(/\\d+/)?.[0]||8),setNumber:i+1,status:'complete',feel:'easy'}));
 const h={gym:'QA',start:now-5*day,end:now-5*day+3600000,programId:p.id,logs:logs(),
  feedback:{difficulty:'normal',fatigue:'medium'},originalPlan:[k],originalPrescription:{[k]:{...dose}},skipEvents:[],skips:[]};
 if(kind==='other'){h.gym='Other';h.logs.forEach(z=>z.gym='Other')}
 if(kind==='partial')h.logs[0].status='partial';
 if(kind==='once')h.once={profile:'Ponctuel'};
 if(kind==='shared')h.isSharedWorkout=true;
 if(kind==='replacement'){
   const from=alt&&alt!==k?alt:k==='row'?'press':'row';
   h.originalPlan=[from];
   h.skipEvents=[{k:from,replacement:k,reason:'replacement',date:h.start,completed:0}];
 }
 if(kind==='bonus'){h.logs.push({...h.logs[0],setNumber:dose.sets+1});}
 if(kind==='added')h.originalPlan=[alt];
 if(kind==='team')h.resumeEvents=[{fromGym:'Other',toGym:'QA'}];
 if(kind==='unknown')delete h.logs[0].gym;
 if(kind==='older')h.programId='qa-previous-program';
 if(kind==='changed')h.originalPrescription[k].rest+=30;
 if(kind==='similar'){
   if(!alt)throw Error('Missing similar fixture '+k);
   h.logs.forEach(z=>z.k=alt);h.originalPlan=[alt];h.originalPrescription={[alt]:{...dose}};
 }
 if(kind==='assistance-ok')h.logs.forEach(z=>z.loadKind='assistance');
 if(kind==='literal')h.logs.forEach(z=>z.loadKind='assistance');
 if(kind==='uncertain')delete h.feedback.difficulty;
 if(kind==='outdated'){h.start=now-42*day;h.end=h.start+3600000;}
 if(kind==='same-day')h.logs.forEach(z=>z.date=h.end);
 d.history=kind==='empty'?[]:kind==='multiple'?[h,{...h,start:h.start-day,end:h.end-day}]:
  kind==='mixed'?[h,{...h,start:h.start-day,end:h.end-day,gym:'Other',logs:h.logs.map(z=>({...z,gym:'Other'}))}]:
  kind==='same-day'?[h,{...h,start:h.start-1000,end:h.end-1000}]:[h];
 if(kind==='offline'){localStorage.setItem(gymKey,JSON.stringify(gyms));save();}
 show('journey');
 return {k,lead,dose};
}"""
active="""({k,dose})=>{
 d.active={gym:'QA',programId:d.program.id,plan:[k],i:0,s:0,prescription:{[k]:dose},originalPlan:[k],
   originalPrescription:{[k]:dose},logs:[],coachRevision:strideCoachRevision,start:Date.now(),skipEvents:[],skips:[]};
 show('train');
}"""
cases={
 'empty':'','same':'noted','multiple':'noted','other':'other','partial':'partial','once':'outside',
 'shared':'outside','replacement':'substituted','team':'substituted','bonus':'added','added':'added',
 'unknown':'unknown','older':'older-program','changed':'changed','similar':'similar',
 'assistance':'different-load','assistance-ok':'noted','literal':'different-load','uncertain':'uncertain','outdated':'outdated','same-day':'noted','mixed':'noted','offline':'noted'
}
def read(p,selector):
 el=p.locator(selector); return (el.get_attribute('data-stride-history-source'),el.inner_text()) if el.count() else ('','')
def snapshot(p):return p.evaluate('JSON.stringify([d.program,d.active,d.history])')
report=[]
with sync_playwright() as pw:
 br=pw.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/chromium'),args=['--no-sandbox','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
 for turn in (0,1):
  for kind,expected in cases.items():
   answers=[]
   for arm in ('stock','candidate'):
    c=br.new_context(viewport={'width':390,'height':844},timezone_id='UTC',service_workers='allow',locale='fr-FR')
    
    p=c.new_page();p.set_default_timeout(12000)
    p.clock.set_fixed_time(__import__('datetime').datetime(2026,1,25,18,tzinfo=__import__('datetime').timezone.utc))
    errors=[];p.on('pageerror',lambda e: errors.append(str(e)))
    p.goto(env+'/'+arm+'/demo2/index.html',wait_until='domcontentloaded')
    p.wait_for_function("typeof show==='function'&&typeof strideOpenMovementGuide==='function'")
    seed=p.evaluate(setup,[kind,turn]);before=snapshot(p)
    if kind=='offline':
     p.wait_for_function("navigator.serviceWorker.ready.then(()=>true)",timeout=30000)
     p.wait_for_function('!!navigator.serviceWorker.controller')
     c.set_offline(True)
     p.reload(wait_until='domcontentloaded')
     assert p.evaluate("!navigator.onLine && !!navigator.serviceWorker.controller")
     assert before==snapshot(p)
    if not p.locator('.os-par').count():
     p.locator('nav [data-route="journey"]').click()
    slot=p.evaluate("d.program.completed")
    p.locator('[data-par-week="'+str(slot//3)+'"]').click()
    preview=p.locator('button[data-par-slot="'+str(slot)+'"]')
    preview.click()
    dlg=p.locator('#strideUpcomingSession[open]');dlg.wait_for()
    dlg.get_by_role('button',name='Consignes',exact=True).click()
    marker='#strideUpcomingSession [data-stride-history-source]'
    if arm=='candidate' and p.locator(marker).count():
     for i in range(15):
      if p.locator(marker).is_visible():break
      dlg.locator('.ux266-preview-notes [data-ux-next]').click()
     assert p.locator(marker).is_visible()
    got=read(p,marker)
    if arm=='stock':assert not got[0],(kind,got)
    elif not kind.startswith('assistance'):
     # Two consistent passages may legitimately alter the actual next dose.
     # The note must describe that difference instead of suggesting equivalence.
     projected=p.evaluate("""()=>{const p=d.program,t=strideRouteTarget(),s=strideRouteProgramAt(p,p.completed,t);
      const n=strideQaOrdinaryChoice(s,t,p), spec=n?strideRouteOrdered(n,strideRouteProgramKey(p,t),strideRouteFull(n)):s;
      const lead=spec.plan.find(k=>spec.details[k]?.doubleProgressionPriority)||spec.plan.find(k=>!isTimed(k)&&strideCompound(k));
      return {lead,dose:spec.details[lead]}}""")
     shift=kind=='multiple' and projected['lead']==seed['lead'] and any(projected['dose'][field]!=seed['dose'][field] for field in ('sets','reps','rest'))
     assert got[0]==('changed' if shift else expected),(turn,kind,got,projected,seed,p.evaluate('d.history'))
    plan=dlg.locator('.stride-route-preview-row').all_inner_texts()
    cue=dlg.locator('[data-stride-progression] p').all_inner_texts()
    assert before==snapshot(p),(kind,'preview mutation')
    dlg.evaluate('e=>e.close()')
    p.evaluate(active,seed)
    track=p.locator('#techdialog .techcoach p').first
    before=snapshot(p)
    p.get_by_role('button',name=re.compile(r'Guide')).first.click()
    p.locator('#techdialog[open]').wait_for()
    got=read(p,'#techdialog [data-stride-history-source]')
    assert got[0]==(expected if arm=='candidate' else ''),(turn,kind,arm,got)
    if arm=='candidate' and expected:
     assert all(x in got[1] for x in ('Cible Coach','Journal','En séance')),got
     if kind=='same-day':assert 'Un passage' in got[1] and 'deux passages' not in got[1],got
     if kind=='mixed':assert 'autre salle' in got[1],got
     if kind.startswith('assistance'):assert 'contrepoids' in got[1],got
     if kind=='multiple':assert 'deux passages' in got[1],got
    if arm=='candidate' and expected:
     p.locator('#techdialog[open]').evaluate('e=>e.close()')
     p.get_by_role('button',name=re.compile(r'Guide')).first.click()
     assert p.locator('#techdialog [data-stride-history-source]').count()==1
    assert before==snapshot(p),(kind,'guide mutation')
    answers.append((plan,cue, track.inner_text(),seed['dose']))
    assert not errors,errors
    c.close()
   assert answers[0]==answers[1],(turn,kind,'parity')
   report.append([turn,kind,expected])
   print(json.dumps(report[-1],ensure_ascii=False),flush=True)
print('A/B cases:',len(report),'exact data / advice parity')

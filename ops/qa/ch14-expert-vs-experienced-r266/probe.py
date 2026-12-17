from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright,expect
from datetime import datetime,timezone,timedelta
import os,threading,sys,json
def serve(root):
 class H(SimpleHTTPRequestHandler):
  def __init__(self,*a,**kw):super().__init__(*a,directory=root,**kw)
  def log_message(self,*a):pass
 srv=ThreadingHTTPServer(('127.0.0.1',0),H)
 threading.Thread(target=srv.serve_forever,daemon=True).start()
 return f'http://127.0.0.1:{srv.server_port}/'
staged=list(map(str,sys.argv[1:]))
urls=list(map(serve,staged));now=datetime(2026,1,19,18,tzinfo=timezone.utc)
def arm(page,url,case):
 page.on('dialog',lambda d:d.accept())
 page.goto(url,wait_until='domcontentloaded');page.clock.set_fixed_time(now-timedelta(days=14))
 page.evaluate("""scenario=>{
 localStorage.setItem('onestride-goal-pilot:synthetic','on');
 const gym='Salle fictive';
 const level=scenario==='regular'?'regular':'advanced';
 const focus=scenario==='hypertrophy'?'muscle':'strength';
 const duration=scenario==='short'?25:75;
 d={gym,birthDate:'1984-07-01',strideGymConfirmed:true,strideGoalsConfirmed:true,strideProgramRemoved:true,focus,secondary:[],preferredFrequency:0,lastDuration:duration,level,strideResistanceExperience:'familiar',coachScreen:'none',history:[],health:[],photos:[],readiness:[],settings:{}};
 profiles={current:'synthetic',items:{synthetic:{name:'Témoin fictif',data:d}}};
 gyms={[gym]:{present:['bike','press','incline','pec','row','lat','leg','ham','hip','shoulder','tri','curl','pal','dead','calf','cablefly','dbpress','abduct','kick','kbdead','stepup','legext','eq_kettlebell','eq_box'],absent:[]}};
 save();bootProfile();
 }""",case)
 page.get_by_role('button',name='Objectifs',exact=False).first.click()
 dlg=page.locator('#goaldialog[open]');dlg.locator('#focus').select_option('muscle' if case=='hypertrophy' else 'strength')
 dlg.locator('#goaltext').fill('Je peux suivre un programme en salle. Je peux m’entraîner uniquement lundi, mercredi et vendredi.')
 dlg.locator('#aibutton').click()
 dlg.locator('[data-stride-days-draft]').get_by_role('button').click()
 dlg.locator('#focus').select_option('muscle' if case=='hypertrophy' else 'strength')
 assert dlg.locator('#preferredfreq').input_value()=='3'
 dlg.locator('#strideIntakeDuration').select_option('25' if case=='short' else '75')
 dlg.get_by_role('button',name='Enregistrer',exact=True).click()
 try:page.wait_for_function('!!d.program')
 except Exception:
  print(page.locator('dialog[open]').all_text_contents(),flush=True);raise
 if page.locator('#programdialog[open]').count():page.locator('#programdialog[open]').get_by_role('button',name='Retour',exact=True).click()
 page.clock.set_fixed_time(now)
 p=page.evaluate("""scenario=>{
 const p=d.program;const progression=Array.from({length:p.total},(_,i)=>i).find(i=>cyclePhase(p,i).phase==='progress');p.completed=progression??2*p.frequency;
 const s=coachPrescription(d.lastDuration,p), key=s.plan.find(k=>s.details[k]?.sets===3&&s.details[k]?.reps==='6–8'&&strideStrengthPhaseAnchors.has(k));
 const typical=key?s.details[key]:null;
 if(!key||(scenario==='cold'||scenario==='hypertrophy')){save();return {key,phase:cyclePhase(p).phase,pref:d.level,stock:s.plan,dose:typical}}
 const gym=d.gym;
 if(scenario==='unconfirmed')gyms[gym].present=gyms[gym].present.filter(k=>k!==key);
 if(scenario==='newGoal')p.strideVolumeGoalChangedAt=Date.now()-6*86400000;
 const days=scenario==='gap'?[19,4]:[11,4];
 p.started=Math.min(p.started,Date.now()-25*86400000);
 if(scenario==='lateBlock'||scenario==='lateRest')days.splice(0,1);
 for(const [i,ago] of days.entries()){
  const t=Date.now()-ago*86400000;
  const reps=scenario==='lateBlock'||scenario==='lateRest'?'5–7':'6–8';
  const rest=scenario==='lateRest'||scenario==='mismatch'&&i===0?typical.rest+45:typical.rest;
  const room=scenario==='otherVenue'&&i===0?'Salle témoin B':gym;
  d.history.push({programId:p.id,sessionNumber:i+1,gym:room,start:t,end:t+60000,feedback:{difficulty:'easy',fatigue:'low'},closureKind:'finished',partial:scenario==='partial'&&i===0,
   plan:[key],originalPlan:scenario==='substitute'&&i===0?['dbpress']:[key],originalPrescription:{[key]:{sets:3,reps,rest,...(reps==='5–7'?{strengthPhase:'start'}:{})}},skips:[],skipEvents:[],
   logs:Array.from({length:scenario==='bonus'&&i===0?4:3},(_,z)=>({k:key,status:'complete',gym:room,reps:reps==='5–7'?6:8,kg:35,feel:'easy',setNumber:z+1,...(scenario==='wrongKind'&&i===0&&z===0?{loadKind:'assistance'}:{})}))});
 }
 save();
 return {key,phase:cyclePhase(p).phase,pref:d.level,stock:s.plan,dose:typical};
 }""",case)
 before=page.evaluate('JSON.stringify([d.program,d.active,d.history,d.level,d.strideResistanceExperience])')
 page.locator('nav [data-route=journey]').click()
 page.get_by_role('button',name='Voir et organiser les exercices',exact=True).click()
 expect(page.locator('#strideUpcomingSession[open]')).to_be_visible()
 predicted=page.evaluate("""()=>{const p=d.program,target=strideRouteTarget(),advised=strideRouteProgramAt(p,p.completed,target),normal=strideQaOrdinaryChoice(advised,target,p),s=normal?strideRouteOrdered(normal,strideRouteProgramKey(p,target),strideRouteFull(normal)):advised;
 return {plan:s.plan,details:Object.fromEntries(s.plan.map(k=>[k,[s.details[k]?.sets,s.details[k]?.reps,s.details[k]?.rest,s.details[k]?.strengthPhase||'']])),warn:s.warnings,estimate:strideEstimateTarget(s,target).planned}}""")
 assert page.evaluate('JSON.stringify([d.program,d.active,d.history,d.level,d.strideResistanceExperience])')==before
 page.get_by_role('button',name='Retour au parcours').click()
 page.locator('nav [data-route=home]').click()
 page.get_by_role('button',name='C’est parti',exact=False).first.click()
 if page.locator('[data-stride-ordinary-launch]').count():page.locator('[data-stride-ordinary-launch]').click()
 page.wait_for_function('!!d.active')
 active=page.evaluate("""()=>({plan:d.active.plan,details:Object.fromEntries(d.active.plan.map(k=>[k,[d.active.originalPrescription[k]?.sets,d.active.originalPrescription[k]?.reps,d.active.originalPrescription[k]?.rest,d.active.originalPrescription[k]?.strengthPhase||'']])),programId:d.active.programId})""")
 assert [active['plan'],active['details']]==[predicted['plan'],predicted['details']],(case,predicted,active)
 frozen=page.evaluate('JSON.stringify([d.active,d.program,d.history])')
 page.reload(wait_until='domcontentloaded');assert page.evaluate('JSON.stringify([d.active,d.program,d.history])')==frozen
 page.get_by_role('button',name='Reprendre →',exact=True).click()
 expect(page.locator('.routework')).to_be_visible()
 assert page.evaluate('JSON.stringify([d.active,d.program,d.history])')==frozen
 completed=None
 if case in ('good','mismatch','lateRest'):
  before_count=page.evaluate('d.history.length')
  for _ in range(120):
   st=page.evaluate("""()=>({now:Date.now(),i:d.active.i,n:d.active.plan.length,rest:d.active.rest,k:d.active.plan[d.active.i],timed:!!document.querySelector('#strideCardioAction')})""")
   if st['i']>=st['n']:break
   if st['rest']:
    page.clock.set_fixed_time(datetime.fromtimestamp((max(st['now'],st['rest'])+1000)/1000,timezone.utc))
    page.locator('button[onclick="strideFinishExerciseRest(d.active)"]').click();continue
   if st['timed']:
    page.locator('#strideCardioAction').click()
    end=page.evaluate('d.active.cardioTimer.end')
    page.clock.set_fixed_time(datetime.fromtimestamp((end+1000)/1000,timezone.utc))
    page.evaluate('strideUpdateCardioAction()')
    page.locator('#strideCardioAction').click();continue
   page.locator('#kg').fill('35')
   page.locator('#reps').fill(str(page.evaluate("()=>parseInt(d.active.originalPrescription[d.active.plan[d.active.i]]?.reps)||8")))
   page.locator('#strideWorkSetAction').click()
  old_progress=page.evaluate('d.program.completed')
  page.locator('button[onclick="finish()"]').click();page.get_by_role('button',name='Enregistrer mon bilan').click()
  page.wait_for_function('!d.active')
  completed=page.evaluate("""()=>({n:d.history.length,done:d.program.completed,closure:d.history.at(-1).closureKind,venue:d.history.at(-1).gym})""")
  assert completed['n']==before_count+1 and completed['done']==old_progress+1 and completed['closure']=='finished'
 return {'case':case,'probe':p,'predicted':predicted,'active':active,'closed':completed}
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ['STRIDE_CHROMIUM'],args=['--no-sandbox','--no-proxy-server','--disable-dev-shm-usage','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
 for side,url in enumerate(urls):
  for case in os.environ.get('EXPERT_CASES','good,mismatch,lateBlock,lateRest,gap,otherVenue,partial,bonus,substitute,unconfirmed,newGoal,wrongKind,short,cold,regular,hypertrophy').split(','):
   ctx=b.new_context(timezone_id='Europe/Paris',viewport={'width':390,'height':844},service_workers='block')
   p=ctx.new_page();p.set_default_timeout(9000)
   print(json.dumps({'side':side,**arm(p,url,case)},ensure_ascii=False),flush=True)
   ctx.close()
 b.close()

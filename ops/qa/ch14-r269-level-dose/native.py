from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright
import threading,sys,datetime,json,os
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
s=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=sys.argv[1]))
threading.Thread(target=s.serve_forever,daemon=True).start()
origin=f'http://127.0.0.1:{s.server_port}'
seed=r"""([duration,level,experience,form])=>{
 const now=Date.now(),day=86400000;
 d={gym:'QA',theme:'green',birthDate:'1994-07-01',strideGymConfirmed:true,strideGoalsConfirmed:true,lastDuration:duration,focus:'balanced',
  secondary:[],level,strideResistanceExperience:experience,coachScreen:'none',history:[],health:[],photos:[],readiness:[],settings:{},active:null};
 profiles={current:'qa',items:{qa:{name:'Fictif',data:d}}};
 gyms={QA:{present:Object.keys(E).filter(k=>!k.startsWith('strideVid_')),absent:[]}};
 const p=strideProgramDraft(8,3,undefined,now-30*day,'qa-current');d.program=p;
 const ordinary=()=>{
  const t=strideRouteTarget(),v=strideRouteProgramAt(p,p.completed,t),n=strideQaOrdinaryChoice(v,t,p);
  return n?strideRouteOrdered(n,strideRouteProgramKey(p,t),strideRouteFull(n)):v;
 };
 p.completed=3; p.sportFrequency=level==='regular'?2:0;
 if(form==='sport-only')p.sportFrequency=2;
 const before=ordinary(),k=before.plan.find(k=>['press','row','leg','hip','lat','ham'].includes(k)&&before.details[k]?.sets>=2);
 const dose=before.details[k];if(!dose)throw Error('No anchor');
 const performed=form==='three'?3:2;
 const sample=(days,i)=>{
  const end=now-days*day,start=end-3600000,originalPrescription={[k]:{reps:dose.reps,rest:dose.rest,sets:performed}};
  return {gym:'QA',originalGym:'QA',start,end,programId:p.id,closureKind:'finished',sessionNumber:i+1,originalPlan:[k],plan:[k],originalPrescription,
   logs:Array.from({length:performed},(_,j)=>({k,kg:20,reps:Number(String(dose.reps).match(/\d+/)[0])+1,feel:'easy',setNumber:j+1,status:'complete',gym:'QA',date:start+(j+1)*60000})),
   feedback:{difficulty:'easy',fatigue:'low'},skips:[],skipEvents:[]};
 };
 if(!['empty','sport-only'].includes(form)){
  const a=sample(form==='old'?25:9,0),b=sample(form==='old'?20:5,1);
  if(form==='other'){b.gym='Autre QA';b.logs.forEach(x=>x.gym=b.gym);}
  if(form==='partial'){b.partial=true;b.logs[0].status='partial';}
  if(form==='tired'){b.feedback.fatigue='high';}
  if(form==='bonus'){b.logs.push({...b.logs[0],setNumber:3});}
  if(form==='preference')d.strideSeriesPreference='two';
  if(form==='new-cycle'){a.programId=b.programId='qa-old';d.programHistory=[{id:'qa-old',completed:12,weeks:4,frequency:3}];}
  if(form==='different-rest')b.originalPrescription[k].rest+=15;
  if(form==='assistance')b.logs[0].loadKind='assistance';
  d.history=[a,b];
 }
 const result=ordinary();
 // Show stock controls only after artificial fixture preparation.
 show('journey');
 return {slot:p.completed,key:k,plan:result.plan,doses:result.details};
}"""
def state(p):return p.evaluate('JSON.stringify([d.program,d.active,d.history,d.strideSessionOrders])')
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ['CHROME'],args=['--no-sandbox','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
 changed=[];arms=0;offline=0
 for duration,level,experience in [(45,'beginner','new'),(60,'regular','new'),(75,'beginner','new'),(75,'regular','familiar')]:
  forms=['empty','sport-only','clean','three','other','old','partial','tired','bonus','preference','new-cycle','different-rest','assistance']
  for form in forms:
   results=[]
   for arm in ['stock','candidate']:
    ctx=b.new_context(viewport={'width':390,'height':844},timezone_id='UTC',locale='fr-FR',service_workers='allow')
    page=ctx.new_page();page.set_default_timeout(9000)
    page.clock.set_fixed_time(datetime.datetime(2026,4,13,18,tzinfo=datetime.timezone.utc))
    page.goto(origin+'/'+arm+'/demo2/index.html',wait_until='domcontentloaded')
    x=page.evaluate(seed,[duration,level,experience,form]);before=state(page)
    page.locator('[data-par-week="'+str(x['slot']//3)+'"]').click()
    page.locator('button[data-par-slot="'+str(x['slot'])+'"]').click()
    dlg=page.locator('#strideUpcomingSession[open]');dlg.wait_for()
    dlg.get_by_role('button',name='Consignes',exact=True).click()
    notes=dlg.locator('[data-stride-supported-dose]')
    marks=[(k,v['r269DoseBasis']) for k,v in x['doses'].items() if v.get('r269DoseBasis')]
    if marks:
     assert len(marks)==1 and form in ('clean','three') and experience!='familiar',(duration,level,form,marks)
     for _ in range(14):
      if notes.is_visible():break
      dlg.locator('.ux266-preview-notes [data-ux-next]').click()
     assert notes.is_visible() and 'trois' in notes.inner_text(),notes.inner_text()
    else:assert not notes.count(),(duration,level,form)
    assert state(page)==before
    if marks and duration>=60:
     dlg.evaluate('e=>e.close()')
     page.evaluate("localStorage.setItem(gymKey,JSON.stringify(gyms));show('home');save()")
     page.get_by_role('button',name='C’est parti',exact=False).first.click()
     page.wait_for_function("!!d.active||!!document.querySelector('[data-stride-ordinary-launch]')")
     if not page.evaluate('!!d.active'):page.locator('[data-stride-ordinary-launch]').first.click()
     page.wait_for_function('!!d.active')
     active=page.evaluate("k=>({plan:d.active.originalPlan,dose:d.active.originalPrescription[k]})",marks[0][0])
     assert active['plan']==x['plan'] and active['dose']==x['doses'][marks[0][0]],(active,marks)
     assert json.loads(state(page))[2]==json.loads(before)[2]
     page.wait_for_function('!!navigator.serviceWorker.controller',timeout=25000)
     live=state(page);ctx.set_offline(True);page.reload(wait_until='domcontentloaded')
     assert page.evaluate("!navigator.onLine&&!!navigator.serviceWorker.controller")
     assert state(page)==live
     offline+=1
    results.append((x,marks))
    ctx.close()
   a,ma=results[0];c,mc=results[1];assert not ma
   assert a['plan']==c['plan'],(duration,level,form,a['plan'],c['plan'])
   changed_keys=[k for k in a['plan'] if a['doses'][k].get('sets')!=c['doses'][k].get('sets')]
   assert changed_keys==[k for k,_ in mc],(duration,level,form,changed_keys,mc)
   for k in a['plan']:
    for field in ['reps','rest','techniqueIntro','techniqueGuidance','techniqueHandoff']:
     assert a['doses'][k].get(field)==c['doses'][k].get(field),(duration,level,form,k,field)
   for k,reason in mc:
    assert (a['doses'][k]['sets'],c['doses'][k]['sets'])==(2,3)
    assert reason==('preserved' if form=='three' else 'tolerance')
    changed.append([duration,level,form,k,reason])
   arms+=1
   print('CH14',duration,level,experience,form,mc,flush=True)
 assert changed and offline,(changed,offline)
 print('RESULT',json.dumps({'comparisons':arms,'changed':changed,'offline':offline}))
 b.close()

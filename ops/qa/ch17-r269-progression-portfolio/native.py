from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from concurrent.futures import ThreadPoolExecutor
from functools import partial
from playwright.sync_api import sync_playwright
import sys,threading,datetime,json,os
server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=sys.argv[1]))
threading.Thread(target=server.serve_forever,daemon=True).start()
origin=f'http://127.0.0.1:{server.server_port}'
seed=r"""([weeks,focus,shape])=>{
 const now=Date.now(),day=86400000;
 d={gym:'QA',theme:'green',birthDate:'1994-07-01',strideGymConfirmed:true,strideGoalsConfirmed:true,lastDuration:75,focus,
  secondary:focus==='fat'?['glutes']:[],level:'regular',strideResistanceExperience:'familiar',coachScreen:'none',
  history:[],health:[],photos:[],readiness:[],settings:{},active:null};
 profiles={current:'qa',items:{qa:{name:'QA',data:d}}};
 gyms={QA:{present:Object.keys(E).filter(k=>!k.startsWith('strideVid_')),absent:[]}};
 const p=strideProgramDraft(weeks,3,undefined,now-45*day,'qa-current');d.program=p;
 const spec=()=>{const t=strideRouteTarget(),v=strideRouteProgramAt(p,p.completed,t),n=strideQaOrdinaryChoice(v,t,p);return n?strideRouteOrdered(n,strideRouteProgramKey(p,t),strideRouteFull(n)):v;};
 let k,dose;
 for(let i=3;i<p.total;i++){
  p.completed=i;
  if(!['build','progress'].includes(cyclePhase(p).phase))continue;
  const v=spec();k=v.plan?.find(k=>['press','row','leg','lat','ham','shoulder','hip'].includes(k)&&v.details[k].sets>=2&&/^\d+\s*[-–]\s*\d+$/.test(v.details[k].reps));
  if(k){dose=v.details[k];break;}
 }
 if(!dose)throw Error('No fixture station');
 if(focus==='muscle'){k='rear';dose={sets:3,reps:'8–12',rest:90};}
 const val=Number(String(dose.reps).match(/\d+/)[0])+1;
 function attempt(days,i){
  const end=now-days*day,start=end-3600000,prior={...dose};delete prior.cycleTarget;
  if(shape==='missed')prior.cycleTarget={action:'reps',slot:1,target:val+1,kg:20};
  return {gym:'QA',originalGym:'QA',start,end,programId:p.id,closureKind:'finished',sessionNumber:i+1,
    logs:Array.from({length:dose.sets},(_,j)=>({k,kg:20,reps:val,feel:'easy',setNumber:j+1,status:'complete',gym:'QA',date:start+60000*(j+1)})),
    originalPlan:[k],plan:[k],originalPrescription:{[k]:prior},feedback:{difficulty:'easy',fatigue:'low'},skips:[],skipEvents:[]};
 }
 const gap=shape==='gap'?20:0, h=[attempt(7+gap,0),attempt(3+gap,1)];
 if(shape==='old-cycle'){h.forEach(x=>x.programId='qa-old');d.programHistory=[{id:'qa-old',completed:12,frequency:3,weeks:4}];}
 if(shape==='room'){h[1].gym='QA Other';h[1].logs.forEach(z=>z.gym='QA Other');}
 if(shape==='bonus')h[1].logs.push({...h[1].logs[0],setNumber:dose.sets+1});
 if(shape==='partial'){h[1].partial=true;h[1].logs[0].status='partial';}
 if(shape==='assistance')h[1].logs.forEach(z=>z.loadKind='assistance');
 if(shape==='unconfirmed')gyms.QA.present=gyms.QA.present.filter(x=>x!==k);
 if(shape==='return')h.unshift(attempt(23,0));
 d.history=h;
 const one={...dose,cycleTarget:strideCycleTargetForRow(p,{...dose,k},now)};
 if(one.cycleTarget)strideApplyCycleStrategy([k],{[k]:one},p,cyclePhase(p).phase,now);
 const v=spec();show('journey');
 return {slot:p.completed,k,oracle:one.cycleTarget??null,plan:v.plan,detail:v.details};
}"""
def state(p):return p.evaluate('JSON.stringify([d.program,d.active,d.history,d.strideSessionOrders])')
with sync_playwright() as pw:
 br=pw.chromium.launch(executable_path=os.environ['CHROME'],args=['--no-sandbox','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
 count,visible,launches=0,0,0
 for weeks,focus in [(4,'balanced'),(8,'fat'),(12,'balanced'),(8,'muscle')]:
  for shape in ['same','missed','gap','return','old-cycle','room','bonus','partial','assistance','unconfirmed']:
   answers=[]
   for arm in ('stock','candidate'):
    c=br.new_context(viewport={'width':390,'height':844},locale='fr-FR',timezone_id='UTC',service_workers='allow')
    page=c.new_page();page.set_default_timeout(9000)
    page.clock.set_fixed_time(datetime.datetime(2026,4,15,18,tzinfo=datetime.timezone.utc))
    page.goto(origin+'/'+arm+'/demo2/index.html',wait_until='domcontentloaded')
    a=page.evaluate(seed,[weeks,focus,shape]);before=state(page);slot=a['slot']
    page.locator('[data-par-week="'+str(slot//3)+'"]').click()
    page.locator('button[data-par-slot="'+str(slot)+'"]').click()
    dlg=page.locator('#strideUpcomingSession[open]');dlg.wait_for()
    dlg.get_by_role('button',name='Consignes',exact=True).click()
    cards=dlg.locator('[data-stride-progression]').all_text_contents()
    if arm=='candidate' and any('vise ' in x for x in cards) and shape in ('same','return'):
     cue=dlg.locator('[data-stride-progression]').filter(has_text='vise ')
     controls=dlg.locator('.ux266-preview-notes [data-ux-next]')
     for _ in range(12):
      if cue.is_visible():break
      controls.click()
     assert cue.is_visible(),(weeks,focus,shape)
    if arm=='stock':assert a['oracle'] is None,(weeks,focus,shape,a['oracle'])
    elif shape in ('same','return'):
     assert a['oracle'] and a['oracle']['action']=='reps',(weeks,focus,shape,a['oracle'])
     if any('vise ' in x for x in cards):visible+=1
    elif shape=='missed':
     assert a['oracle'] and a['oracle']['reason']=='cycle_repeated_unmet',(weeks,focus,shape,a['oracle'])
    else:assert not a['oracle'] or a['oracle']['action']=='hold',(weeks,focus,shape,a['oracle'])
    assert state(page)==before
    if focus=='balanced' and shape=='same':
     dlg.evaluate('e=>e.close()')
     page.evaluate("localStorage.setItem(gymKey,JSON.stringify(gyms));show('home');save()")
     page.get_by_role('button',name='C’est parti',exact=False).first.click()
     page.wait_for_function("!!d.active || !!document.querySelector('[data-stride-ordinary-launch]')")
     if not page.evaluate('!!d.active'):
      page.locator('[data-stride-ordinary-launch]').first.click()
     page.wait_for_function('!!d.active')
     resumed=page.evaluate("""k=>{
      const a=d.active,dose=a.originalPrescription[k];
      return {plan:a.originalPlan,dose,history:d.history,manual:strideWorkSetRepDefault({...a,s:0},k,{kg:19,reps:7},7).reps};
     }""",a['k'])
     assert resumed['plan']==a['plan'],(arm,weeks,resumed['plan'],a['plan'])
     assert resumed['dose']==a['detail'][a['k']] and resumed['history']==json.loads(before)[2] and resumed['manual']==7
     page.wait_for_function('!!navigator.serviceWorker.controller',timeout=20000)
     persisted=state(page)
     c.set_offline(True);page.reload(wait_until='domcontentloaded')
     assert page.evaluate('!navigator.onLine&&!!navigator.serviceWorker.controller')
     assert state(page)==persisted,(arm,weeks,'offline drift')
     launches+=1
    for v in a['detail'].values():v.pop('cycleTarget',None);v.pop('cycleIntent',None)
    answers.append((a['plan'],a['detail'],json.loads(before),a['oracle']))
    c.close()
   assert answers[0][:3]==answers[1][:3],(weeks,focus,shape)
   count+=1
   print('PORTFOLIO',weeks,focus,shape,answers[1][-1],flush=True)
 assert visible>=1,visible
 assert launches==4,launches
 print('A/B',count,'native reads,',visible,'observable positive Parcours projections,',launches,'native launches and offline resumptions')
 br.close()

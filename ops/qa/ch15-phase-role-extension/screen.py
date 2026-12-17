"""Frozen synthetic CH27 panel; uses real Chromium scripts and native Parcours samples."""
from pathlib import Path
from datetime import datetime,timezone,timedelta
from playwright.sync_api import sync_playwright, Error as PlaywrightError
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from itertools import product
import sys,os,json,threading,re
root=Path(sys.argv[1]).resolve()
arm=sys.argv[2]
out=Path(sys.argv[3])
class Handler(SimpleHTTPRequestHandler):
 def __init__(self,*a,**k):super().__init__(*a,directory=str(root),**k)
 def log_message(self,*a):pass
srv=ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=srv.serve_forever,daemon=True).start()
origin=f'http://127.0.0.1:{srv.server_port}/'
t0=datetime(2026,1,5,18,tzinfo=timezone.utc)
cases=list(product(('glutes','chest','shoulders','strength'),('beginner','regular','advanced'),(2,3,4),(45,75),('equipped','limited')))
sentinels=[('glutes','advanced',3,75,'hinge'),('shoulders','advanced',3,75,'vertical'),
 ('chest','regular',3,75,'fly'),('strength','advanced',2,75,'pulley'),('glutes','beginner',2,45,'equipped')]
wire=r"""([focus,level,n,budget,inv])=>{
 const gym='Salle fictive',now=Date.now(),days=[1,2,4,6].slice(0,n),
 secondary=focus==='glutes'?['upper']:['chest','shoulders'].includes(focus)?['legs']:[],
 p={id:'ch27-'+[focus,level,n,budget,inv].join('-'),name:'Programme fictif',focus,secondary,frequency:n,weeks:8,
 completed:0,total:8*n,started:now,sessions:[],changes:[],gym,strideWeekdays:days};
 d={name:'Profil fictif',history:[],programHistory:[],gym,focus,secondary,level,preferredFrequency:n,
  birthDate:'1984-07-01',lastDuration:budget,strideGymConfirmed:true,strideGoalsConfirmed:true,stridePreferredWeekdays:days,
  strideResistanceExperience:level==='beginner'?'new':'familiar',coachScreen:'none',readiness:[],health:[],settings:{},photos:[],program:p};
 const have=['bike','press','incline','pec','row','lat','leg','ham','hip','shoulder','tri','curl','pal','dead','calf',
  'cablefly','dbpress','abduct','kick','kbdead','stepup','legext','eq_kettlebell','eq_box','eq_bench','eq_dumbbells',
  'facepull','rear','lowrow','highrow','dbrow','pullover','straightpull','dblateral','cablecurl','hammercurl','neutralpulldown',
  'assisted','assistpull','assistdip','box','standingham','seatedcalf','cablekick','wallpress','dbshoulder',
  'eq_highpulley','eq_straightbar','overheadtri','trxpress','eq_trx','backext','kbgoblet','eq_doublepulley','eq_lowpulley','eq_handle',
  'hack','cablepress','eq_rack','eq_barbell','eq_mat','eq_latbar','eq_rope','eq_singlepulley','glutebridge'];
 const remove=({limited:['press','ham','shoulder','row','hip','pec','hack','eq_barbell'],hinge:['ham','lyingham','standingham','hip','hipglute','abduct','kick','cablekick','backext','legext'],vertical:['shoulder'],fly:['pec'],pulley:['press','dbpress','trxpress','decline','barbench']})[inv]||[];
 gyms={[gym]:{present:have.filter(k=>!remove.includes(k)),absent:inv==='vertical'||inv==='fly'?[]:remove}};
 const history=({vertical:'dbshoulder',pulley:'cablepress',fly:'cablefly',hinge:'glutebridge'})[inv];
 profiles={current:'fixture',items:{fixture:{name:d.name,data:d},neighbor:{name:'Voisin fictif',data:{marker:'untouched'}}}};
 if(history)for(const ago of [12,8]){
  const end=now-ago*86400000;
  d.history.push({programId:'ancien-fictif',once:true,gym,originalGym:gym,start:end-100000,end,
   closureKind:'finished',originalPlan:[history],originalPrescription:{[history]:{sets:2,reps:'10–12',rest:90}},
   feedback:{difficulty:'normal',fatigue:'normal'},logs:[1,2].map(setNumber=>({k:history,kg:37,reps:10,feel:'normal',status:'complete',gym,setNumber,date:end-1000*setNumber}))});
 }
 document.querySelector('nav').style.visibility='';show('home');save();
}"""
capture=r"""([i,budget])=>{
 const p=d.program, now=Date.now(), history=JSON.stringify(d.history);
 const spec0=strideRouteProgramAt(p,i,budget), normal=strideQaOrdinaryChoice(spec0,budget,p);
 const spec=normal?strideRouteOrdered(normal,strideRouteProgramKey(p,budget),strideRouteFull(normal)):spec0;
 const plan=spec.plan||[], all=plan.map(k=>{
  const v=spec.details[k], primary=muscleFor(k);
  return {k,pattern:movementPatterns[k]||'',primary,timed:isTimed(k),confirmed:exercisePresent(k),safe:safeAvailable(k),
   sets:v.sets,rest:v.rest,reps:v.reps,minutes:v.minutes,compound:strideCompound(k), force:v.strideForceRole||'',
   kg:v.cycleTarget?.kg??null};
 });
 const chosen=all.filter(x=>!x.timed);
 const primaryPool=({glutes:['glutes'],chest:['chest'],shoulders:['shoulders']})[p.focus];
 const direct=chosen.filter(x=>!primaryPool||primaryPool.includes(x.primary));
 const anchor=chosen.find(x=>x.force==='force')||direct.find(x=>x.compound)||chosen.find(x=>x.compound)||null;
 if(history!==JSON.stringify(d.history))throw Error('preview rewrote history');
 return {valid:!!spec.valid,reason:spec.reason||'',kind:spec.kind||'',planned:strideEstimateTarget(spec,budget).planned,
  anchor:anchor?.k||null, direct:direct.reduce((n,x)=>n+x.sets,0),all};
}"""
def set_slot(page,i,n):
 w,day=divmod(i,n)
 page.clock.set_fixed_time(t0+timedelta(days=w*7+day*2))
 page.evaluate('i=>{d.program.completed=i}',i)
def browsercase(page,c,native):
 page.clock.set_fixed_time(t0);page.evaluate(wire,c)
 rows=[]
 for i in range(4*c[2]):
  set_slot(page,i,c[2]);x=page.evaluate(capture,[i,c[3]])
  rows.append(x)
 # Five independently reported real reader entry points, not additional matrix cells.
 launched=None
 if native:
  i=next(i for i,x in enumerate(rows) if x['valid'] and (x['kind']=='lowerB' if c[-1]=='hinge' else x['kind'].startswith('upper') if c[-1]=='vertical' else True))
  set_slot(page,i,c[2])
  page.locator('nav [data-route="journey"]').click()
  page.locator('button[onclick="strideUpcomingSession()"]').click()
  dlg=page.locator('#strideUpcomingSession[open]')
  visible=dlg.locator('.stride-route-preview-row').all_inner_texts()
  dlg.get_by_role('button',name='Fermer',exact=True).click()
  before=page.evaluate('JSON.stringify([d.program,d.history,profiles.items.neighbor])')
  page.locator('nav [data-route="home"]').click()
  page.get_by_role('button',name='C’est parti',exact=False).first.click()
  chooser=page.locator('#launchadvice[open] [data-stride-ordinary-launch]')
  if chooser.count():chooser.click()
  page.wait_for_function('!!d.active')
  after=page.evaluate('()=>({plan:d.active.plan,dose:d.active.prescription,supplemental:d.active.supplemental})')
  assert [x['k'] for x in rows[i]['all']]==after['plan'],(c,i,rows[i],after)
  dose={x['k']:x for x in rows[i]['all']}
  for k in after['plan']:
   for kf in ('sets','rest','reps','minutes'):
    assert dose[k].get(kf)==after['dose'][k].get(kf),(c,k,kf)
  assert before==page.evaluate('JSON.stringify([d.program,d.history,profiles.items.neighbor])')
  launched={'slot':i,'visible':visible,'plan':after['plan']}
  print('NATIVE27',arm,c,launched['slot'],launched['plan'],flush=True)
 return {'cfg':c,'rows':rows,'native':launched}

try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.environ['STRIDE_CHROMIUM'],args=['--no-sandbox','--no-proxy-server','--disable-dev-shm-usage'])
  ctx=b.new_context(timezone_id='Europe/Paris',viewport={'width':390,'height':844},service_workers='block')
  ctx.route('**/*',lambda r:r.continue_() if r.request.url.startswith(origin) else r.abort())
  p=ctx.new_page();p.goto(origin,wait_until='domcontentloaded');nchanges=0
  for f,level,n,mins,inventory in product(('back','legs','shoulders','strength'),('beginner','regular','advanced'),(2,3,4),(45,75),('equipped','limited')):
   c=[f,level,n,mins,inventory];p.clock.set_fixed_time(t0);p.evaluate(wire,c)
   for slot in range(n):
    idx=4*n+slot;set_slot(p,idx,n)
    before=p.evaluate(capture,[idx,mins]);snap=p.evaluate('JSON.stringify(d.history)')
    old,target=('rear','facepull') if f=='back' else ('calf','seatedcalf')
    if f not in ('back','legs') or not any(z['k']==old for z in before['all']):continue
    p.evaluate(r"""([base,key,kind,idx])=>{
     const gym=gymName(),pool=gyms[gym];if(!pool.absent.includes(base))pool.present.push(base);
     if(!pool.absent.includes(key))pool.present.push(key,'eq_anklestrap','eq_lowpulley','eq_doublepulley','eq_handle','eq_highpulley','eq_rope');
     const h=(k,sessionNumber,days,programId)=>{const end=Date.now()-days*86400000;
      return {programId,sessionNumber,sessionKind:kind,gym,originalGym:gym,start:end-180000,end,closureKind:'finished',originalPlan:[k],originalPrescription:{[k]:{sets:2,reps:10,rest:90}},
       feedback:{difficulty:'normal',fatigue:'medium'},logs:[1,2].map(setNumber=>({k,gym,setNumber,status:'complete',kg:0,reps:10,feel:'normal',date:end-500}))};
     };
     const n=d.program.frequency;
     d.history.push(h(base,idx+1-n,7,d.program.id),h(base,idx+1-2*n,14,d.program.id),h(key,1,10,'known'),h(key,2,13,'known'));
    }""",[old,target,before['kind'],idx])
    test=p.evaluate(capture,[idx,mins])
    status=p.evaluate(r"""([base,key])=>[base,key].map(k=>({k,present:exercisePresent(k),safe:safeAvailable(k),images:strideMannequinEntry(k)?.images?.length||0,pattern:movementPatterns[k],credits:muscleCredits(k)}))""",[old,target])
    if any(z['k']==target for z in test['all']) and not any(z['k']==old for z in test['all']):
     nchanges+=1; print('WARM_ACTIVE15',arm,c,slot,status,flush=True)
    if level=='advanced' and mins==75 and inventory=='equipped':
     print('WARM_WITNESS15',arm,c,slot,status,[z['k'] for z in test['all']],flush=True)
    p.evaluate('x=>{d.history=JSON.parse(x)}',snap)
  print('WARM_COUNT15',arm,nchanges,flush=True)
  b.close()
finally:srv.shutdown()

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
 const gym=focus==='back'?'Salle A fictive':'Salle B fictive',now=Date.now(),days=[1,2,4,6].slice(0,n),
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
A='Salle fictive'; B='Salle provisoire fictive'
check_phase_load=''; loaded_phase=[]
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
  if k==check_phase_load and st['s']==0 and not any(z['k']==k for z in loaded_phase):
   read=kg.input_value()
   assert read in ('','0','7'),(k,read)
   loaded_phase.append({'k':k,'value':read})
   print('ISOLATED_KG15',k,repr(read),flush=True)
  kg.fill('7' if k in ('facepull','seatedcalf') else '33' if venue==A else '19')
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


spec=r"""()=>{const p=d.program,t=strideRouteTarget(),s=strideRouteProgramAt(p,p.completed,t),o=strideQaOrdinaryChoice(s,t,p);
 const x=o?strideRouteOrdered(o,strideRouteProgramKey(p,t),strideRouteFull(o)):s;
 return {plan:x.plan,dose:x.details,kind:x.kind,warnings:x.warnings,minutes:strideEstimateTarget(x,t).planned};}"""
def show_preview(page):
 page.locator('nav [data-route="journey"]').click()
 page.locator('button[onclick="strideUpcomingSession()"]').click()
 dlg=page.locator('#strideUpcomingSession[open]')
 x=page.evaluate(spec)
 shown=dlg.locator('.stride-route-preview-row .journey-step b').all_text_contents()
 assert shown==page.evaluate('xs=>xs.map(strideRouteExerciseName)',x['plan']),(x,shown)
 marked=[w for w in x['warnings'] if w.startswith('Ce bloc alterne un accessoire')]
 assert all(w in dlg.locator('[data-stride-week-complement]').all_text_contents() for w in marked)
 dlg.get_by_role('button',name='Fermer',exact=True).click()
 return x,marked
def launch(page,x):
 page.locator('nav [data-route="home"]').click();page.get_by_role('button',name='C’est parti',exact=False).first.click()
 ordinary=page.locator('#launchadvice[open] [data-stride-ordinary-launch]')
 if ordinary.count():ordinary.click()
 page.wait_for_function('!!d.active')
 assert page.evaluate("JSON.stringify([d.active.plan,d.active.prescription])")==page.evaluate("x=>JSON.stringify([x.plan,x.dose])",x)
def run(page,focus):
 global A,B,check_phase_load,loaded_phase
 A='Salle A fictive' if focus=='back' else 'Salle B fictive';B='Autre site fictif'
 n=3 if focus=='back' else 4
 slot=2
 prev=3*n+slot; boundary=4*n+slot
 c=[focus,'advanced',n,75,'equipped']
 base,target=('rear','facepull') if focus=='back' else ('calf','seatedcalf')
 page.clock.set_fixed_time(t0);page.evaluate(wire,c)
 page.evaluate(r"""([n,slot,base,target])=>{
  const gym=gymName(),today=Date.now(),day=86400000, p=d.program;
  gyms[gym].present.push(target,'eq_highpulley','eq_rope');
  const old= p.completed=2*n+slot;
  const kind=sessionKind(p,old);
  const row=(k,sessionNumber,offset,programId)=>{const end=today+offset*day;
   return {programId,sessionNumber,sessionKind:kind,gym,originalGym:gym,start:end-180000,end,
    originalPlan:[k],originalPrescription:{[k]:{sets:2,reps:'10–12',rest:90}},
    closureKind:'finished',feedback:{difficulty:'normal',fatigue:'medium'},logs:[1,2].map(setNumber=>({k,setNumber,gym,kg:k===target?0:33,reps:10,
     feel:'normal',status:'complete',date:end-500}))};
  };
  d.history=[row(target,1,10,'fictif-salle'),row(target,2,14,'fictif-salle'),row(base,old+1,14+slot*2,p.id)];
  p.completed=3*n+slot;save();show('home');
 }""",[n,slot,base,target])
 for i in range(prev,boundary+1):
  date(page,(i//n)*7+(i%n)*2)
  assert page.evaluate('d.program.completed')==i
  x,note=show_preview(page)
  if i==prev:assert base in x['plan'] and target not in x['plan'] and not note
  if i==boundary:
   eligible=arm=='candidate'
   assert bool(note)==eligible,(focus,x,note)
   assert (target in x['plan'])==eligible and (base in x['plan'])!=eligible
   a=page.evaluate("""script=>{const old=window.OneStrideSalleExerciseVariation;
    try{window.OneStrideSalleExerciseVariation={...old,selectPhaseAccessory:()=>null};return eval(script)()}
    finally{window.OneStrideSalleExerciseVariation=old;}
   }""",spec)
   if eligible:
    assert x['plan']==[target if k==base else k for k in a['plan']]
    assert x['minutes']==a['minutes'] and not x['dose'][target].get('cycleTarget')
    for k,d in x['dose'].items():
     if k==target:assert all(d[j]==a['dose'][base][j] for j in ('sets','reps','rest','minutes'))
     else:assert d==a['dose'][k]
    hold=page.evaluate("""([target,src])=>{
     const p=d.program,g=gyms[gymName()],keep=g.absent.slice(),memo=JSON.stringify([p,d.history]);
     try{g.absent.push(target);const t=strideRouteTarget(),x=strideRouteProgramAt(p,p.completed,t);
      return {safe:safeAvailable(target),found:x.plan.includes(target),note:x.warnings.some(s=>s.startsWith('Ce bloc alterne')),same:memo===JSON.stringify([p,d.history])};
     }finally{g.absent=keep;}
    }""",[target,base]);assert hold=={'safe':False,'found':False,'note':False,'same':True},hold
  before=page.evaluate('d.history')
  launch(page,x)
  if i==boundary:
   kept=page.evaluate("localStorage.getItem(profileKey)")
   page.reload(wait_until='domcontentloaded')
   date(page,(i//n)*7+(i%n)*2)
   assert page.evaluate("localStorage.getItem(profileKey)")==kept
   page.get_by_role('button',name=re.compile(r'^Reprendre\s*→$')).click()
   assert page.evaluate("localStorage.getItem(profileKey)")==kept
  check_phase_load=target if note else '';loaded_phase=[]
  complete(page,99,A)
  if note:
   assert len(loaded_phase)==1 and loaded_phase[0]['value'] in ('','0')
  assert page.evaluate('d.history')[:-1]==before
  assert page.evaluate('d.program.completed')==i+1
  if note:
   assert page.evaluate("k=>d.history.at(-1).logs.some(x=>x.k===k&&x.kg===7&&x.status==='complete')",target)
  print('ROLE_PHASE15',arm,focus,i,x['plan'],bool(note),loaded_phase,flush=True)
 return x['plan']
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.environ['STRIDE_CHROMIUM'],args=['--no-sandbox','--no-proxy-server','--disable-dev-shm-usage','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
  ctx=b.new_context(timezone_id='Europe/Paris',viewport={'width':390,'height':844},service_workers='block')
  ctx.route('**/*',lambda r:r.continue_() if r.request.url.startswith(origin) else r.abort())
  pg=ctx.new_page();pg.set_default_timeout(12000);pg.on('dialog',lambda x:x.accept())
  pg.goto(origin,wait_until='domcontentloaded');run(pg,os.environ['STRIDE_ROLE']);b.close()
finally:srv.shutdown()

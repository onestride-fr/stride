from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from datetime import datetime,timezone,timedelta
import threading,sys,json,hashlib,os,re
root=Path(sys.argv[1]).resolve()
variant=sys.argv[2]
waves=int(sys.argv[3]); combined=os.environ.get('CH19_CH23_TEST')
keys={
 'push-venue-presumed-post':('advanced','chest',['legs'],3,[1,3,5],60,''),
 'push-venue-presumed-alt':('advanced','chest',['legs'],3,[1,3,5],60,''),
 'push-venue-empty-short':('advanced','chest',['legs'],3,[1,3,5],35,''),
 'push-occupied':('advanced','chest',['legs'],3,[1,3,5],60,''),
 'push-venue-db':('advanced','chest',['legs'],3,[1,3,5],60,''),
 'push-venue-short':('advanced','chest',['legs'],3,[1,3,5],35,''),
 'push-venue-empty':('advanced','chest',['legs'],3,[1,3,5],60,''),
 'push-venue-vertical':('advanced','shoulders',['legs'],3,[1,3,5],60,''),
 'lateral-venue-db':('advanced','back',['legs'],3,[1,3,5],60,''),
 'lateral-venue-cable':('advanced','back',['legs'],3,[1,3,5],60,''),
 'lateral-venue-short':('advanced','back',['legs'],3,[1,3,5],35,''),
 'lateral-venue-empty':('advanced','back',['legs'],3,[1,3,5],60,''),
 'lateral-occupied-guard':('advanced','back',['legs'],3,[1,3,5],60,''),
 'equip-accessory-unknown':('advanced','shoulders',['legs'],3,[1,3,5],75,''),
 'equip-accessory-confirmed':('advanced','shoulders',['legs'],3,[1,3,5],75,''),
 'equip-bench-lost':('advanced','shoulders',['legs'],3,[1,3,5],75,''),
 'equip-venue':('advanced','balanced',[],4,[1,2,4,6],60,''),
 'equip-venue-short':('advanced','balanced',[],4,[1,2,4,6],35,''),
 'free-push':('advanced','strength',[],2,[1,4],60,''),
 'free-push-3':('advanced','strength',[],3,[1,3,5],75,''),
 'free-push-unknown':('advanced','strength',[],2,[1,4],60,''),
 'free-push-norep':('advanced','strength',[],2,[1,4],60,''),
 'free-push-machine':('advanced','strength',[],2,[1,4],60,''),
 'free-push-absent-machine':('advanced','strength',[],2,[1,4],60,''),
 'free-push-foreign':('advanced','strength',[],2,[1,4],60,''),
 'free-push-regular':('regular','strength',[],2,[1,4],60,''),
 'free-push-restricted':('advanced','strength',[],2,[1,4],60,''),
 'pulley-push-knee-union':('advanced','muscle',[],4,[1,2,4,6],75,''),
 'pulley-push-two':('advanced','muscle',[],2,[1,4],60,''),
 'pulley-push-unknown':('advanced','muscle',[],3,[1,3,5],75,''),
 'pulley-push-missing-handle':('advanced','muscle',[],3,[1,3,5],75,''),
 'pulley-push-foreign':('advanced','muscle',[],3,[1,3,5],75,''),
 'pulley-push-restricted':('advanced','muscle',[],3,[1,3,5],75,''),
 'pulley-push-local-press':('advanced','muscle',[],3,[1,3,5],75,''),
 'pulley-push-norep':('advanced','muscle',[],3,[1,3,5],75,''),
 'pulley-push-confirmed-return':('advanced','muscle',[],3,[1,3,5],75,''),
 'pulley-push-equipment-lost':('advanced','muscle',[],3,[1,3,5],75,''),
 'pulley-push-venue':('advanced','muscle',[],3,[1,3,5],75,''),
 'pulley-push-chest':('advanced','chest',['legs'],3,[1,3,5],75,''),
 'pulley-push-pain':('advanced','muscle',[],3,[1,3,5],75,''),
 'pulley-push':('advanced','muscle',[],3,[1,3,5],75,''),

 'box-press-presumed':('advanced','glutes',['upper'],3,[1,3,5],90,''),
 'box-short':('advanced','glutes',['upper'],3,[1,3,5],45,''),
 'box-presumed':('advanced','glutes',['upper'],3,[1,3,5],90,''),
 'box-knee-restricted':('advanced','glutes',['upper'],3,[1,3,5],90,''),

 'glute3':('regular','glutes',['upper'],3,[1,3,5],60,''),
 'glute3-advanced':('advanced','glutes',['upper'],3,[1,3,5],90,''),
 'leg2':('beginner','legs',['balanced'],2,[1,4],35,''),
 'squat-hack':('advanced','balanced',[],4,[1,2,4,6],75,''),
 'squat-belt':('advanced','balanced',[],4,[1,2,4,6],75,''),
 'squat-goblet':('regular','balanced',[],4,[1,2,4,6],60,''),
 'squat-unknown':('advanced','balanced',[],4,[1,2,4,6],75,''),
 'squat-absent':('advanced','balanced',[],4,[1,2,4,6],75,''),
 'squat-knee-restricted':('advanced','balanced',[],4,[1,2,4,6],75,''),
 'squat-short':('advanced','balanced',[],4,[1,2,4,6],35,''),
 'squat-legacy':('advanced','balanced',[],4,[1,2,4,6],75,''),
 'home-squat':('regular','balanced',[],4,[1,2,4,6],45,''),
 'rank-fly':('regular','chest',['legs'],3,[1,3,5],60,''),
 'rank-lateral':('regular','shoulders',['legs'],3,[1,3,5],60,''),
 'rank-curl':('regular','arms',['legs'],3,[1,3,5],60,''),
 'rank-mixed':('advanced','balanced',[],4,[1,2,4,6],75,''),
 'rank-legacy':('regular','chest',['legs'],3,[1,3,5],60,''),
 'rank-fly-gear-unknown':('regular','chest',['legs'],3,[1,3,5],60,''),
 'rank-target-present':('regular','chest',['legs'],3,[1,3,5],60,''),
 'rank-bar-presumed':('regular','arms',['legs'],3,[1,3,5],60,''),
 'rank-present':('advanced','balanced',[],4,[1,2,4,6],75,''),
 'rank-unknown':('regular','shoulders',['legs'],3,[1,3,5],60,''),
 'rank-restricted':('regular','chest',['legs'],3,[1,3,5],60,''),
 'rank-low-time':('regular','shoulders',['legs'],3,[1,3,5],35,''),
 'home-floor':('regular','balanced',[],4,[1,2,4,6],45,''),
 'balanced4':('regular','balanced',[],4,[1,2,4,6],60,''),
 'arms3':('regular','arms',['legs'],3,[1,3,5],60,''),
 'push3':('advanced','muscle',[],3,[1,3,5],90,'ppl'),
}
level,focus,secondary,freq,days,lt,layout=keys[variant]
offsets=sorted((d+6)%7 for d in days)
dialogs=[]
class Handler(SimpleHTTPRequestHandler):
 def __init__(self,*a,**kw):super().__init__(*a,directory=str(root),**kw)
 def log_message(self,*a):pass
srv=ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=srv.serve_forever,daemon=True).start()
origin=f'http://127.0.0.1:{srv.server_port}/'
cases=[]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ['STRIDE_CHROMIUM'],args=['--no-sandbox','--no-proxy-server','--disable-dev-shm-usage'])
 ctx=b.new_context(timezone_id='Europe/Paris',viewport={'width':390,'height':844},service_workers='block')
 ctx.route('**/*',lambda route:route.continue_() if route.request.url.startswith(origin) else route.abort())
 page=ctx.new_page()
 page.on('dialog',lambda d:(dialogs.append(d.message),d.accept()))
 page.goto(origin,wait_until='domcontentloaded')
 t0=datetime(2026,1,5,18,tzinfo=timezone.utc)
 page.clock.set_fixed_time(t0)
 page.evaluate("""({focus,secondary,lt,days,freq,level,variant})=>{
 localStorage.setItem('onestride-goal-pilot:synthetic','on');
 const gym=variant.startsWith('home-')?strideHome:'Salle fictive';d={gym,birthDate:'1984-07-01',strideGymConfirmed:true,strideGoalsConfirmed:true,focus,secondary,preferredFrequency:0,lastDuration:lt,level,strideResistanceExperience:level==='beginner'?'new':'familiar',coachScreen:'none',history:[],health:[],photos:[],readiness:[],settings:{}};
 profiles={current:'synthetic',items:{synthetic:{name:'Témoin fictif',data:d}}};
 gyms={[gym]:{present:['bike','press','incline','pec','row','lat','leg','ham','hip','shoulder','tri','curl','pal','dead','calf','cablefly','dbpress','abduct','kick','kbdead','stepup','legext','eq_kettlebell','eq_box','eq_bench','eq_dumbbells','facepull','rear','lowrow','highrow','dbrow','pullover','straightpull','dblateral','rear','cablecurl','hammercurl','neutralpulldown'],absent:[]}};

 gyms[gym].present.push('assisted','assistpull','assistdip','eq_box','box','stepup','standingham','seatedcalf','cablekick','wallpress','dbshoulder','eq_highpulley','eq_straightbar','overheadtri','facepull','trxpress','eq_trx','backext','kbgoblet','eq_doublepulley','eq_lowpulley','eq_handle');
 if(variant.startsWith('home-')){
  d.homeMode='classic';d.strideHomeGear={items:variant==='home-floor'?['mat']:['mat','kettlebell','box'],custom:[]};
 }
 if(variant.startsWith('free-push')||variant.startsWith('pulley-push')){
  const inv=gyms[gym],key=variant.startsWith('pulley-push')&&variant!=='pulley-push-local-press'?'cablepress':(['free-push-machine','pulley-push-local-press'].includes(variant)?'press':'barbench');
  inv.present=inv.present.filter(k=>k!=='press');
  if(variant==='free-push-absent-machine'){inv.absent.push('press','dbpress','trxpress','decline','cablepress');}
  if(variant.startsWith('pulley-push'))inv.present.push('cablepress','eq_doublepulley','eq_handle');
  else if(variant!=='free-push-unknown')inv.present.push('barbench','eq_rack','eq_barbell','eq_bench');
  if(variant==='pulley-push-unknown')inv.present=inv.present.filter(k=>!['cablepress','eq_doublepulley','eq_handle'].includes(k));
  if(variant==='pulley-push-missing-handle')inv.absent.push('eq_handle');
  if(!['free-push-norep','free-push-restricted','pulley-push-norep','pulley-push-restricted'].includes(variant))
   for(const ago of [12,8]){
    const end=Date.now()-ago*86400000,where=['free-push-foreign','pulley-push-foreign'].includes(variant)?'Autre salle fictive':gym;
    d.history.push({programId:'ancien-fictif',once:true,gym:where,originalGym:where,
     start:end-100000,end,closureKind:'finished',originalPlan:[key],
     originalPrescription:{[key]:{sets:2,reps:'10–12',rest:90}},
     feedback:{difficulty:'normal',fatigue:'normal'},logs:[1,2].map(setNumber=>({k:key,kg:37,reps:10,feel:'normal',status:'complete',gym:where,setNumber,date:end-1000*setNumber}))});
   }
 }
 if(['pulley-push-venue','pulley-push-knee-union'].includes(variant))gyms['Salle provisoire']={
  present:[...gyms[gym].present,'press'],absent:[...gyms[gym].absent]
 };
 if(variant==='pulley-push-knee-union'){
  const other=gyms['Salle provisoire'];other.present=other.present.filter(k=>k!=='leg');other.present.push('hack','belt');
 }
 if(variant.startsWith('equip-')){
   if(variant.startsWith('equip-accessory')||variant==='equip-bench-lost'){
    gyms[gym].present=gyms[gym].present.filter(k=>k!=='shoulder'&&!(variant==='equip-accessory-unknown'&&k==='eq_bench'));
    gyms[gym].absent.push('shoulder');
   }
   if(variant.startsWith('equip-venue')){
    gyms['Salle provisoire']={present:gyms[gym].present.filter(k=>k!=='leg'),absent:['leg']};
    gyms['Salle provisoire'].present.push('hack','belt');
   }
 }
 if(variant.startsWith('lateral-')){
   const basic=gyms[gym];
   if(variant.startsWith('lateral-venue')){
    const absent=['row','lowrow','highrow','trxrow','eq_trx'];
    absent.push(variant==='lateral-venue-cable'?'dbrow':'cableone');
    if(variant==='lateral-venue-empty')absent.push('dbrow','eq_dumbbells','eq_lowpulley','eq_singlepulley','eq_doublepulley');
    gyms['Salle provisoire']={present:basic.present.filter(x=>!absent.includes(x)),absent};
    if(variant==='lateral-venue-cable')gyms['Salle provisoire'].present.push('cableone','eq_lowpulley','eq_handle');
   }
   if(variant==='lateral-occupied-guard'){
    // Historical interruption fixture only; do not write gym inventory.
    const end=Date.now()-6*86400000;
    d.history.push({programId:'synthetic-other',gym,once:true,originalGym:gym,start:end-900000,end,closureKind:'finished',
     originalPlan:['row'],originalPrescription:{row:{sets:2,reps:'8–12',rest:90}},
     skipEvents:[{k:'row',reason:'still_occupied',replacement:'dbrow',completed:0,date:end-60000}],
     feedback:{difficulty:'normal',fatigue:'normal'},logs:[1,2].map(setNumber=>({k:'dbrow',kg:8,reps:8,gym,setNumber,status:'complete',feel:'normal',date:end-60000+1000*setNumber}))});
   }
 }
 if(variant.startsWith('push-venue-')){
  const inv=gyms[gym];
  const absent=variant==='push-venue-vertical'?['shoulder']:['press','barbench','decline','cablepress','trxpress'];
  if(variant.startsWith('push-venue-empty'))absent.push('dbpress','strideWallPush','pushup','pushupknee','pushupincline');
  const present=inv.present.filter(x=>!absent.includes(x)&&!(variant==='push-venue-presumed-alt'&&x==='eq_bench'));
  gyms['Salle provisoire']={present,absent:variant==='push-venue-presumed-post'?absent.filter(x=>x!=='press'):absent};
 }
 if(variant==='push-occupied'){
  d.history=[9,6].map(ago=>{const end=Date.now()-ago*86400000;return {programId:'fictif-occupé',gym,once:true,originalGym:gym,start:end-900000,end,closureKind:'finished',
   originalPlan:['press'],originalPrescription:{press:{sets:2,reps:'8–12',rest:90}},
   skipEvents:[{k:'press',reason:'still_occupied',replacement:'dbpress',completed:0,date:end-60000}],
   feedback:{difficulty:'normal',fatigue:'normal'},logs:[1,2].map(setNumber=>({k:'dbpress',kg:8,reps:8,gym,setNumber,status:'complete',feel:'normal',date:end-60000+1000*setNumber}))};});
 }
 if(variant.startsWith('rank-')){
  const inv=gyms[gym],names=['rank-fly','rank-fly-gear-unknown','rank-target-present','rank-legacy'].includes(variant)?['pec']:['rank-curl','rank-bar-presumed'].includes(variant)?['curl']:['lateral','pec','curl'];
  inv.present=inv.present.filter(x=>!names.includes(x)&&!['preacher','cablebarcurl','dblateral','cablefly','eq_dumbbells','eq_doublepulley','eq_handle','eq_lowpulley'].includes(x));
  if(['rank-present','rank-legacy','rank-target-present'].includes(variant))inv.present.push(...names);
  if(variant!=='rank-unknown')inv.present.push('dblateral','cablefly','cablebarcurl','eq_dumbbells','eq_doublepulley','eq_lowpulley','eq_handle');
  if(variant!=='rank-bar-presumed'&&variant!=='rank-unknown')inv.present.push('eq_straightbar');
  if(variant==='rank-fly-gear-unknown')inv.present=inv.present.filter(k=>k!=='eq_doublepulley');
 }
 if(variant.startsWith('squat-')){
  const inv=gyms[gym];
  inv.present=inv.present.filter(k=>!['hack','belt','kbgoblet','eq_kettlebell','stepup','eq_box','box'].includes(k));
  if(['squat-hack','squat-knee-restricted','squat-short','squat-legacy'].includes(variant))inv.present.push('hack');
  if(variant==='squat-belt')inv.present.push('belt');
  if(variant==='squat-goblet')inv.present.push('kbgoblet','eq_kettlebell');
  if(variant==='squat-absent')inv.absent=['hack','belt','eq_kettlebell','kbgoblet'];
 }
 if(variant.startsWith('box-')){
  const inv=gyms[gym];
  inv.absent=['hack','belt','smithsquat','kbgoblet','dbsquat','strideSquat'];
  inv.present=inv.present.filter(k=>k!=='leg'&&!inv.absent.includes(k));
  if(variant==='box-presumed')inv.present=inv.present.filter(k=>!['eq_box','box','stepup'].includes(k));
 }
 show('home');save();goalEditor(true);
 }""",{'focus':focus,'secondary':secondary,'lt':lt,'days':days,'freq':freq,'level':level,'variant':variant})
 day_names={1:'lundi',2:'mardi',3:'mercredi',4:'jeudi',5:'vendredi',6:'samedi',0:'dimanche'}
 intent='Je veux développer mes pectoraux et renforcer mes jambes.'
 day_list=', '.join(day_names[d] for d in days[:-1])+' et '+day_names[days[-1]]
 page.locator('#goaltext').fill(intent+" Je peux m’entraîner uniquement le "+day_list+".")
 page.locator('#aibutton').click()
 page.locator('[data-stride-days-draft]').get_by_role('button').click()
 assert page.locator('#preferredfreq').input_value()==str(freq)
 assert page.evaluate('!d.program && !d.stridePreferredWeekdays')
 page.locator('#strideIntakeDuration').select_option(str(lt))
 page.locator('#focus').select_option(focus)
 remove=page.get_by_role('button',name='Retirer cet objectif')
 while remove.count():remove.first.click()
 for goal in secondary:page.locator('#secondaryPicker').select_option(goal)
 if variant in ('box-knee-restricted','squat-knee-restricted','rank-restricted','free-push-restricted','pulley-push-restricted'):
  restriction=page.locator('#movement_push' if variant in ('rank-restricted','free-push-restricted','pulley-push-restricted') else '#movement_knee')
  restriction.evaluate("""e=>{for(let x=e.parentElement;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;}""")
  restriction.check()
 def choose_layout(value):
  sec=page.locator('[data-stride-layout]')
  if not sec.evaluate("(x)=>x.open"):sec.locator('summary').click()
  sec.locator('#strideLayoutOption').select_option(value)
  panel=page.locator('[data-stride-deep-show]').locator('xpath=..')
  if not panel.evaluate("(x)=>x.open"):panel.locator('summary').click()
  panel.locator('[data-stride-deep-show]').click()
  return panel.locator('[data-stride-deep-result]')
 if layout:
  pr=choose_layout(layout)
  assert 'Semaine 1' in pr.inner_text() and pr.locator(':scope > details').count()==freq
 seed_count=page.evaluate('d.history.length')
 page.get_by_role('button',name='Créer mon programme personnalisé').click()
 page.wait_for_function('!!d.program')
 assert page.evaluate("d.program.frequency")==freq and page.evaluate("d.program.completed===0") and page.evaluate("d.history.length")==seed_count
 assert page.evaluate("d.program.strideWeekdays")==days
 assert page.evaluate("d.program.focus")==focus and page.evaluate("d.program.secondary")==secondary
 def now_shift(ms):
  page.clock.set_fixed_time(datetime.fromtimestamp(ms/1000,timezone.utc))
 def complete():
  empty_value=None;seen_alt=False
  for n in range(110):
   st=page.evaluate("""()=>({now:Date.now(),i:d.active.i,n:d.active.plan.length,rest:d.active.rest,k:d.active.plan[d.active.i],timer:d.active.cardioTimer?.end,kind:d.active.sessionKind,timed:!!document.querySelector('#strideCardioAction')})""")
   if st['i']>=st['n']:break
   if st['rest']:
    now_shift(max(st['rest'],st['now'])+1000)
    page.locator('button[onclick="strideFinishExerciseRest(d.active)"]').click()
    continue
   if st['timed']:
    page.locator('#strideCardioAction').click()
    end=page.evaluate('d.active.cardioTimer.end')
    now_shift(end+1000)
    page.evaluate("strideUpdateCardioAction()")
    page.locator('#strideCardioAction').click()
    continue
   kg=page.locator('#kg')
   if st['k'] in ('seatedcalf','overheadtri') and not seen_alt:
    empty_value=kg.input_value();seen_alt=True
   if st['k'] in ('trxpress','strideWallPush') and page.evaluate('d.active.s===0') and not page.evaluate("k=>d.history.some(h=>h.logs?.some(z=>z.k===k))",st['k']):
    assert kg.input_value() not in ('20','20.0'),(st,kg.input_value())
   if st['k'] in ('hack','belt') and page.evaluate("k=>d.active.s===0&&!d.history.some(h=>h.logs?.some(z=>z.k===k))",st['k']):
    assert kg.input_value() not in ('20','20.0'),(st,kg.input_value())
   if st['k'] in ('cablefly','dblateral','cablebarcurl') and page.evaluate("k=>d.active.s===0&&!d.history.some(h=>h.logs?.some(z=>z.k===k))",st['k']):
    assert kg.input_value() not in ('20','20.0'),(st,kg.input_value())
   if st['k'] in ('press','barbench','cablepress','row','lowrow','highrow','dbrow','cableone') and page.evaluate('d.active.s===0'):
    print(json.dumps({'workStation':st['k'],'slot':page.evaluate('d.active.sessionNumber'),'firstLoad':kg.input_value()}),flush=True)
   kg.fill('11' if (variant in ('pulley-push-venue','pulley-push-knee-union') or variant.startswith('lateral-venue')) and page.evaluate("d.active.gym==='Salle provisoire'") else '0' if st['k'] in ('trxpress','strideWallPush') else ('8' if st['k'] in ('hack','belt','cablefly','dblateral','cablebarcurl') else '20'))
   page.locator('#reps').fill('10')
   page.locator('#strideWorkSetAction').click()
  assert page.evaluate('d.active.i>=d.active.plan.length')
  page.locator('button[onclick="finish()"]').click()
  page.get_by_role('button',name='Enregistrer mon bilan').click()
  page.wait_for_function('!d.active')
  return empty_value
 # Explicit PPL was selected and committed through Objectifs, not by an internal write.
 mark=page.evaluate("""()=>({roles:weekKinds(d.program),snapshot:d.program.stridePriorityCalendarV1||null,
   method:methodFor(d.program),days:d.program.strideWeekdays})""")
 print(json.dumps({'draft':mark,'level':level,'variant':variant},ensure_ascii=False),flush=True)
 proof=page.evaluate("""()=>Object.fromEntries(['barbench','cablepress','backext','standingham','leg','hack','belt','legext','stepup','kbgoblet','reverse-lunge','forward-lunge','split-squat','smithsquat','dbsquat','strideSquat','ham','lyingham','standingham','hip','glutebridge','kick','cablekick','abduct','calf','seatedcalf','backext','kbdead','press','dbpress','incline','trxpress','row','dbrow','lat','assistpull','shoulder','facepull','rear','curl','hammercurl','tri','overheadtri','pal','dead','pullover','straightpull','plank','bird','crunch','cablecrunch','lateral','dblateral','cablebarcurl','preacher','pec','cablefly','strideWallPush','cableone','pushup','pushupknee','pushupincline','rdl'].map(k=>[k,{name:E[k]?.[0]||null,active:!!E[k],allowed:!!E[k]&&safeAvailable(k),venueIsHome:strideAtHome(),confirmed:strideAtHome()?(strideBody.includes(k)&&available(k)||!!strideHomeDeps[k]?.every(strideGear)):exercisePresent(k),pattern:movementPatterns[k]||null,media:strideMannequinEntry(k)?.images?.length||0,approved:[Object.keys(window.STRIDE_DEMO_APPROVED_CHARACTER_ART||{}),Object.keys(window.STRIDE_DEMO_APPROVED_CHARACTER_ART_LAB290||{}),Object.keys(window.STRIDE_DEMO_APPROVED_CHARACTER_ART_AZURA||{})].flatMap((names,i)=>names.filter(n=>[window.STRIDE_DEMO_APPROVED_CHARACTER_ART,window.STRIDE_DEMO_APPROVED_CHARACTER_ART_LAB290,window.STRIDE_DEMO_APPROVED_CHARACTER_ART_AZURA][i]?.[n]?.entries?.[k]?.length)),atlas:window.STRIDE_DEMO_EXERCISE_ATLAS?.[k]||null}]))""")
 print(json.dumps({'inventory':proof,'variant':variant},ensure_ascii=False),flush=True)
 def recovery_context(dlg):
  return {'rec':dlg.locator('[data-stride-parcours-recovery-context]').all_text_contents(),
   'externalRegion':dlg.locator('[data-stride-external-region]').all_text_contents(),
   'materials':dlg.locator('[data-stride-material-chest-coverage]').evaluate_all('(es)=>es.map(e=>[e.dataset.strideMaterialChestCoverage,e.textContent])')}
 def add_external():
  store_before=page.evaluate("JSON.stringify([d.program,d.history,gyms,d.active])")
  page.evaluate("show('journey')")
  page.get_by_role('button',name='Consulter le programme',exact=True).click()
  page.get_by_role('button',name='Sport hors OneStride').click()
  dlg=page.locator('#activitydialog[open]')
  dlg.locator('#exttype').select_option('cycling')
  dlg.locator('#extminutes').fill('55')
  dlg.locator('#extdate').fill(page.evaluate("()=>{const x=new Date(Date.now()-17*3600000);return new Date(x-x.getTimezoneOffset()*60000).toISOString().slice(0,16)}"))
  dlg.locator('#exteffort').select_option('hard')
  dlg.get_by_role('button',name='Enregistrer',exact=True).click()
  dlg.get_by_role('button',name='Fermer',exact=True).click()
  page.locator('#programdialog').get_by_role('button',name='Retour',exact=True).click()
  assert page.evaluate("externalSportEvents().some(x=>x.effort==='hard'&&x.minutes===55)")
  assert store_before==page.evaluate("JSON.stringify([d.program,d.history,gyms,d.active])")
 d_id=page.evaluate('d.program.id')
 if waves==0:waves=page.evaluate('d.program.weeks')
 total=page.evaluate('d.program.total')
 skipped=0;closed=0;resumed=0
 for i in range(freq*waves):
  next_path=os.environ.get('STRIDE_CH15_RANK_NEXT_ROOT')
  if variant=='rank-legacy' and i==freq:
   page.evaluate("gyms[d.gym].present=gyms[d.gym].present.filter(k=>k!=='pec');save()")
  if next_path and i==freq:
   held=page.evaluate('JSON.stringify([d.program,d.history,d.active])')
   root=Path(next_path).resolve()
   page.reload(wait_until='domcontentloaded')
   page.wait_for_function('!!d.program')
   assert page.evaluate("typeof strideRankVerifiedAccessory==='function'")
   assert held==page.evaluate('JSON.stringify([d.program,d.history,d.active])')
   print(json.dumps({'oldProgrammeIntact':True}),flush=True)
  day=i//freq*7+offsets[i%freq]
  page.clock.set_fixed_time(t0+timedelta(days=day))
  if combined and i in (freq,freq+2):add_external()
  if variant=='pulley-push-pain' and i==freq:
   held=page.evaluate('JSON.stringify([d.program,d.history,d.active])')
   page.evaluate("()=>{d.painExcluded=['cablepress'];save()}")
   assert held==page.evaluate('JSON.stringify([d.program,d.history,d.active])')
   assert page.evaluate("!safeAvailable('cablepress')")
  if variant in ('pulley-push-confirmed-return','pulley-push-equipment-lost','pulley-push-venue','pulley-push-knee-union') and i in (freq,2*freq):
   previous=page.evaluate('JSON.stringify([d.program,d.history,d.active])')
   if variant in ('pulley-push-venue','pulley-push-knee-union'):
    venue='Salle provisoire' if i==freq else 'Salle fictive'
    page.evaluate("show('home')")
    page.get_by_role('button',name=re.compile('Lieu')).first.click()
    page.locator('#dashsettings select[onchange^="selectGym"]').select_option(venue)
    page.wait_for_function("s=>d.gym===s && document.querySelector('#dashsettings select')?.value===s",arg=venue)
    page.get_by_role('button',name='Retour',exact=True).click()
   elif variant=='pulley-push-confirmed-return' and i==freq:
    page.evaluate("""()=>{gyms[d.gym].present.push('press');save()}""")
   elif variant=='pulley-push-equipment-lost':
    page.evaluate("""lost=>{const inv=gyms[d.gym];if(lost)inv.absent.push('cablepress','eq_doublepulley');
     else inv.absent=inv.absent.filter(x=>!['cablepress','eq_doublepulley'].includes(x));save();}""",i==freq)
   assert previous==page.evaluate('JSON.stringify([d.program,d.history,d.active])')
   print(json.dumps({'transition':i+1,'variant':variant,'gym':page.evaluate('d.gym'),'sameProgramAndJournal':True}),flush=True)
  if (variant.startswith('equip-venue') or variant.startswith('lateral-venue') or variant.startswith('push-venue-')) and i in (freq,freq*2):
   held=page.evaluate('JSON.stringify([d.program,d.history,d.active])')
   nextvenue='Salle provisoire' if i==freq else 'Salle fictive'
   page.evaluate("show('home')")
   page.get_by_role('button',name=re.compile('Lieu')).first.click()
   page.locator('#dashsettings select[onchange^="selectGym"]').select_option(nextvenue)
   page.wait_for_function("s=>d.gym===s",arg=nextvenue)
   page.get_by_role('button',name='Retour',exact=True).click()
   assert held==page.evaluate('JSON.stringify([d.program,d.history,d.active])')
  if variant=='equip-bench-lost' and i==0:
   held=page.evaluate('JSON.stringify([d.program,d.history,d.active])')
   page.evaluate("show('journey')")
   page.locator('button[onclick="strideUpcomingSession()"]').click()
   page.locator('#strideUpcomingSession[open]').wait_for()
   assert page.evaluate('strideRouteProgramAt(d.program,0,strideRouteTarget()).plan.includes("dbshoulder")')
   page.locator('#strideUpcomingSession[open]').evaluate('(x)=>x.close()')
   page.evaluate("()=>{const inv=gyms[d.gym];inv.present=inv.present.filter(x=>x!=='eq_bench');inv.absent.push('eq_bench');save()}")
   assert held==page.evaluate('JSON.stringify([d.program,d.history,d.active])')
  before=page.evaluate('JSON.stringify([d.program,d.history,d.active,gyms])')
  page.evaluate("show('journey')")
  preview_budget=page.evaluate('strideRouteTarget()')
  page.locator('button[onclick="strideUpcomingSession()"]').click()
  dlg=page.locator('#strideUpcomingSession[open]');dlg.wait_for()
  assert before==page.evaluate('JSON.stringify([d.program,d.history,d.active,gyms])')
  kind=mark['roles'][i%freq]
  if kind=='recovery':
   log=page.evaluate('JSON.stringify(d.history)')
   dlg.get_by_role('button',name='Passer cette récupération').click()
   page.wait_for_function('n=>d.program.completed===n',arg=i+1)
   assert page.evaluate('JSON.stringify(d.history)')==log and not page.evaluate('!!d.active')
   skipped+=1
   print(json.dumps({'slot':i+1,'kind':kind,'noJournalEntry':True}),flush=True)
   continue
  assert dlg.get_by_role('button',name='Passer cette récupération').count()==0
  desired=page.evaluate('''() => {
   const {program:p}=d,target=strideRouteTarget();
   const advised=strideRouteProgramAt(p,p.completed,target);
   const usual=strideQaOrdinaryChoice(advised,target,p);
   return usual ? strideRouteOrdered(usual,strideRouteProgramKey(p,target),strideRouteFull(usual)):advised;
   }''')
  same_history=page.evaluate("""()=>{
   if(typeof strideLocalCablePush!=='function'||!d.program)return null;
   const old=strideLocalCablePush;
   try {
    strideLocalCablePush=()=>null;
    const at=strideRouteTarget(),p=d.program,raw=strideRouteProgramAt(p,p.completed,at);
    const ordinary=strideQaOrdinaryChoice(raw,at,p);
    const v=ordinary?strideRouteOrdered(ordinary,strideRouteProgramKey(p,at),strideRouteFull(ordinary)):raw;
    return {plan:v.plan,details:v.details,estimate:strideEstimateTarget(v,at)};
   }finally{strideLocalCablePush=old;}
  }""")
  if same_history:
   assert before==page.evaluate('JSON.stringify([d.program,d.history,d.active,gyms])')
  if desired.get('strideShortWeekMessage'):
   assert dlg.locator('[data-stride-short-week-message]').inner_text()==desired['strideShortWeekMessage']
  labels=page.evaluate("keys=>keys.map(k=>strideGuidedTextStep(k)?E[k][0]:strideRouteExerciseName(k))",desired['plan'])
  shown=dlg.locator('.stride-route-preview-row .journey-step b').all_text_contents()
  explained=[x for x in desired.get('warnings',[]) if x.startswith('La presse reste ton repère')]
  cable_note=[w for w in desired.get('warnings',[]) if w.startswith('Tu as déjà pratiqué la poussée double poulie')]
  knee_note=[w for w in desired.get('warnings',[]) if w.startswith('Presse à cuisses présumée dans ce lieu :')]
  if knee_note:assert knee_note[0] in dlg.locator('[data-stride-week-complement]').all_text_contents()
  if cable_note:assert dlg.locator('[data-stride-week-complement]').all_text_contents()==cable_note
  if explained:
   assert dlg.locator('[data-stride-week-complement]').all_text_contents()==explained
   assert len(explained)==1 and i%freq==3
   assert any(k in desired['plan'] for k in ('hack','belt'))
  if not variant.startswith('home-'):assert desired['kind']==kind,(i,desired['kind'],kind)
  assert labels==shown,(i+1,labels,shown)

  print(json.dumps({'equipment':dlg.locator('[data-stride-equipment-note]').all_text_contents(),'targetNotice':dlg.locator('[data-stride-material-chest-coverage]').evaluate_all('(es)=>es.map(e=>[e.dataset.strideMaterialChestCoverage,e.textContent])'),'visibleDose':dlg.locator('.stride-route-preview-row .journey-step').all_text_contents(),'rows':dlg.locator('[data-stride-venue-equipment]').evaluate_all('(es)=>es.map(e=>[e.dataset.strideVenueEquipment,e.dataset.equipmentKey,e.textContent])'),'slot':i+1,'venue':page.evaluate('d.gym')},ensure_ascii=False),flush=True)
  current_read=recovery_context(dlg)
  dlg.evaluate('(x)=>x.close()')
  if combined and i in (freq,freq+2):
   page.locator(f'button[onclick="strideUpcomingSession({i+1})"]').click()
   fdlg=page.locator('#strideUpcomingSession[open]');fdlg.wait_for()
   future_read=recovery_context(fdlg)
   print(json.dumps({'JOINT_PREVIEW':i+1,'now':current_read,'future':future_read,'futureTitles':fdlg.locator('.stride-route-preview-row .journey-step b').all_text_contents()},ensure_ascii=False),flush=True)
   if combined=='candidate':
    assert any('activité extérieure exigeante a été enregistrée' in t for t in current_read['rec'])
    assert any('ne prédisent pas' in t for t in future_read['rec'])
    assert not future_read['externalRegion']
    assert not any('activité extérieure exigeante a été enregistrée' in t for t in future_read['rec'])
   else:assert not current_read['rec'] and not future_read['rec']
   assert current_read['materials'] and current_read['materials'][0][0]==('covered' if i==freq else 'not-covered'),current_read
   assert not future_read['materials']
   fdlg.get_by_role('button',name='Fermer',exact=True).click()
   assert before==page.evaluate('JSON.stringify([d.program,d.history,d.active,gyms])')

  page.evaluate("show('home')")
  target=lt
  menu=page.locator('#duration')
  menu.select_option(str(target))
  expected=page.evaluate("""target=>{
    const p=d.program, advised=strideRouteProgramAt(p,p.completed,target);
    const usual=strideQaOrdinaryChoice(advised,target,p);
    return usual?strideRouteOrdered(usual,strideRouteProgramKey(p,target),strideRouteFull(usual)):advised;
  }""",target)
  estimate=page.evaluate('([s,t])=>strideEstimateTarget(s,t)',[expected,target])
  surface=page.locator('#strideDurationPreview').inner_text()
  page.get_by_role('button',name='C’est parti',exact=False).first.click()
  had_advice=page.locator('#launchadvice[open]').count()>0
  if not expected['valid']:
   assert not page.evaluate('!!d.active')
   print(json.dumps({'level':level,'variant':variant,'slot':i+1,'noLaunch':True,'surface':surface,'dialogs':dialogs,'estimate':estimate},ensure_ascii=False))
   break
  if page.locator('[data-stride-ordinary-launch]').count():page.locator('[data-stride-ordinary-launch]').click()
  else:
   explicit=page.locator('#launchadvice[open] button').filter(has_text=re.compile(r'Maintenir|séance prévue'))
   if explicit.count(): explicit.first.click()
  if combined and i in (freq,freq+2):
   print(json.dumps({'JOINT_MAINTAIN':i+1,'rendered':had_advice}),flush=True)
   assert had_advice
  page.wait_for_function('!!d.active')
  seen=page.evaluate("()=>({plan:d.active.plan,details:d.active.prescription})")
  assert expected['plan']==seen['plan'] and expected['details']==seen['details'],(i+1,desired['plan'],seen['plan'])
  if resumed==0:
   started=page.evaluate('JSON.stringify([d.program,d.history,d.active])')
   page.reload(wait_until='domcontentloaded');page.wait_for_function('!!d.active')
   assert started==page.evaluate('JSON.stringify([d.program,d.history,d.active])')
   page.get_by_role('button',name='Reprendre →',exact=True).click()
   resumed+=1
  coverage=page.evaluate('()=>Object.fromEntries(d.active.plan.map(k=>[k,muscleFor(k)]))')
  assert page.evaluate('()=>d.active.plan.every(safeAvailable)')
  complete()
  closed+=1
  assert page.evaluate("d.history.at(-1).closureKind==='finished'") and page.evaluate('d.history.length')==closed+seed_count
  assert page.evaluate("d.program.id")==d_id and page.evaluate("d.program.completed")==i+1
  if i==0:
   held=page.evaluate("JSON.stringify([d.program,d.history,d.active])")
   page.evaluate("goalEditor(false)")
   page.locator('#focus').select_option('strength')
   page.get_by_role('button',name='Annuler',exact=True).click()
   assert held==page.evaluate("JSON.stringify([d.program,d.history,d.active])")
   print(json.dumps({'draftCancelled':True,'programJournalExact':True}),flush=True)
  print(json.dumps({'slot':i+1,'kind':kind,'venue':page.evaluate('d.gym'),'plan':seen['plan'],'coverage':coverage,'sameHistory':same_history,'dose':seen['details'],'warnings':desired.get('warnings',[]),'notice':desired.get('strideShortWeekMessage',''),'minuteBudget':target,'previewPlan':desired['plan'],'previewBudget':preview_budget,'estimate':estimate,'surface':surface},ensure_ascii=False),flush=True)
 assert resumed<=1 and closed+skipped<=freq*waves
 print(json.dumps({'level':level,'variant':variant,'naturalClosures':closed,'optionalSkipped':skipped,'reloadedActive':resumed,'wholeCycle':freq*waves==total,'programWeeks':total//freq,'sha':hashlib.sha256((root/'index.html').read_bytes()).hexdigest()}),flush=True)

 b.close()
srv.shutdown()


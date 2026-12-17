from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from datetime import datetime,timezone,timedelta
import threading,sys,json,hashlib,os
root=Path(sys.argv[1]).resolve()
variant=sys.argv[2]
waves=int(sys.argv[3])
keys={
 'gap-known2':('regular','glutes',[],2,[1,4],70,''),
 'gap-known3':('regular','legs',[],3,[1,3,5],60,''),
 'gap-known4':('advanced','glutes',['upper'],4,[1,2,4,6],65,''),
 'gap-restore':('regular','legs',[],3,[1,3,5],60,''),
 'gap-presumed':('regular','legs',[],3,[1,3,5],60,''),
 'gap-absent-kb':('regular','legs',[],3,[1,3,5],60,''),
 'gap-restricted':('regular','legs',[],3,[1,3,5],60,''),
 'gap-unproved':('regular','legs',[],3,[1,3,5],60,''),
 'lower-standing-only':('regular','legs',[],3,[1,3,5],60,''),
 'lower-standing-new':('regular','legs',[],3,[1,3,5],60,''),
 'lower-standing-owner':('regular','legs',[],3,[1,3,5],60,''),
 'lower-legpress-lost':('regular','legs',[],3,[1,3,5],60,''),
 'lower-glute2':('regular','glutes',[],2,[1,4],55,''),
 'lower-legs3':('regular','legs',[],3,[1,3,5],60,''),
 'lower-glute4':('advanced','glutes',['upper'],4,[1,2,4,6],60,''),
 'lower-legs4-free':('advanced','legs',['upper'],4,[1,2,4,6],60,''),
 'back3-restricted':('regular','back',['legs'],3,[1,3,5],60,''),
 'back3-unavailable':('regular','back',['legs'],3,[1,3,5],60,''),
 'dos-none':('regular','back',['legs'],3,[1,3,5],60,''),
 'dos-restored':('regular','back',['legs'],3,[1,3,5],60,''),
 'dos-unknown':('regular','back',['legs'],3,[1,3,5],60,''),
 'dos-restricted':('regular','back',['legs'],3,[1,3,5],60,''),
 'dual-none':('regular','back',['chest','legs'],3,[1,3,5],60,''),
 'chest-none':('regular','chest',['legs'],3,[1,3,5],60,''),
 'home-none':('regular','back',['legs'],3,[1,3,5],35,''),
 'home-restored':('regular','back',['legs'],3,[1,3,5],35,''),
 'home-unset':('regular','back',['legs'],3,[1,3,5],35,''),
 'pull-highrow':('regular','back',['legs'],3,[1,3,5],60,''),
 'pull-presumed':('regular','back',['legs'],3,[1,3,5],60,''),
 'pull-vertical-cable':('regular','back',['legs'],3,[1,3,5],60,''),
 'pull-both-confirmed':('regular','back',['legs'],3,[1,3,5],60,''),
 'pull-restricted':('regular','back',['legs'],3,[1,3,5],60,''),
 'pull-old':('regular','back',['legs'],3,[1,3,5],60,''),
 'back3':('regular','back',['legs'],3,[1,3,5],60,''),
 'shoulder3':('regular','shoulders',['legs'],3,[1,3,5],60,''),
 'upper4':('regular','upper',[],4,[1,2,4,6],60,''),
 'run2':('regular','sport',['strength','legs'],2,[1,4],45,''),
 'run3':('regular','sport',['strength','legs'],3,[1,3,5],45,''),
 'run5':('regular','sport',['strength','legs'],5,[1,2,3,5,6],45,''),
 'run5-zero':('regular','sport',['strength','legs'],5,[1,2,3,5,6],45,''),
 'team3':('regular','strength',['sport','legs'],3,[1,3,5],45,''),
 'team5':('regular','strength',['sport','legs'],5,[1,2,3,5,6],45,''),
 'dual2-balanced':('regular','balanced',['chest','legs'],2,[1,4],25,''),
 'dual3-no-leg':('regular','balanced',['chest','legs'],3,[1,3,5],25,''),
 'dual3-short':('regular','balanced',['chest','legs'],3,[1,3,5],20,''),
 'dual3-same':('regular','balanced',['chest','back'],3,[1,3,5],25,''),
 'dual4':('regular','balanced',['chest','legs'],4,[1,2,4,6],25,''),
 'dual5':('regular','balanced',['chest','legs'],5,[1,2,3,5,6],25,''),
 'dual5-long':('regular','balanced',['chest','legs'],5,[1,2,3,5,6],45,''),
 'dual3':('regular','balanced',['chest','legs'],3,[1,3,5],25,''),
 'dual2':('beginner','chest',['legs'],2,[1,4],30,''),
 'dual2-anchors':('beginner','chest',['legs'],2,[1,4],30,'anchors'),
 'glute3':('regular','glutes',['upper'],3,[1,3,5],30,''),
 'glute3-anchors':('regular','glutes',['upper'],3,[1,3,5],30,'anchors'),
 'glute3-lowerfocus':('regular','glutes',['upper'],3,[1,3,5],30,'lowerfocus'),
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

 if(variant.startsWith('gap-')){
   const inv=gyms[gym];inv.present=inv.present.filter(k=>k!=='ham');
   if(variant!=='gap-presumed')inv.absent.push('ham','lyingham','standingham');
   if(variant==='gap-absent-kb'){inv.absent.push('kbdead','eq_kettlebell');inv.present=inv.present.filter(k=>!inv.absent.includes(k));}
 }
 if(variant.startsWith('lower-')){
   const inv=gyms[gym];
   inv.present.push('hack','belt','lyingham','standingham','seatedcalf','backext','stepup','kbgoblet','cablekick','eq_lowpulley','eq_anklestrap');
   if(variant==='lower-standing-only'||variant==='lower-standing-new'||variant==='lower-standing-owner'){
    inv.absent.push('lyingham');
    if(variant==='lower-standing-only')inv.absent.push('ham');
    inv.present=inv.present.filter(k=>!inv.absent.includes(k)&&(variant!=='lower-standing-new'||k!=='ham'));
   }
   if(variant==='lower-legs4-free'){
    inv.absent.push('hack','belt','lyingham','standingham','seatedcalf');inv.present=inv.present.filter(k=>!inv.absent.includes(k));
   }
 }
 if(variant.startsWith('home-')){
   d.homeMode='classic';
   if(variant!=='home-unset')d.strideHomeGear={items:['mat'],custom:[]};
 }
 if(variant.startsWith('dos-')||['dual-none','chest-none'].includes(variant)){
   const targets=variant==='dual-none'?['back','chest']:variant==='chest-none'?['chest']:['back'];
   const inv=gyms[gym],all=Object.keys(E).filter(k=>!isTimed(k)&&targets.includes(muscleFor(k))&&!k.startsWith('stride'));
   if(!all.includes(variant==='chest-none'?'press':'cableone'))throw Error('catalogue témoin incomplet');
   if(variant!=='dos-restricted')inv.present=inv.present.filter(k=>!all.includes(k)&&!['eq_dumbbells','eq_bench','eq_trx','eq_handle','eq_singlepulley','eq_highpulley','eq_latbar'].includes(k));
   if(['dos-none','dos-restored','dual-none','chest-none'].includes(variant))inv.absent.push(...all);
 }
 if(variant.startsWith('pull-')){
   const inv=gyms[gym];
   inv.present=inv.present.filter(k=>!['lowrow','dbrow','row','highrow'].includes(k));
   if(variant!=='pull-presumed')inv.present.push('highrow');
   if(variant==='pull-both-confirmed'||variant==='pull-old')inv.present.push('row');
   if(variant==='pull-vertical-cable'){
    inv.present=inv.present.filter(k=>k!=='lat');
    inv.present.push('cablelatbar','eq_highpulley','eq_latbar');
   }
 }
 if(variant==='back3-unavailable'){
   const missing=['pullover','straightpull'];
   gyms[gym].absent=missing;gyms[gym].present=gyms[gym].present.filter(k=>!missing.includes(k));
 }
 if(variant==='dual3-no-leg'){
   const missing=['leg','ham','hip','abduct','kick','kbdead','stepup','legext','hack','belt','kbgoblet','lyingham','standingham','glutebridge','calf','seatedcalf','dbsquat'];
   gyms[gym].absent=missing;gyms[gym].present=gyms[gym].present.filter(k=>!missing.includes(k));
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
 if variant=='gap-restricted':
  ctl=page.locator('#movement_hinge')
  ctl.evaluate("""e=>{for(let x=e.parentElement;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;}""")
  ctl.check()
 if variant in ('back3-restricted','pull-restricted','dos-restricted'):
  restriction=page.locator('#movement_pull' if variant=='dos-restricted' else '#movement_overhead')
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
 page.get_by_role('button',name='Créer mon programme personnalisé').click()
 page.wait_for_function('!!d.program')
 assert page.evaluate("d.program.frequency")==freq and page.evaluate("d.program.completed===0 && !d.history.length")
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
   if st['k'] in ('pullover','straightpull') and page.evaluate('d.active.s===0') and not page.evaluate("k=>d.history.some(h=>h.logs?.some(z=>z.k===k))",st['k']):
    assert kg.input_value() not in ('20','20.0'),(st,kg.input_value())
   if st['k']=='highrow' and page.evaluate("d.active.s===0&&!d.history.some(h=>h.logs?.some(z=>z.k==='highrow'))"):
    assert kg.input_value() not in ('20','20.0'),(st,kg.input_value())
   if st['k']=='kbdead' and page.evaluate('d.active.s===0'):
    assert kg.input_value() not in ('20','20.0'),kg.input_value()
   kg.fill('8' if st['k'] in ('pullover','straightpull','highrow','kbdead') else '20')
   page.locator('#reps').fill('10')
   page.locator('#strideWorkSetAction').click()
  assert page.evaluate('d.active.i>=d.active.plan.length')
  page.locator('button[onclick="finish()"]').click()
  page.get_by_role('button',name='Enregistrer mon bilan').click()
  page.wait_for_function('!d.active')
  return empty_value
 # Explicit PPL was selected and committed through Objectifs, not by an internal write.
 coverageMatrix=page.evaluate("""()=>Object.fromEntries(['leg','hack','belt','stepup','kbgoblet','kbdead','backext','hip','glutebridge','ham','lyingham','standingham','abduct','kick','cablekick','legext','calf','seatedcalf'].map(k=>[k,{active:!!E[k],eligible:safeAvailable(k),confirmed:exercisePresent(k),media:strideMannequinEntry(k)?.images?.length||0,pattern:movementPatterns[k],muscle:muscleFor(k)}]))""")
 print(json.dumps({'trueCatalogueMatrix':coverageMatrix},ensure_ascii=False),flush=True)
 mark=page.evaluate("""()=>({roles:weekKinds(d.program),snapshot:d.program.stridePriorityCalendarV1||null,
   method:methodFor(d.program),days:d.program.strideWeekdays})""")
 if variant.startswith('gap-') and variant!='gap-unproved':
  page.evaluate("""()=>{for(const days of [16,12]){const end=Date.now()-days*86400000;
   const k='kbdead',gym=d.gym;d.history.push({programId:'old-fictitious',sessionNumber:days,sessionKind:'lowerB',
   start:end-1800000,end,gym,originalGym:gym,closureKind:'finished',originalPlan:[k],originalPrescription:{[k]:{sets:2,reps:'10–12',rest:90}},
   logs:[1,2].map(setNumber=>({k,gym,kg:8,reps:10,feel:'normal',setNumber,status:'complete',date:end-60000*setNumber})),
   feedback:{difficulty:'normal',fatigue:'normal'}});
   }d.history.sort((a,b)=>a.end-b.end);save()}""")
 seed=page.evaluate('d.history.length')
 station=page.evaluate("""()=>Object.fromEntries(['row','lowrow','highrow','lat','cablelatbar','cablelat','assistpull','trxrow','dbrow','pullover'].map(k=>[k,{exists:!!E[k],confirmed:exercisePresent(k),allowed:safeAvailable(k),pattern:movementPatterns[k],credits:muscleCredits(k),frames:strideMannequinEntry(k)?.images?.length||0,approved:[window.STRIDE_DEMO_APPROVED_CHARACTER_ART,window.STRIDE_DEMO_APPROVED_CHARACTER_ART_LAB290,window.STRIDE_DEMO_APPROVED_CHARACTER_ART_AZURA].flatMap(a=>Object.keys(a||{}).filter(n=>a[n]?.entries?.[k]?.length))}]))""")
 print(json.dumps({'station':station,'variant':variant}),flush=True)
 print(json.dumps({'draft':mark,'level':level,'variant':variant},ensure_ascii=False),flush=True)
 inv=page.evaluate("""()=>Object.fromEntries(['row','lat','facepull','rear','lowrow','highrow','dbrow','pullover','straightpull','dblateral','cablecurl','hammercurl','neutralpulldown'].map(k=>[k,[!!E[k],exercisePresent(k),safeAvailable(k),movementPatterns[k],strideMannequinEntry(k)?.images?.length||0]]))""")
 print(json.dumps({'inventory':inv}),flush=True)
 d_id=page.evaluate('d.program.id')
 if waves==0:waves=page.evaluate('d.program.weeks')
 total=page.evaluate('d.program.total')
 skipped=0;closed=0;resumed=0
 for i in range(freq*waves):
  if i==freq and variant=='gap-restore':
   preserved=page.evaluate("JSON.stringify([d.program,d.history,d.active])")
   page.evaluate("""()=>{let inv=gyms[d.gym];inv.absent=inv.absent.filter(x=>x!=='ham');inv.present.push('ham');save()}""")
   assert preserved==page.evaluate("JSON.stringify([d.program,d.history,d.active])")
  if i==freq and variant=='lower-standing-owner':
   preserved=page.evaluate("JSON.stringify([d.program,d.history,d.active])")
   page.evaluate("gyms[d.gym].present=gyms[d.gym].present.filter(k=>k!=='ham');save()")
   assert preserved==page.evaluate("JSON.stringify([d.program,d.history,d.active])")
  if i==freq and variant=='lower-legpress-lost':
   protected=page.evaluate("JSON.stringify([d.program,d.history,d.active])")
   page.evaluate("""()=>{let inv=gyms[d.gym];let gone=['leg','hack','belt','ham','lyingham','standingham'];inv.absent=[...new Set([...inv.absent,...gone])];inv.present=inv.present.filter(k=>!gone.includes(k));save()}""")
   assert protected==page.evaluate("JSON.stringify([d.program,d.history,d.active])")
  if variant in ('dos-restored','home-restored') and i==freq:
   preserved=page.evaluate("JSON.stringify([d.program,d.history,d.active])")
   page.evaluate("""variant=>{
    if(variant==='home-restored')d.strideHomeGear.items.push('trx');
    else{const inv=gyms[d.gym];inv.absent=inv.absent.filter(k=>k!=='row');inv.present.push('row');}
    save();
   }""",variant)
   assert preserved==page.evaluate("JSON.stringify([d.program,d.history,d.active])")
  if variant=='pull-old' and i==freq:
   held=page.evaluate("JSON.stringify([d.program,d.history,d.active])")
   page.evaluate("gyms[d.gym].present=gyms[d.gym].present.filter(k=>k!=='row');save()")
   page.reload(wait_until='domcontentloaded');page.wait_for_function('!!d.program')
   assert held==page.evaluate("JSON.stringify([d.program,d.history,d.active])")
  next_path=os.environ.get('STRIDE_CH15_NEXT_ROOT')
  if next_path and i==freq:
   before_version=page.evaluate('JSON.stringify([d.program,d.history,d.active])')
   root=Path(next_path).resolve()
   page.reload(wait_until='domcontentloaded')
   page.wait_for_function('!!d.program')
   assert page.evaluate("typeof strideBackShoulderExtension==='function'")
   assert before_version==page.evaluate('JSON.stringify([d.program,d.history,d.active])')
   print(json.dumps({'previousVersionKept':True}),flush=True)
  day=i//freq*7+offsets[i%freq]
  page.clock.set_fixed_time(t0+timedelta(days=day))
  before=page.evaluate('JSON.stringify([d.program,d.history,d.active])')
  page.evaluate("show('journey')")
  preview_budget=page.evaluate('strideRouteTarget()')
  page.locator('button[onclick="strideUpcomingSession()"]').click()
  dlg=page.locator('#strideUpcomingSession[open]');dlg.wait_for()
  assert before==page.evaluate('JSON.stringify([d.program,d.history,d.active])')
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
  if desired.get('strideShortWeekMessage'):
   assert dlg.locator('[data-stride-short-week-message]').inner_text()==desired['strideShortWeekMessage']
  labels=page.evaluate("keys=>keys.map(k=>strideGuidedTextStep(k)?E[k][0]:strideRouteExerciseName(k))",desired['plan'])
  shown=dlg.locator('.stride-route-preview-row .journey-step b').all_text_contents()
  if not variant.startswith('home-'):assert desired['kind']==kind,(i,desired['kind'],kind)
  assert labels==shown,(i+1,labels,shown)

  material=dlg.locator('[data-stride-material-priority-gap]').all_text_contents()
  if variant=='lower-legpress-lost' and i==freq:
   print(json.dumps({'postLossMatrix':page.evaluate("()=>['stepup','kbgoblet','kbdead','backext','legext'].map(k=>[k,safeAvailable(k),exercisePresent(k),strideMannequinEntry(k)?.images?.length||0])")}),flush=True)
  hingeProbe=page.evaluate("""spec=>{
   const p=d.program,now=Date.now(),credits=Object.entries(muscleCredits('kbdead')),counts=strideGymTargetWeeklyCounts(p,now);
   return {remaining:spec.remaining,roles:spec.plan.filter(k=>!isTimed(k)).map(k=>movementPatterns[k]),ready:readinessState(now).factor,tired:hardFatigue(now),budget:credits.map(([m,c])=>[m,counts[m]||0,spec.plan.reduce((n,k)=>n+(muscleCredits(k)[m]||0)*(spec.details[k]?.sets||0),0),2*c,goalCap(p,m)])};
  }""",desired) if kind in ('lowerB','fullB') else {}
  hamNote=dlg.locator('[data-stride-ham-role-gap]').all_text_contents()
  guideTitle=None
  if i==0 or 'kbdead' in desired['plan']:
   row=dlg.locator('.stride-route-preview-row .journey-step').first
   if row.evaluate("e=>e.tagName==='BUTTON'"):
    expectedGuide=row.locator('b').inner_text()
    row.click()
    guide=page.locator('#strideExerciseInfo[open]');guide.wait_for()
    guideTitle=guide.locator('h2').inner_text()
    assert expectedGuide==guideTitle,(expectedGuide,guideTitle)
    guide.get_by_role('button',name='Retour à la liste').click()
    assert before==page.evaluate('JSON.stringify([d.program,d.history,d.active])')
  dlg.evaluate('(x)=>x.close()')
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
  if not expected['valid']:
   assert not page.evaluate('!!d.active')
   print(json.dumps({'level':level,'variant':variant,'slot':i+1,'noLaunch':True,'surface':surface,'dialogs':dialogs,'estimate':estimate},ensure_ascii=False))
   break
  if page.locator('[data-stride-ordinary-launch]').count():page.locator('[data-stride-ordinary-launch]').click()
  page.wait_for_function('!!d.active')
  seen=page.evaluate("()=>({plan:d.active.plan,details:d.active.prescription})")
  assert expected['plan']==seen['plan'] and expected['details']==seen['details'],(i+1,desired['plan'],seen['plan'])
  if resumed==0 or 'kbdead' in seen['plan'] and resumed==1:
   started=page.evaluate('JSON.stringify([d.program,d.history,d.active])')
   page.reload(wait_until='domcontentloaded');page.wait_for_function('!!d.active')
   assert started==page.evaluate('JSON.stringify([d.program,d.history,d.active])')
   page.get_by_role('button',name='Reprendre →',exact=True).click()
   resumed+=1
  if hamNote:
   assert hamNote[0] in surface,(i+1,hamNote,surface)
   assert page.evaluate("d.active.coachNotes.some(w=>w.startsWith('Arrière des cuisses : '))"),hamNote
  activeMaterial=page.evaluate("""d.active.coachNotes.filter(x=>x.startsWith('Matériel déclaré : '))""")
  inline=page.locator('.coach-inline-note').all_text_contents()
  assert activeMaterial==material,(variant,i+1,material,activeMaterial)
  if activeMaterial:
   assert any(all(y in x for y in activeMaterial) for x in inline) or page.evaluate("strideActiveProgrammeNote(d.active)").startswith('Conseil récupération :'),(variant,i+1,inline,activeMaterial)
   assert all(x in surface for x in activeMaterial),(variant,i+1,surface,activeMaterial)
  coverage=page.evaluate('()=>Object.fromEntries(d.active.plan.map(k=>[k,muscleFor(k)]))')
  oldJournal=page.evaluate('JSON.stringify(d.history)')
  complete()
  assert oldJournal==page.evaluate('JSON.stringify(d.history.slice(0,-1))')
  closed+=1
  assert page.evaluate("d.history.at(-1).closureKind==='finished'") and page.evaluate('d.history.length')==closed+seed
  assert page.evaluate("d.program.id")==d_id and page.evaluate("d.program.completed")==i+1
  if i==0:
   held=page.evaluate("JSON.stringify([d.program,d.history,d.active])")
   page.evaluate("goalEditor(false)")
   page.locator('#focus').select_option('strength')
   page.get_by_role('button',name='Annuler',exact=True).click()
   assert held==page.evaluate("JSON.stringify([d.program,d.history,d.active])")
   print(json.dumps({'draftCancelled':True,'programJournalExact':True}),flush=True)
  print(json.dumps({'slot':i+1,'kind':kind,'plan':seen['plan'],'coverage':coverage,'material':material,'activeMaterial':activeMaterial,'guideTitle':guideTitle,'dose':seen['details'],'warnings':desired.get('warnings',[]),'notice':desired.get('strideShortWeekMessage',''),'minuteBudget':target,'previewPlan':desired['plan'],'previewBudget':preview_budget,'estimate':estimate,'surface':surface,'hamNote':hamNote,'hingeProbe':hingeProbe},ensure_ascii=False),flush=True)
 assert resumed<=2 and closed+skipped==freq*waves
 print(json.dumps({'level':level,'variant':variant,'naturalClosures':closed,'optionalSkipped':skipped,'reloadedActive':resumed,'wholeCycle':freq*waves==total,'programWeeks':total//freq,'sha':hashlib.sha256((root/'index.html').read_bytes()).hexdigest()}),flush=True)

 b.close()
srv.shutdown()


from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from datetime import datetime,timezone,timedelta
import threading,sys,json,os
root=Path(sys.argv[1]).resolve()
focus=sys.argv[2]
candidate=sys.argv[3]=='1'
material=sys.argv[5]
minutes=int(sys.argv[6])
frequency=int(sys.argv[7])
layout=sys.argv[8] if len(sys.argv)>8 else ''
weeks=int(sys.argv[4])
follow_targets=False
level=sys.argv[9] if len(sys.argv)>9 else 'advanced'
dialogs=[]
experience=sys.argv[10]
venue=sys.argv[11]
assert venue in ('gym','home')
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
 page.evaluate("""([focus,material,minutes,level,experience,venue])=>{
 const gym=venue==='home'?strideHome:'Salle fictive';d={gym,birthDate:'1984-07-01',strideGymConfirmed:true,strideGoalsConfirmed:true,focus,secondary:[],preferredFrequency:3,lastDuration:minutes,level,strideResistanceExperience:experience,coachScreen:'none',history:[],health:[],photos:[],readiness:[],settings:{}};
 profiles={current:'synthetic',items:{synthetic:{name:'Témoin fictif',data:d}}};
 gyms={[gym]:{present:['bike','press','incline','pec','row','lat','leg','ham','hip','shoulder','tri','curl','pal','dead','calf','cablefly','dbpress','seatedcalf','overheadtri','abduct','kick','dbrow','hammercurl','dblateral','cableflylow','cablebartri','facepull','hack','lyingham','legext','stepup','adduct','backext','pullover','straightpull','kbdead','strideHinge','eq_kettlebell','eq_dumbbells','eq_bench','eq_trx','trxpress','barbench','dbpress'],absent:material==='unavailable'?['hammercurl','dblateral','cableflylow','cablefly','cablebartri','facepull','cablecurl']:[]}};
 if(venue==='home'){
   d.homeMode='classic';d.strideHomeGear={items:material==='confirmed'?['mat','bench','dumbbells','kettlebell','trx','box']:['mat'],details:{dumbbells:{weights:[5,10]},kettlebell:{weights:[8,12]}}};
 }else if(material!=='confirmed'){
   const ids=['trxrow','trxpress','stepup','kbdead','kbgoblet','kick','hack','eq_trx','eq_box','eq_kettlebell'];
   gyms[gym].present=gyms[gym].present.filter(k=>!ids.includes(k));
   if(material==='absent') gyms[gym].absent.push(...ids);
 }
 if(material==='db-presumed') gyms[gym].present=gyms[gym].present.filter(k=>!['dbpress','eq_dumbbells','eq_bench'].includes(k));
 if(material==='restricted') d.movementRestrictions=['hinge'];
 if(material==='hinge-absent'){gyms[gym].absent.push('kbdead','backext','strideHinge');gyms[gym].present=gyms[gym].present.filter(k=>!['kbdead','eq_kettlebell','backext','strideHinge'].includes(k));}
 if(material==='hinge-presumed') gyms[gym].present=gyms[gym].present.filter(k=>!['kbdead','eq_kettlebell','backext'].includes(k));
 if(focus==='chest') gyms[gym].absent.push('cableflylow','cablefly','cablebartri','overheadtri','hammercurl','cablecurl','facepull','dblateral');
 if(material==='calf-absent') gyms[gym].absent.push('seatedcalf');
 if(material==='calf-presumed') gyms[gym].present=gyms[gym].present.filter(k=>k!=='seatedcalf');
 if(material==='cable-only') gyms[gym].absent.push('hammercurl','dblateral','cablebartri','facepull','cablecurl');
 if(material==='free-only') gyms[gym].absent.push('cableflylow','cablefly','cablebartri','facepull','cablecurl');
 if(material==='presumed') gyms[gym].present=gyms[gym].present.filter(k=>!['hammercurl','dblateral','cableflylow','cablefly','cablebartri','facepull','cablecurl'].includes(k));
 show('home');save();programDialog();programSetup();
 }""",[focus,material,minutes,level,experience,venue])
 page.evaluate('manualProgram()')
 page.locator('#pweeks').select_option('4')
 page.locator('#pfreq').select_option(str(frequency))
 page.get_by_role('button',name='Valider',exact=True).click()
 assert page.evaluate("f=>d.program.frequency===f && d.program.completed===0 && !d.history.length",frequency)
 matrix=page.evaluate("""()=> {
   const keys=['press','dbpress','cablepress','strideWallPush','trxpress','pushup','pushupknee','pushupincline','rdl','kbdead','backext','strideHinge','ham','lyingham','row','trxrow','lat','leg','hack','belt','strideSquat','kbgoblet','stepup','hip','kick','lunge','reverselunge','bulgariansquat','donkeykick','calf','seatedcalf','pal','plank'];
   const potential=Object.entries(E).filter(([k,row])=>/pompe|push-up|fente|lunge|bulgar|roumain|romanian|donkey|kickback|squat|soulevé de terre/i.test(row[0]||'')).map(([k,row])=>[k,row[0]]);
   return {potential,ids:Object.fromEntries(keys.map(k=>[k,{title:E[k]?.[0]||null,active:!!E[k],eligible:safeAvailable(k),confirmed:!!E[k]&&(strideAtHome()?!!strideHomeDeps[k]?.length&&strideHomeDeps[k].every(strideGear):exercisePresent(k)),pattern:movementPatterns[k]||null,media:strideMannequinEntry(k)?.images?.length||0,reference:strideMediaFor(k)?.[0]||null,gear:strideAtHome()?strideHomeDeps[k]||[]:equipmentDeps[k]||[]}]))};
 }""")
 print(json.dumps({'matrix':matrix,'focus':focus,'level':level,'experience':experience,'venue':venue,'material':material,'frequency':frequency},ensure_ascii=False),flush=True)
 if material in ('hinge-known','hinge-absent','hinge-presumed','restricted','hinge-other-gym','hinge-partial'):
  page.evaluate("""material=>{
   const gym=material==='hinge-other-gym'?'Autre salle fictive':d.gym,k='kbdead';
   for(const day of [12,9]){
    const end=Date.now()-day*86400000;
    d.history.push({programId:'previous-fictitious',start:end-1800000,end,gym,originalGym:gym,once:true,partial:material==='hinge-partial',closureKind:'finished',
     originalPlan:[k],originalPrescription:{[k]:{sets:2}},feedback:{difficulty:'normal',fatigue:'normal'},
     logs:[1,2].map(setNumber=>({k,kg:10,reps:10,feel:'normal',setNumber,gym,date:end-setNumber*60000,status:'complete'}))});
   }
   save();
  }""",material)
 seed_count=page.evaluate("d.history.length")
 def now_shift(ms):
  page.clock.set_fixed_time(datetime.fromtimestamp(ms/1000,timezone.utc))
 def complete():
  cue=None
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
   if st['k']=='kbgoblet' and page.evaluate('d.active.s===0'):
    print(json.dumps({'dispatch':page.evaluate("""()=>({cue:typeof strideHomeGobletEntryCue==='function'?strideHomeGobletEntryCue(d.program,'kbgoblet',d.active.prescription.kbgoblet):null,a:{s:d.active.s,programId:d.active.programId,gym:d.active.gym,once:d.active.once,partial:d.active.partial,hidden:strideHistoryHealthSignal(d.active)},p:{id:d.program.id,started:d.program.started},safety:[readinessState(Date.now()).factor,hardFatigue(Date.now()),eventContext(d.program).stage,safeAvailable('kbgoblet'),safeAvailable('strideSquat'),strideGear('kettlebell'),strideMannequinEntry('strideSquat')?.images?.length,strideMannequinEntry('kbgoblet')?.images?.length],pair:strideRecentAttemptDays('strideSquat',Date.now()).map(({h,logs,hard,interrupted})=>({old:h.originalPrescription?.strideSquat,finished:h.closureKind,feedback:h.feedback,hard,interrupted,gym:h.gym,original:h.originalGym,sub:strideTechniqueWasSubstituted(h,'strideSquat'),logs}))})""")},ensure_ascii=False),flush=True)
    page.get_by_role('button',name='Guide',exact=False).first.click()
    cue=page.locator('#techdialog[open] .techcoach p').first.inner_text()
    page.get_by_role('button',name='Retour à la série').click()
    assert int(float(kg.input_value() or 0))==4 if page.evaluate("d.history.some(h=>h.logs.some(z=>z.k==='kbgoblet'))") else int(float(kg.input_value() or 0))==0

   changed={'hammercurl','dblateral','cableflylow','cablebartri','seatedcalf','straightpull'}
   advanced=st['k'] in changed
   if advanced and page.evaluate('d.active.s===0'):
    # Source exercise was trained at 20 kg; do not copy it to a new station.
    assert kg.input_value() not in ('20','20.0'),(st,kg.input_value())
   if st['k']=='dbpress' and page.evaluate('d.active.s===0'): assert kg.input_value() not in ('20','20.0'),(st,kg.input_value())
   if st['k']=='kbdead' and page.evaluate('d.active.s===0'):
    assert kg.input_value() not in ('20','20.0'),kg.input_value()
   kg.fill('0' if st['k']=='strideSquat' else '4') if st['k'] in ('strideSquat','kbgoblet') else kg.fill('10' if st['k']=='kbdead' else ('9' if st['k']=='dbpress' else ('12' if advanced else '20')))
   goal=page.evaluate("()=>{const a=d.active;return a.prescription[a.plan[a.i]].cycleTarget||null}")
   if goal and goal['action']=='reps' and goal['slot']==page.evaluate('d.active.s+1'):
    assert int(page.locator('#reps').input_value())==goal['target'],(goal,st)
   page.locator('#feel').select_option('normal')
   if follow_targets:
    reps=page.locator('#reps')
    reps.fill(str(max(10,int(reps.input_value() or 0))))
   else:
    page.locator('#reps').fill(str(page.evaluate("()=>Math.max(...String(d.active.prescription.strideSquat.reps).match(/\\d+/g).map(Number))"))) if st['k']=='strideSquat' and material!='partial' else page.locator('#reps').fill('7' if st['k']=='strideSquat' else '10')
   page.locator('#strideWorkSetAction').click()
  assert page.evaluate('d.active.i>=d.active.plan.length')
  page.locator('button[onclick="finish()"]').click()
  page.get_by_role('button',name='Enregistrer mon bilan').click()
  page.wait_for_function('!d.active')
  return cue
 transitions=[]
 for i in range(weeks*frequency):
  day=i//frequency*7+([0,2,4] if frequency==3 else [0,1,3,5])[i%frequency]
  page.clock.set_fixed_time(t0+timedelta(days=day))
  if i==4 and material in ('upgrade','partial','restricted'):
   page.evaluate("d.strideHomeGear.custom=[{type:'kettlebell',weights:[4]}];save()")
   if material=="restricted": page.evaluate("d.movementRestrictions=['knee'];save()")
  before=page.evaluate('JSON.stringify([d.program,d.history,d.active])')
  page.evaluate("show('journey')")
  page.locator('button[onclick="strideUpcomingSession()"]').click()
  dlg=page.locator('#strideUpcomingSession[open]');dlg.wait_for()
  assert before==page.evaluate('JSON.stringify([d.program,d.history,d.active])')
  desired=page.evaluate('''() => {
   const p=d.program,target=strideRouteTarget();
   const advised=strideRouteProgramAt(p,p.completed,target);
   const usual=strideQaOrdinaryChoice(advised,target,p);
   return usual ? strideRouteOrdered(usual,strideRouteProgramKey(p,target),strideRouteFull(usual)) : advised;
  }''')
  if desired.get('kind')=='lowerB':
   gate=page.evaluate("""()=>({completed:d.program.completed,gym:gymName(),remainingDays:d.program.strideWeekdays,events:(d.history||[]).map(x=>({kind:x.sessionKind,n:x.sessionNumber,c:x.closureKind,end:x.end,once:x.once,gym:x.gym,health:strideHistoryHealthSignal(x),detail:x.logs?.slice(0,2)})),
    counts:strideGymTargetWeeklyCounts(d.program,Date.now()),caps:['hamstrings','glutes'].map(m=>goalCap(d.program,m)),intro:d.program.strideWeekStrategy,fatigue:hardFatigue(Date.now()),health:strideRecentHealthSignal(Date.now()),ready:readinessState(Date.now()).factor})""")
   print(json.dumps({'probe':gate,'case':material,'variant':candidate},ensure_ascii=False),flush=True)
  print(json.dumps({'peek':i+1,'plan':desired['plan'],'squat':desired['details'].get('strideSquat'),'goblet':desired['details'].get('kbgoblet'),'gear':page.evaluate("strideHomeLoadOptions('kbgoblet')")},ensure_ascii=False),flush=True)
  estimate=page.evaluate("([s,t])=>strideEstimateTarget(s,t)",[desired,minutes])
  if 'kbdead' in desired['plan'] and estimate['short']<8:
   assert not any(w.startswith('La séance prévue est plus courte que le temps choisi.') for w in desired.get('warnings',[])),desired
  labels=page.evaluate("keys=>keys.map(k=>strideGuidedTextStep(k)?E[k][0]:strideRouteExerciseName(k))",desired['plan'])
  shown=dlg.locator('.stride-route-preview-row .journey-step b').all_text_contents()
  assert labels==shown,(i+1,labels,shown)
  intents={v['cycleIntent'] for v in desired['details'].values() if v.get('cycleIntent')}
  if intents:
   assert len(intents)==1 and next(iter(intents)) in dlg.inner_text(),(i+1,intents,dlg.inner_text())
  card=dlg.locator('[data-stride-progression]')
  cardtxt=card.first.inner_text() if card.count() else None
  dlg.evaluate('(x)=>x.close()')
  if material=='restricted' and i>=4:
   assert 'kbgoblet' not in desired['plan']
   print(json.dumps({'cue':cardtxt,'slot':i+1,'plan':desired['plan'],'details':desired['details']},ensure_ascii=False),flush=True)
   break
  page.evaluate("show('home')")
  page.get_by_role('button',name='C’est parti',exact=False).first.click()
  if page.locator('[data-stride-ordinary-launch]').count():page.locator('[data-stride-ordinary-launch]').click()
  page.wait_for_function('!!d.active')
  seen=page.evaluate("()=>({plan:d.active.plan,details:d.active.prescription})")
  assert desired['plan']==seen['plan'] and desired['details']==seen['details'],(i+1,desired['plan'],seen['plan'])
  if i%frequency==frequency-1 or 'dbpress' in seen['plan']:
   held=page.evaluate('JSON.stringify([d.program,d.history,d.active])')
   page.reload(wait_until='domcontentloaded')
   page.wait_for_function('typeof d!=="undefined"&&!!d.active')
   assert held==page.evaluate('JSON.stringify([d.program,d.history,d.active])')
   page.get_by_role('button',name='Reprendre →',exact=True).click()
   assert held==page.evaluate('JSON.stringify([d.program,d.history,d.active])')
  archived=page.evaluate('JSON.stringify(d.history)')
  cue=complete()
  print(json.dumps({'cue':cardtxt,'guide':cue,'slot':i+1,'plan':seen['plan'],'details':seen['details']},ensure_ascii=False),flush=True)
  assert archived==page.evaluate('JSON.stringify(d.history.slice(0,-1))')
  assert page.evaluate("seed=>d.program.completed===d.history.length-seed && d.history.at(-1).closureKind==='finished'",seed_count)
  prior=page.evaluate("d.history.at(-1)")
  original={k:prior['originalPrescription'][k] for k in seen['plan']}
  assert original==seen['details']
  print(json.dumps({'session':i+1,'kind':desired['kind'],'plan':seen['plan'],'dose':seen['details'],
     'work':{k:len([z for z in prior['logs'] if z['k']==k and z.get('reps',0)>0]) for k in seen['plan']},
     'estimate':estimate,'locallyAvailable':matrix.get('kbdead'),'gym':prior['gym'],'closure':prior['closureKind'],'feedback':prior['feedback']},ensure_ascii=False),flush=True)
 b.close()
srv.shutdown()

from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from datetime import datetime,timezone,timedelta
import threading,sys,json,hashlib,os
root=Path(sys.argv[1]).resolve()
candidate=root
stock=Path(sys.argv[4]).resolve()
scenario=sys.argv[5]
version=sys.argv[3]
level=sys.argv[2]
variant=sys.argv[3]
data={'long':60,'mixed':60,'minimum':60,'full-new':60,'upper-new':60,'full-boundary':60,'stock-upper':60,'full2':45,'ppl6':45,'split5':50,'split6':50,'conflict':45}
focus,secondary,freq,days,lt='chest',['legs'],3,[1,3,5],data[variant]
if variant in ('upper-new','stock-upper'):freq,days=4,[1,2,4,6]
if variant=='full2':freq,days=2,[1,4]
if variant in ('ppl6','conflict'):focus,secondary,freq,days='muscle',['legs'],6,[1,2,3,4,5,6]
if variant in ('split5','split6'):focus,secondary,freq,days='glutes',['upper'],(5 if variant=='split5' else 6),([1,2,3,5,6] if variant=='split5' else [1,2,3,4,5,6])
offsets=sorted((d+6)%7 for d in days)
dialogs=[]
class Handler(SimpleHTTPRequestHandler):
 def __init__(self,*a,**kw):super().__init__(*a,directory=str(root),**kw)
 def end_headers(self):
  self.send_header("Cache-Control","no-store")
  super().end_headers()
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
 page.evaluate("""({focus,secondary,lt,days,freq,level})=>{
 localStorage.setItem('onestride-goal-pilot:synthetic','on');
 const gym='Salle fictive';d={gym,birthDate:'1984-07-01',strideGymConfirmed:true,strideGoalsConfirmed:true,focus,secondary,preferredFrequency:0,lastDuration:lt,level,strideResistanceExperience:level==='advanced'?'familiar':'new',coachScreen:'none',history:[],health:[],photos:[],readiness:[],settings:{}};
 profiles={current:'synthetic',items:{synthetic:{name:'Témoin fictif',data:d}}};
 gyms={[gym]:{present:['bike','press','incline','pec','row','lat','leg','ham','hip','shoulder','tri','curl','pal','dead','calf','cablefly','dbpress','pushup','pushupknee','legext','lateral','rear','abduct','pullover','kick','overheadtri','facepull','preacher','lyingham'],absent:[]}};

 show('home');save();goalEditor(true);
 }""",{'focus':focus,'secondary':secondary,'lt':lt,'days':days,'freq':freq,'level':level})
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
 def choose_layout(value):
  sec=page.locator('[data-stride-layout]')
  if not sec.evaluate("(x)=>x.open"):sec.locator('summary').click()
  sec.locator('#strideLayoutOption').select_option(value)
  panel=page.locator('[data-stride-deep-show]').locator('xpath=..')
  if not panel.evaluate("(x)=>x.open"):panel.locator('summary').click()
  panel.locator('[data-stride-deep-show]').click()
  return panel.locator('[data-stride-deep-result]')
 if variant in ('full-new','upper-new','full2','ppl6','split5','split6','conflict'):
  choice={'full-new':'fullbody','full2':'fullbody','upper-new':'upperlower','ppl6':'ppl6','conflict':'ppl6','split5':'prioritysplit','split6':'prioritysplit'}[variant]
  pr=choose_layout(choice)
  assert 'Semaine 1' in pr.inner_text() and pr.locator(':scope > details').count()==freq
  if variant=='ppl6':assert 'Poussées A' in pr.inner_text() and 'Poussées B' in pr.inner_text()
  print(json.dumps({'variant':variant,'creationPreview':pr.locator(':scope > details > summary').all_text_contents()},ensure_ascii=False),flush=True)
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
   kg.fill('20')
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
 if False:
  # Restore an existing pre-upgrade record: no newly created marker in this schema.
  page.evaluate("delete d.program.strideCompactOppositeV1;save()")
 if False:assert mark['method']=='ppl' and mark['roles']==['push','pull','lowerSplit']
 if variant=='full2':assert mark['roles']==['fullA','fullB']
 if variant in ('ppl6','conflict'):assert mark['roles']==['push','pull','lowerSplit']*2
 if variant in ('split5','split6'):
  assert sum(x.startswith('lower') for x in mark['roles'])==3 and sum(x.startswith('upper') for x in mark['roles'])==2
 if variant=='full-new':assert mark['roles']==['fullA','fullB','fullA']
 if variant=='upper-new':assert mark['roles']==['upperA','lowerA','upperB','lowerB']
 if variant=='stock-upper':assert mark['roles'].count('recovery')==1
 d_id=page.evaluate('d.program.id')
 def signature():
  return page.evaluate("""()=> {
   const p=d.program,now=Date.now();
   return Array.from({length:p.frequency},(_,i)=>{
    const q={...p,completed:i};
    const k=sessionKind(q,i);
    const s=coachPrescription(lt_for_test(),q,now,{futurePreview:true});
    return {k,plan:s.plan,valid:s.valid};
   });
  }""")
 page.evaluate("data=>{globalThis.lt_for_test=()=>data;}",lt)
 original=signature()
 skipped=0;closed=0;resumed=0
 lifted=[]
 for i in range(1 if variant!='conflict' else freq*2):
  day=i//freq*7+offsets[i%freq]
  page.clock.set_fixed_time(t0+timedelta(days=day))
  before=page.evaluate('JSON.stringify([d.program,d.history,d.active])')
  page.evaluate("show('journey')")
  preview_budget=page.evaluate('strideRouteTarget()')
  page.locator('button[onclick="strideUpcomingSession()"]').click()
  dlg=page.locator('#strideUpcomingSession[open]');dlg.wait_for()
  assert before==page.evaluate('JSON.stringify([d.program,d.history,d.active])')
  kind=mark['roles'][i%freq]
  if variant=='full-boundary' and i>=freq:kind=('fullA','fullB','fullA')[i%freq]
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
  labels=page.evaluate("keys=>keys.map(k=>strideGuidedTextStep(k)?E[k][0]:strideRouteExerciseName(k))",desired['plan'])
  shown=dlg.locator('.stride-route-preview-row .journey-step b').all_text_contents()
  assert desired['kind']==kind,(i,desired['kind'],kind)
  assert labels==shown,(i+1,labels,shown)

  dlg.evaluate('(x)=>x.close()')
  page.evaluate("show('home')")
  target=15 if variant=='minimum' and i%freq==1 else lt
  menu=page.locator('#duration')
  menu.select_option(str(target))
  expected=page.evaluate("""target=>{
    const p=d.program, advised=strideRouteProgramAt(p,p.completed,target);
    const usual=strideQaOrdinaryChoice(advised,target,p);
    return usual?strideRouteOrdered(usual,strideRouteProgramKey(p,target),strideRouteFull(usual)):advised;
  }""",target)
  estimate=page.evaluate('([s,t])=>strideEstimateTarget(s,t)',[expected,target])
  surface=page.locator('#strideDurationPreview').inner_text()
  if target==15:
   assert 'pas d’exercice ciblé pour' in surface and 'mollets' in surface
   assert 'augmente la durée' in surface and 'sans changer ta répartition' in surface
   page.evaluate("show('journey')")
   page.locator('button[onclick="strideUpcomingSession()"]').click()
   shortdlg=page.locator('#strideUpcomingSession[open]')
   assert 'pas d’exercice ciblé pour' in shortdlg.locator('[data-stride-short-priority]').inner_text()
   shortdlg.evaluate('(x)=>x.close()')
   page.evaluate("show('home')")
  page.get_by_role('button',name='C’est parti',exact=False).first.click()
  if not expected['valid']:
   assert not page.evaluate('!!d.active')
   print(json.dumps({'level':level,'variant':variant,'slot':i+1,'noLaunch':True,'surface':surface,'dialogs':dialogs,'estimate':estimate},ensure_ascii=False))
   break
  if page.locator('[data-stride-ordinary-launch]').count():page.locator('[data-stride-ordinary-launch]').click()
  page.wait_for_function('!!d.active')
  seen=page.evaluate("()=>({plan:d.active.plan,details:d.active.prescription})")
  assert expected['plan']==seen['plan'] and expected['details']==seen['details'],(i+1,desired['plan'],seen['plan'])
  if resumed==0:
   started=page.evaluate('JSON.stringify([d.program,d.history,d.active])')
   if scenario in ('rollback','split-rollback'):
    root=stock
   page.reload(wait_until='domcontentloaded');page.wait_for_function('!!d.active')
   if scenario in ('rollback','split-rollback'):
    assert page.evaluate("Array.from(document.scripts).some(s=>s.src.endsWith('stride-coach-weekdays.js?v=1'))")
   page.evaluate("data=>{globalThis.lt_for_test=()=>data;}",lt)
   assert started==page.evaluate('JSON.stringify([d.program,d.history,d.active])')
   page.get_by_role('button',name='Reprendre →',exact=True).click()
   resumed+=1
  coverage=page.evaluate('()=>Object.fromEntries(d.active.plan.map(k=>[k,muscleFor(k)]))')
  lifted.append((i,kind,seen['plan'],coverage))
  if variant=='full2':
   assert any(m=='chest' for m in coverage.values()) and any(m in ('quads','hamstrings','glutes','calves') for m in coverage.values()),seen
  complete()
  closed+=1
  assert page.evaluate("d.history.at(-1).closureKind==='finished'") and page.evaluate('d.history.length')==closed
  assert page.evaluate("d.program.id")==d_id and page.evaluate("d.program.completed")==i+1
  if scenario in ('rollback','split-rollback'):
   after=signature()
   state=page.evaluate('JSON.stringify([d.program,d.history,d.active])')
   page.evaluate("show('journey')")
   page.locator('button[onclick="strideUpcomingSession()"]').click()
   oldPreview=page.locator('#strideUpcomingSession[open] .stride-route-preview-row .journey-step b').all_text_contents()
   assert oldPreview and state==page.evaluate('JSON.stringify([d.program,d.history,d.active])')
   root=candidate
   page.reload(wait_until='domcontentloaded')
   assert page.evaluate("Array.from(document.scripts).some(s=>s.src.endsWith('stride-coach-weekdays.js?v=3'))")
   assert state==page.evaluate('JSON.stringify([d.program,d.history,d.active])')
   page.evaluate("data=>{globalThis.lt_for_test=()=>data;}",lt)
   restored=signature()
   assert any(a['k']!=b['k'] for a,b in zip(original,after)),(original,after)
   assert [x['k'] for x in original]==[x['k'] for x in restored]
   print(json.dumps({'verdict':'HOLD_ROLLBACK_SEMANTIC_CHANGE','variant':variant,'activeExact':True,'oldClosedOnce':closed,
     'savedProgramJournalExactOnRestoration':True,'candidateRoles':[x['k'] for x in original],
     'r265Roles':[x['k'] for x in after],'oldNextVisible':oldPreview},ensure_ascii=False),flush=True)
  if scenario=='adapt':
   snapshot=page.evaluate("JSON.stringify([d.program,d.history,d.active])")
   before=page.evaluate("()=>strideRouteProgramAt(d.program,4,45).plan")
   assert 'facepull' in before,before
   page.evaluate("""()=>{const g=gyms[gymName()];g.absent.push('facepull');g.present=g.present.filter(k=>k!=='facepull');save()}""")
   page.evaluate("show('journey');strideUpcomingSession(4)")
   visual=page.locator('#strideUpcomingSession[open] .stride-route-preview-row .journey-step b').all_text_contents()
   plan=page.evaluate("()=>strideRouteProgramAt(d.program,4,45).plan")
   assert 'facepull' not in plan and 'row' in plan and 'lat' in plan and visual,before
   assert snapshot==page.evaluate("JSON.stringify([d.program,d.history,d.active])")
   page.locator('#strideUpcomingSession[open]').evaluate('(x)=>x.close()')
   page.evaluate("goalEditor(false)")
   page.get_by_text('Autres sports ou épreuve (facultatif)',exact=True).click()
   page.locator('#sports').fill('Course à pied')
   page.locator('#sportfreq').select_option('2')
   assert page.locator('#strideLayoutOption').input_value()=='__stride_ineligible__'
   page.get_by_role('button',name='Mettre à jour mon programme actuel',exact=True).click()
   assert snapshot==page.evaluate("JSON.stringify([d.program,d.history,d.active])")
   page.locator('#strideLayoutOption').select_option('')
   page.get_by_role('button',name='Mettre à jour mon programme actuel',exact=True).click()
   assert page.evaluate("d.program.sportFrequency===2 && d.program.stridePendingLayout.value==='' && d.program.stridePendingLayout.at===6")
   assert page.evaluate("d.program.id")==d_id and page.evaluate("d.history.length===1")
   print(json.dumps({'equipmentBefore':before,'equipmentAfter':plan,'futureVisible':visual,
     'sportWasExplicitlyConfirmed':True,'nextWeekBoundary':6,'journalLength':1},ensure_ascii=False),flush=True)
 assert closed==1 and resumed==1
 b.close()
srv.shutdown()

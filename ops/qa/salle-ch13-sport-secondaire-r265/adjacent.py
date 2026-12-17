from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from datetime import datetime,timezone,timedelta
import threading,sys,json,hashlib,os
root=Path(sys.argv[1]).resolve()
variant=sys.argv[2]
waves=int(sys.argv[3])
keys={
"hike2":("regular","strength",["sport"],2,[1,4],45,""),
"racket2":("regular","glutes",["sport","upper"],2,[1,4],45,""),
"hike3":("regular","strength",["sport"],3,[1,3,5],45,""),
"racket3":("regular","glutes",["sport","upper"],3,[1,3,5],45,""),
"hike4":("regular","strength",["sport"],4,[1,2,4,6],45,""),
"racket4":("regular","glutes",["sport","upper"],4,[1,2,4,6],45,""),
"hike5":("regular","strength",["sport"],5,[1,2,3,5,6],45,""),
"racket5":("regular","glutes",["sport","upper"],5,[1,2,3,5,6],45,""),
"hike6":("regular","strength",["sport"],6,[1,2,3,4,5,6],45,""),
"racket6":("regular","glutes",["sport","upper"],6,[1,2,3,4,5,6],45,""),
"hike4-none":("regular","strength",[],4,[1,2,4,6],45,""),
"hike4-absent":("regular","strength",["sport"],4,[1,2,4,6],45,""),
"hike4-short":("regular","strength",["sport"],4,[1,2,4,6],25,""),
"hike4-zero":("regular","strength",["sport"],4,[1,2,4,6],45,""),
"hike4-new":("beginner","strength",["sport"],4,[1,2,4,6],45,""),
"hike4-event":("regular","strength",["sport"],4,[1,2,4,6],45,""),
"hike5-primary":("regular","sport",["strength"],5,[1,2,3,5,6],45,""),
"hike5-legs":("regular","strength",["sport","legs"],5,[1,2,3,5,6],45,""),
"hike5-legs-none":("regular","strength",["legs"],5,[1,2,3,5,6],45,""),
"hike5-legs-absent":("regular","strength",["sport","legs"],5,[1,2,3,5,6],45,""),
"racket4-none":("regular","glutes",["upper"],4,[1,2,4,6],45,""),
"racket4-absent":("regular","glutes",["sport","upper"],4,[1,2,4,6],45,""),
"racket4-phys":("advanced","glutes",["sport","upper"],4,[1,2,4,6],45,""),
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
 const gym='Salle fictive';d={gym,birthDate:'1984-07-01',strideGymConfirmed:true,strideGoalsConfirmed:true,focus,secondary,preferredFrequency:0,lastDuration:lt,level,strideResistanceExperience:level==='beginner'?'new':'familiar',coachScreen:'none',history:[],health:[],photos:[],readiness:[],settings:{}};
 profiles={current:'synthetic',items:{synthetic:{name:'Témoin fictif',data:d}}};
 gyms={[gym]:{present:['bike','press','incline','pec','row','lat','leg','ham','hip','shoulder','tri','curl','pal','dead','calf','cablefly','dbpress','abduct','kick','kbdead','stepup','legext','eq_kettlebell','eq_box'],absent:[]}};

 if(variant==='running-no-pull'){
   const noPull=['row','lat','barrow','dbrow','lowrow','cablerow','pullup','rear','reversefly','pulldown','latpulldown'];
   gyms[gym].absent=noPull;gyms[gym].present=gyms[gym].present.filter(k=>!noPull.includes(k));
 }
 if(variant==='running-unconfirmed')d.strideGymConfirmed=false;
 if(variant.endsWith('-absent')){
   const unavailable=variant.startsWith('racket')?['pal']:['stepup','eq_box'];
   gyms[gym].present=gyms[gym].present.filter(k=>!unavailable.includes(k));
   gyms[gym].absent.push(...unavailable);
 }
 if(variant==='dual3-no-leg'){
   const missing=['leg','ham','hip','abduct','kick','kbdead','stepup','legext','hack','belt','kbgoblet','lyingham','standingham','glutebridge','calf','seatedcalf','dbsquat'];
   gyms[gym].absent=missing;gyms[gym].present=gyms[gym].present.filter(k=>!missing.includes(k));
 }
 show('home');save();goalEditor(true);
 }""",{'focus':focus,'secondary':secondary,'lt':lt,'days':days,'freq':freq,'level':level,'variant':variant})
 page.get_by_text('Autres sports ou épreuve (facultatif)',exact=True).click()
 sport_type='racket' if variant.startswith('racket') else 'hiking'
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
 page.locator('#sports').fill('Padel' if sport_type=='racket' else 'Randonnée')
 page.locator('#sportpriority').select_option(sport_type)
 page.locator('#sportfreq').select_option('0' if variant.endswith('-zero') else '2')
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
 assert page.evaluate("d.program.sportPriority")==sport_type
 assert page.evaluate("d.program.sportFrequency")== (0 if variant.endswith('-zero') else 2)
 assert page.evaluate("d.program.focus")==focus and page.evaluate("d.program.secondary")==secondary
 print(json.dumps({'discipline':sport_type,'confirmed':page.evaluate("exercisePresent('stepup')"),'preferredEquipment':page.evaluate("gyms[d.gym].present"), 'directSportGoal': 'sport' in secondary}),flush=True)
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
 d_id=page.evaluate('d.program.id')
 if waves==0:waves=page.evaluate('d.program.weeks')
 total=page.evaluate('d.program.total')
 skipped=0;closed=0;resumed=0
 for i in range(freq*waves):
  next_path=os.environ.get('STRIDE_CH13_NEXT_ROOT')
  if next_path and i==freq:
   prior=page.evaluate('JSON.stringify([d.program,d.history,d.active])')
   root=Path(next_path).resolve()
   page.reload(wait_until='domcontentloaded')
   page.wait_for_function('!!d.program')
   assert page.evaluate("typeof strideSecondarySportSlot==='function'")
   assert prior==page.evaluate('JSON.stringify([d.program,d.history,d.active])')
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
  assert desired['kind']==kind,(i,desired['kind'],kind)
  assert labels==shown,(i+1,labels,shown)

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
  if resumed==0:
   started=page.evaluate('JSON.stringify([d.program,d.history,d.active])')
   page.reload(wait_until='domcontentloaded');page.wait_for_function('!!d.active')
   assert started==page.evaluate('JSON.stringify([d.program,d.history,d.active])')
   page.get_by_role('button',name='Reprendre →',exact=True).click()
   resumed+=1
  coverage=page.evaluate('()=>Object.fromEntries(d.active.plan.map(k=>[k,muscleFor(k)]))')
  complete()
  closed+=1
  assert page.evaluate("d.history.at(-1).closureKind==='finished'") and page.evaluate('d.history.length')==closed
  assert page.evaluate("d.program.id")==d_id and page.evaluate("d.program.completed")==i+1
  if i==0:
   held=page.evaluate("JSON.stringify([d.program,d.history,d.active])")
   page.evaluate("goalEditor(false)")
   page.locator('#focus').select_option('strength')
   page.get_by_role('button',name='Annuler',exact=True).click()
   assert held==page.evaluate("JSON.stringify([d.program,d.history,d.active])")
   print(json.dumps({'draftCancelled':True,'programJournalExact':True}),flush=True)
  print(json.dumps({'slot':i+1,'week':1+i//freq,'kind':kind,'plan':seen['plan'],'coverage':coverage,'dose':seen['details'],'warnings':desired.get('warnings',[]),'minuteBudget':target,'estimate':estimate.get('planned')},ensure_ascii=False),flush=True)
 assert resumed<=1 and closed+skipped<=freq*waves
 print(json.dumps({'level':level,'variant':variant,'naturalClosures':closed,'optionalSkipped':skipped,'reloadedActive':resumed,'wholeCycle':freq*waves==total,'programWeeks':total//freq,'sha':hashlib.sha256((root/'index.html').read_bytes()).hexdigest()}),flush=True)

 b.close()
srv.shutdown()


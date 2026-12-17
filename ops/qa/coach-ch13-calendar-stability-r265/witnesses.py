from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from datetime import datetime,timezone,timedelta
import threading,sys,json,hashlib,os
root=Path(sys.argv[1]).resolve()
variant=sys.argv[2]
waves=int(sys.argv[3])
keys={
 'new34':('regular','glutes',['upper'],3,[1,3,5],45,'lowerfocus'),
 'started34':('regular','glutes',['upper'],3,[1,3,5],45,'lowerfocus'),
 'new45':('regular','glutes',['upper'],4,[1,2,4,6],45,''),
 'started45':('regular','glutes',['upper'],4,[1,2,4,6],45,''),
 'new53':('regular','glutes',['upper'],5,[1,2,3,5,6],45,''),
 'started53':('regular','glutes',['upper'],5,[1,2,3,5,6],45,''),
 'started43':('regular','glutes',['upper'],4,[1,2,4,6],45,''),
 'started35':('regular','glutes',['upper'],3,[1,3,5],45,'lowerfocus'),
 'new33':('regular','glutes',['upper'],3,[1,3,5],45,'lowerfocus'),
 'started33':('regular','glutes',['upper'],3,[1,3,5],45,'lowerfocus'),
 'new43':('regular','glutes',['upper'],4,[1,2,4,6],45,''),
 'new54':('regular','glutes',['upper'],5,[1,2,3,5,6],45,''),
 'started54':('regular','glutes',['upper'],5,[1,2,3,5,6],45,''),
 'ppl35':('advanced','balanced',[],3,[1,3,5],45,'ppl'),
 'archives54':('regular','glutes',['upper'],5,[1,2,3,5,6],45,''),
 'ambiguous34':('regular','glutes',['upper'],3,[1,3,5],45,'lowerfocus'),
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
   gyms[gym].present=gyms[gym].present.filter(k=>!['stepup','eq_box'].includes(k));
   gyms[gym].absent.push('stepup','eq_box');
 }
 if(variant==='dual3-no-leg'){
   const missing=['leg','ham','hip','abduct','kick','kbdead','stepup','legext','hack','belt','kbgoblet','lyingham','standingham','glutebridge','calf','seatedcalf','dbsquat'];
   gyms[gym].absent=missing;gyms[gym].present=gyms[gym].present.filter(k=>!missing.includes(k));
 }
 show('home');save();goalEditor(true);
 }""",{'focus':focus,'secondary':secondary,'lt':lt,'days':days,'freq':freq,'level':level,'variant':variant})
 page.get_by_text('Autres sports ou épreuve (facultatif)',exact=True).click()
 sport_type='auto'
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
 page.locator('#sports').fill('')
 page.locator('#sportpriority').select_option(sport_type)
 page.locator('#sportfreq').select_option('0')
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
 assert page.evaluate("d.program.sportFrequency")==0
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
 def program():
  return page.evaluate("""()=>({id:d.program.id,done:d.program.completed,total:d.program.total,weeks:d.program.weeks,frequency:d.program.frequency,days:d.program.strideWeekdays,profileDays:d.stridePreferredWeekdays,profileFrequency:d.preferredFrequency,role:weekKinds(d.program),layout:strideProgramLayout(d.program),future:d.program.stridePendingLayout||null,duration:d.lastDuration,method:methodFor(d.program),archives:d.programHistory?.length||0,history:JSON.stringify(d.history)})""")
 def launch():
  page.evaluate("show('home')")
  page.get_by_role('button',name='C’est parti',exact=False).first.click()
  if page.locator('[data-stride-ordinary-launch]').count():page.locator('[data-stride-ordinary-launch]').click()
  page.wait_for_function('!!d.active')
 def edit_days(days,wanted,mins):
  page.evaluate('goalEditor(false)')
  dlg=page.locator('#goaldialog[open]')
  text=', '.join(day_names[d] for d in days[:-1])+' et '+day_names[days[-1]]
  goal='Priorité aux fessiers, entretenir le haut. ' if focus=='glutes' else ''
  requested='Je peux m’entraîner uniquement le '+text+'.' if not variant.startswith('ambiguous') else 'Je peux m’entraîner du lundi au vendredi. Pas mercredi.'
  dlg.locator('#goaltext').fill(goal+requested)
  dlg.locator('#aibutton').click()
  offer=dlg.locator('[data-stride-days-draft]').get_by_role('button')
  if variant.startswith('ambiguous'):
   assert offer.count()==0 and 'Aucun jour' in dlg.locator('[data-stride-days-draft]').inner_text()
   assert dlg.evaluate("(node)=>!node.dataset.strideWeekdays")
   dlg.locator('#preferredfreq').select_option(str(wanted))
  else:offer.click()
  assert dlg.locator('#preferredfreq').input_value()==str(wanted)
  assert dlg.locator('#focus').input_value()==focus
  dlg.locator('#strideIntakeDuration').select_option(str(mins))
  return dlg
 def preview(dlg,kind):
  panel=dlg.locator('[data-stride-deep-show]').locator('xpath=..')
  if not panel.evaluate("(p)=>p.open"):panel.locator('summary').click()
  panel.locator('[data-stride-preview-program]').select_option(kind)
  panel.locator('[data-stride-deep-show]').click()
  res=panel.locator('[data-stride-deep-result]')
  return {'message':res.inner_text().split('\n')[:8],'slots':res.locator(':scope > details > summary').all_text_contents()}
 def resume_paq():
  state=page.evaluate("JSON.stringify(d.active)")
  page.reload(wait_until='domcontentloaded')
  page.wait_for_function('!!d.active')
  assert page.evaluate("JSON.stringify(d.active)")==state
  page.get_by_role('button',name='Reprendre →',exact=True).click()
 start=program()
 assert start['history']=='[]'
 if variant.startswith(('started','archives')):
  launch()
  resume_paq()
  suspended=page.evaluate('JSON.stringify([d.program,d.active,d.history])')
  page.evaluate("goalEditor(false)")
  if page.get_by_role('button',name='Mettre à jour mon programme actuel',exact=True).count():
   page.get_by_role('button',name='Mettre à jour mon programme actuel',exact=True).click()
   assert page.evaluate('JSON.stringify([d.program,d.active,d.history])')==suspended
   print(json.dumps({'scenario':variant,'activeEditRejectedWithoutMutation':True}),flush=True)
  if page.locator('#goaldialog[open]').count():
   page.get_by_role('button',name='Annuler',exact=True).click()
  complete()
  page.clock.set_fixed_time(t0+timedelta(days=2))
  if variant.startswith('archives'):
   page.evaluate('goalEditor(false)')
   page.get_by_role('button',name='Commencer un nouveau programme',exact=True).click()
   page.wait_for_function('d.program.completed===0 && d.history.length===1 && d.programHistory.length===1')
 before=program()
 nextFreq=int(variant[-1])
 nextDays={3:[2,4,6],4:[1,3,5,0],5:[1,2,4,6,0]}[nextFreq]
 dlg=edit_days(nextDays,nextFreq,55)
 next_scope=dlg.locator('[data-stride-preview-program]').input_value()
 current_preview=preview(dlg,'current')
 new_preview=preview(dlg,'new')
 assert program()==before
 dlg.get_by_role('button',name='Mettre à jour mon programme actuel',exact=True).click()
 page.wait_for_function("!document.getElementById('goaldialog')")
 after=program()
 assert before['id']==after['id'] and before['history']==after['history'] and before['done']==after['done'] and before['archives']==after['archives']
 print(json.dumps({'scenario':variant,'oldFrequency':before['frequency'],'profileFrequencyBefore':before['profileFrequency'],'profileFrequencyAfter':after['profileFrequency'],'requestDays':nextDays,'requestFreq':nextFreq,'oldDays':before['days'],'savedDays':after['days'],'savedFrequency':after['frequency'],'duration':after['duration'],'beforeLayout':before['layout'],'afterLayout':after['layout'],'beforeRoles':before['role'],'afterRoles':after['role'],'scopeOnDayOffer':next_scope,'currentPreview':current_preview,'newPreview':new_preview,'beforeDone':before['done'],'archiveUnchanged':True,'historyExact':True},ensure_ascii=False),flush=True)
 if variant.startswith('started'):
  assert after['role']==before['role'] and after['frequency']==before['frequency'] and after['days']==before['days'] and after['layout']==before['layout']
  assert after['duration']==55
  if os.environ.get('EXPECT_UPDATE')=='yes':
   assert after['profileFrequency']==before['profileFrequency'] and after['profileDays']==before['profileDays']
   assert next_scope=='new' and any('ne changent pas ce programme' in t for t in current_preview['message']),current_preview
  if variant=='started54':
   page.evaluate("show('journey')")
   page.locator('button[onclick="strideUpcomingSession()"]').click()
   proposal=page.locator('#strideUpcomingSession[open]')
   skip=proposal.get_by_role('button',name='Passer cette récupération')
   if skip.count():
    skip.click()
    page.wait_for_function('n=>d.program.completed===n',arg=after['done']+1)
    assert program()['history']==after['history']
   else:proposal.evaluate('(x)=>x.close()')
   expected=page.evaluate('sessionKind(d.program,d.program.completed)')
   launch()
   assert page.evaluate('d.active.programId')==after['id'] and page.evaluate('d.active.sessionKind')==expected and page.evaluate('d.active.mins')==55
   print(json.dumps({'scenario':variant,'nextRoleAfterUpdate':expected,'nativeNextBudget':55,'historyKept':True}),flush=True)
 elif variant.startswith('ambiguous'):
  assert next_scope=='current' and after['days']==before['days'] and after['frequency']==before['frequency'] and after['duration']==55
  print(json.dumps({'scenario':variant,'ambiguousNoCalendarWrite':True,'durationOnly':True}),flush=True)
 elif os.environ.get('EXPECT_UPDATE')=='yes':
  assert next_scope=='current' and after['days']==nextDays and after['frequency']==nextFreq and after['duration']==55
  assert after['weeks']==before['weeks'] and after['total']==after['weeks']*nextFreq
  assert any('Programme pas encore commencé' in t for t in current_preview['message']),current_preview
  assert len(current_preview['slots'])==nextFreq
  if variant=='new33':assert after['layout']=='lowerfocus'
  if variant=='new34':assert after['layout']!='lowerfocus'
  if variant=='ppl35':assert before['layout']=='ppl' and after['layout']!='ppl' and after['method']!='ppl'
  result=page.evaluate("""()=>{const p=d.program;return Array.from({length:p.frequency},(_,i)=>{const s=strideRouteProgramAt(p,i,d.lastDuration);return [s.valid,s.kind,strideEstimateTarget(s,d.lastDuration).planned]})}""")
  assert all(x[0] and x[2]<=55 for x in result),result
  snapshot=program();page.reload(wait_until='domcontentloaded');page.wait_for_function('!!d.program');assert program()==snapshot
  launch()
  assert page.evaluate("d.active.programId===d.program.id && d.active.sessionKind===sessionKind(d.program,0)")
  assert page.evaluate("d.active.mins")<=55
  print(json.dumps({'scenario':variant,'sameIdReachedFirstRealSession':True,'nativePlanBudget':result,'rolesAfterRefit':snapshot['role']}),flush=True)
 b.close()
srv.shutdown()

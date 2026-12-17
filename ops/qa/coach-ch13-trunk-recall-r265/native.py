from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from datetime import datetime,timezone,timedelta
import threading,sys,json,hashlib,os
root=Path(sys.argv[1]).resolve()
variant=sys.argv[2]
waves=int(sys.argv[3])
keys={
 'glutesarms5':('regular','glutes',['arms'],5,[1,2,3,5,6],55,''),
 'glutesback6':('regular','glutes',['back'],6,[1,2,3,4,5,6],55,''),
 'upperglutes6':('advanced','upper',['glutes'],6,[1,2,3,4,5,6],55,''),
 'chestcore5':('regular','chest',['core'],5,[1,2,3,5,6],55,''),
 'chestcore4':('regular','chest',['core'],4,[1,2,4,6],55,''),
 'glutesarms3':('regular','glutes',['arms'],3,[1,3,5],55,'lowerfocus'),
 'glutescore-no-pulley3':('regular','glutes',['core'],3,[1,3,5],55,'lowerfocus'),
 'glutescore3':('regular','glutes',['core'],3,[1,3,5],55,'lowerfocus'),
 'noarms5':('regular','glutes',[],5,[1,2,3,5,6],55,''),
 'armspost5':('regular','glutes',['arms'],5,[1,2,3,5,6],55,''),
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

 if(variant==='armspost5'){gyms[gym].present=gyms[gym].present.filter(k=>!['curl','tri'].includes(k));gyms[gym].absent.push('curl','tri');}
 if(variant==='glutescore-no-pulley3'){
   gyms[gym].present=gyms[gym].present.filter(k=>!['pal','eq_cable'].includes(k));gyms[gym].absent.push('pal','eq_cable');
 }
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
 sport_type='racket' if variant in ('glutes5','glutes6','upper6') else ('hiking' if variant=='force5' else 'auto')
 external=int(sport_type!='auto')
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
 page.locator('#sports').fill({'racket':'Padel','hiking':'Randonnée','auto':''}[sport_type])
 page.locator('#sportpriority').select_option(sport_type)
 page.locator('#sportfreq').select_option(str(external))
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
 assert page.evaluate("d.program.sportFrequency")==external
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
  dlg.locator('#goaltext').fill('Priorité aux fessiers, entretenir le haut. Je peux m’entraîner uniquement le '+text+'.')
  dlg.locator('#aibutton').click()
  offer=dlg.locator('[data-stride-days-draft]').get_by_role('button')
  offer.click()
  assert dlg.locator('#preferredfreq').input_value()==str(wanted)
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

 def dose_preview():
  page.evaluate('goalEditor(false)')
  dlg=page.locator('#goaldialog[open]')
  before_ui=page.evaluate('JSON.stringify([d.program,d.history,d.active])')
  panel=dlg.locator('[data-stride-deep-show]').locator('xpath=..')
  panel.locator('summary').click()
  panel.locator('[data-stride-deep-show]').click()
  res=panel.locator('[data-stride-deep-result]')
  note=res.locator('[data-stride-week-dose]')
  if os.environ.get('DOSE_UI')=='after':
   assert note.count()==1,res.inner_text()
   result=note.evaluate('x=>({...x.dataset})')
   print(json.dumps({'scenario':variant,'phase':'dose','dataset':result,'caption':note.inner_text()}),flush=True)
   assert int(result['available'])==freq
   assert sum(int(result[k]) for k in ('strength','recovery','other','unavailable'))<=freq
   menu=res.locator('[data-stride-week-dose-wish]')
   if freq>=5 and page.evaluate("d.program.completed")%freq==0:
    menu.select_option(str(freq))
    advice=res.locator('[data-stride-week-dose-advice]').inner_text()
    assert advice and (int(result['strength'])==freq or 'ne propose pas' in advice)
    menu.select_option(result['strength'] if int(result['strength']) else '1')
    if int(result['strength']):assert 'correspond' in res.locator('[data-stride-week-dose-advice]').inner_text()
   else:assert not menu.count()
  else:
   assert not note.count()
   print(json.dumps({'scenario':variant,'phase':'stock-details','countCards':res.locator(':scope > details').count(),'frequencyLabel':dlg.locator('#preferredfreq').locator('xpath=..').inner_text().split('\n')[0]}),flush=True)
  assert page.evaluate('JSON.stringify([d.program,d.history,d.active])')==before_ui
  dlg.get_by_role('button',name='Annuler',exact=True).click()
 def guide():
  page.evaluate('routeFaq()')
  faq=page.locator('#strideFaq[open]')
  q=faq.get_by_text('Un créneau disponible est-il une séance de musculation ?',exact=True)
  assert q.count()==(os.environ.get('DOSE_UI')=='after')
  if q.count():
   parent=q.locator('xpath=ancestor::details[1]')
   if parent.count():parent.locator('summary').first.click()
   assert 'récupérations facultatives' in faq.text_content()
  faq.evaluate('x=>x.close()')
 before=program()
 assert before['history']=='[]'
 # unchanged Objectifs, native launch, Journal
 if variant=='noleg5':
  # This control deliberately omits key equipment and is not included in the durability run.
  assert program()==before
  b.close()
  srv.shutdown()
  sys.exit(0)
 moves=[0,2,4,5] if freq==4 else [3,4,5] if freq==3 else ([0,1,3,4,5] if freq==5 else [0,1,3,4,5,6])
 # Match joué le jour du créneau manqué dans le calendrier de la fixture.
 # L'app reçoit le sport hebdomadaire, pas un jour ou une activité sur mesure.
 attempted=[]; skipped=0; warnings=0; total=0; resume_count=0; ui=[]
 for week in range(4):
  for j,day in enumerate(moves):
   page.clock.set_fixed_time(t0+timedelta(days=7*week+day))
   if week==0 and j==1:
    page.evaluate('goalEditor(false)')
    d0=program()
    page.locator('#strideIntakeDuration').select_option(os.environ.get('RHYTHM_MINS','45'))
    page.get_by_role('button',name='Mettre à jour mon programme actuel',exact=True).click()
    page.wait_for_function("!document.getElementById('goaldialog')")
    d1=program()
    assert d1['duration']==int(os.environ.get('RHYTHM_MINS','45')) and all(d1[k]==d0[k] for k in ('id','done','history','layout','role','days','frequency')),(d0,d1)

   old=program()
   expected=page.evaluate('sessionKind(d.program,d.program.completed)')
   if expected=='recovery':
    page.evaluate("show('journey')")
    page.locator('button[onclick="strideUpcomingSession()"]').click()
    offer=page.locator('#strideUpcomingSession[open]')
    skip=offer.get_by_role('button',name='Passer cette récupération')
    ui.append(' '.join(offer.inner_text().split())[:500])
    if os.environ.get('DOSE_UI')=='after':assert offer.locator('[data-stride-next-dose]').inner_text().strip()=='Récupération facultative'
    skip.click()
    page.wait_for_function('n=>d.program.completed===n',arg=old['done']+1)
    after=program()
    assert after['history']==old['history'] and after['id']==old['id'] and after['days']==before['days']
    skipped+=1
    continue
   if expected=='lowerFocus':
    page.evaluate("show('journey')")
    page.locator('button[onclick="strideUpcomingSession()"]').click()
    offer=page.locator('#strideUpcomingSession[open]')
    toggle=offer.locator('[data-stride-trunk-recall-toggle]')
    print(json.dumps({'entry':variant,'week':week+1,'preview':offer.inner_text().split('\n')[:4],'offer':bool(toggle.count()),'wanted':os.environ.get('RHYTHM_MINS','45')},ensure_ascii=False),flush=True)
    wants=os.environ.get('ARMS_UI')=='yes' and variant=='glutescore3' and week>0 and os.environ.get('RHYTHM_MINS')=='45'
    if wants:
     assert toggle.count()==1,offer.inner_text()
     assert toggle.inner_text()=='Ajouter le rappel tronc'
     before_choice=page.evaluate('JSON.stringify([d.program,d.history,d.active])')
     toggle.click();assert toggle.inner_text()=='Garder la séance habituelle'
     if week==2:
      toggle.click();assert toggle.inner_text()=='Ajouter le rappel tronc'
      normal=page.locator('#strideUpcomingSession[open]')
      title=page.evaluate("strideExerciseTitle('pal')")
      assert not normal.get_by_text(title,exact=True).count(),normal.inner_text()
      toggle.click()
     assert page.evaluate('JSON.stringify([d.program,d.history,d.active])')==before_choice
    elif os.environ.get('ARMS_UI')=='yes':
     assert not toggle.count(),offer.inner_text()
    offer.evaluate('x=>x.close()')
   margin=page.evaluate("()=>{const s=strideRouteProgramAt(d.program,d.program.completed,d.lastDuration);return [s.remaining,strideEstimateTarget(s,d.lastDuration).planned]}")
   page.evaluate("show('home')")
   page.get_by_role('button',name='C’est parti',exact=False).first.click()
   ordinary=page.locator('[data-stride-ordinary-launch]')
   nonblock=ordinary.count()>0
   if nonblock:
    ordinary.click();warnings+=1
   page.wait_for_function('!!d.active')
   report=page.evaluate("""()=>{const a=d.active;return {id:a.programId,kind:a.sessionKind,budget:a.mins,planned:a.plannedMinutes,plan:a.plan,groups:a.plan.map(muscleFor),dose:a.plan.map(k=>[k,a.originalPrescription[k]?.sets,a.originalPrescription[k]?.reps,a.originalPrescription[k]?.rest]),allowed:a.plan.map(exercisePresent)}}""")
   assert report['id']==before['id'] and report['kind']==expected and report['budget']==(55 if not total else int(os.environ.get('RHYTHM_MINS','45'))),(variant,week,j,report,expected)
   assert report['plan'] and any(g and g not in ('cardio','mobility') for g in report['groups']),report
   # Only explicit hardware absence is forbidden; presumed availability remains legitimate in stock.
   assert not page.evaluate("d.active.plan.some(k=>(gyms[d.gym].absent||[]).includes(k))"),report
   if (variant=='glutescore3' and expected=='lowerFocus') or (variant!='glutescore3' and not any(x['week']==week+1 for x in attempted)):
    resume_paq();resume_count+=1
   complete()
   after=program()
   assert after['done']==old['done']+1 and len(json.loads(after['history']))==len(json.loads(old['history']))+1,(old,after)
   assert after['id']==old['id'] and after['days']==before['days'] and after['layout']==before['layout']
   if expected=='lowerFocus' and variant=='glutescore3':
    log=page.evaluate('d.history.at(-1)?.logs?.filter(z=>z.k===\'pal\').map(z=>z.k)||[]')
    if os.environ.get('ARMS_UI')=='yes' and week>0 and os.environ.get('RHYTHM_MINS')=='45':assert log==['pal'],log
   total+=1
   attempted.append({'week':week+1,'day':day,'warning':nonblock,'room':margin,**report})
 targets={'arms':{'biceps','triceps'},'back':{'back'},'core':{'core'},'glutes':{'glutes'}}
 for w in range(1,5):
  touches={g for row in attempted if row['week']==w for g in row['groups']}
  print(json.dumps({'coverage':variant,'week':w,'target':secondary,'directSets':{g:sum((r[1] or 0) for row in attempted if row['week']==w for g2,r in zip(row['groups'],row['dose']) if g==g2) for g in set().union(*(targets.get(t,set()) for t in secondary))},'mainGroups':list(touches-{None})},sort_keys=True),flush=True)
 final=program()
 assert final['done']==4*freq and len(json.loads(final['history']))==total and total+skipped==4*freq and resume_count==4
 print(json.dumps({'scenario':variant,'role':before['role'],'missedDay':2,'matchOrHikeDeclared':sport_type,'timingLimit':'date du match non fournie au Coach','ordinaryWarningsConfirmed':warnings,'closures':total,'resumes':resume_count,'recoveriesSkippedWithoutHistory':skipped,'recoveryMenu':ui,'finalDays':final['days'],'finalMinutes':final['duration'],'attempts':attempted},ensure_ascii=False),flush=True)
 b.close()
srv.shutdown()

# No fixture writes an external sportive event date: the product input is frequency only.

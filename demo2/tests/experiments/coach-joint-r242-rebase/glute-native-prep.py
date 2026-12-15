from pathlib import Path
s=Path('native.py').read_text()
s=s.replace("lt=30 if focus in ('glutes','balanced') else 45","lt=75")
s=s.replace("lt=30 if focus=='glutes' else 45","lt=75")
s=s.replace("secondary:focus==='glutes'?['balanced']:focus==='chest'?['fat']:[]","secondary:['upper']")
s=s.replace("level:'regular',strideResistanceExperience:focus==='glutes'?'returning':'new'","level:'new',strideResistanceExperience:'new'")
s=s.replace("preferredFrequency:3,lastDuration","preferredFrequency:3,stridePreferredWeekdays:[1,3,5],lastDuration")
start=s.index(" if(focus==='glutes')gyms[gym].present=");end=s.index(" show('home');",start)
s=s[:start]+""" gyms[gym].present=['bike','leg','ham','hip','press','row','lat','shoulder','tri','curl','pal','dead','calf','incline','pec','abduct','kick','lowrow','cablelatbar','dbpress','dbrow','barbench'];
"""+s[end:]
start=s.index(" for i in range(");end=s.index(" print(json.dumps({'focus':",start)
s=s[:start]+""" for i in range(6):
  day=i//3*7+[0,2,4][i%3]
  page.clock.set_fixed_time(t0+timedelta(days=day))
  if i==0 and gear!='legacy' or i==1 and gear=='legacy':page.evaluate('window.qaGluteNativeOptIn=true')
  before=page.evaluate('JSON.stringify([d.program,d.history,d.active])')
  page.evaluate("show('journey')")
  page.locator('button[onclick="strideUpcomingSession()"]').click()
  dlg=page.locator('#strideUpcomingSession[open]');dlg.wait_for()
  assert before==page.evaluate('JSON.stringify([d.program,d.history,d.active])')
  action=dlg.get_by_role('button',name='Démarrer la séance affichée')
  if gear=='legacy' or i>=3:
   assert not action.count()
  elif gear=='lost' and i>0:
   assert not action.count()
  else:
   assert action.count()==1,(i, page.evaluate('window.qaGluteOpenVeto||null'))
   snap=page.evaluate('window.qaGluteSeen')
   print(json.dumps({'weeksShown': [x['plan'] for x in snap['shown']],'following':[x['plan'] for x in snap['next']],'stock':[x['plan'] for x in snap['baseline']],'nth':i+1},ensure_ascii=False),flush=True)
  desired=page.evaluate('n=>strideRouteProgramAt(d.program,d.program.completed,n)',lt)
  if action.count():
   if gear=='lost':
    page.evaluate("()=>{const g=gyms[d.gym];g.present=g.present.filter(k=>k!=='incline');g.absent.push('incline')}")
    action.click();page.wait_for_function("!d.active&&document.querySelector('[data-qa-paired-preview] [role=status]').textContent.includes('plus applicable')")
    desired=page.evaluate('n=>strideRouteProgramAt(d.program,d.program.completed,n)',lt)
   else:
    desired=snap['shown'][i]
    action.click()
    try:page.wait_for_function('!!d.active',timeout=3500)
    except Exception:
     print(json.dumps({'nativeVeto':page.evaluate('window.qaGluteNativeDifference||null'),'nth':i+1}),flush=True)
     page.wait_for_function("!d.active&&document.querySelector('[data-qa-paired-preview] [role=status]').textContent.includes('plus applicable')")
     desired=page.evaluate('n=>strideRouteProgramAt(d.program,d.program.completed,n)',lt)
  if not page.evaluate('!!d.active'):
   dlg.get_by_role('button',name='Fermer',exact=True).click()
   page.evaluate("show('home')")
   page.get_by_role('button',name='C’est parti',exact=False).first.click()
   page.wait_for_function('!!d.active')
  actual=page.evaluate("()=>({plan:d.active.plan,details:d.active.prescription,gym:d.active.gym})")
  assert set(desired['plan'])==set(actual['plan']) and desired['details']==actual['details'],(i,desired,actual)
  if gear=='lost':assert 'incline' not in actual['plan']
  closed_before=page.evaluate('d.history.length')
  complete()
  assert page.evaluate('d.history.length')==closed_before+1
  cases.append({'n':i+1,'plan':actual['plan'],'setRepsRest':{k:[v['sets'],v['reps'],v['rest']] for k,v in actual['details'].items()},'samePrescription':True})
  print(json.dumps(cases[-1],ensure_ascii=False),flush=True)
"""+s[end:]
Path('glute-native-run.py').write_text(s)

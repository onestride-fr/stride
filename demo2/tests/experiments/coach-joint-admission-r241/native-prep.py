from pathlib import Path
s=Path('qa/coach-joint-week-r241/native.py').read_text()
s=s.replace("secondary:focus==='glutes'?['balanced']:focus==='chest'?['fat']:[]","secondary:focus==='glutes'?['balanced']:focus==='chest'?['fat']:gear==='arms'?['arms']:[]")
s=s.replace(" show('home');save();programDialog();programSetup();"," gyms['Salle jumelle fictive']=structuredClone(gyms[gym]);\n show('home');save();programDialog();programSetup();")
a=s.index('  if i==3:'); b=s.index('  before=page.evaluate',a)
s=s[:a]+"""  if i==3:page.evaluate('window.strideWeekQaOptIn=true')
"""+s[b:]
s=s.replace("  desired=page.evaluate('n=>strideRouteProgramAt(d.program,d.program.completed,n)',lt)", """  desired=page.evaluate('window.strideWeekQaPreview') if i==3 else page.evaluate('n=>strideRouteProgramAt(d.program,d.program.completed,n)',lt)
  selected=page.evaluate('window.strideWeekQaEvidence||null') if i==3 else None
  if i==3 and focus=='balanced':
   assert bool(selected)==(gear!='arms'),(gear,desired,selected)
   if gear!='arms':assert 'leg' in desired['plan'] and 'tri' not in desired['plan']
""")
s=s.replace("  page.get_by_role('button',name='C’est parti',exact=False).first.click()", """  if i==3 and gear=='date':page.clock.set_fixed_time(t0+timedelta(days=8))
  if i==3 and gear=='duration':page.locator('#duration').select_option('45')
  if i==3 and gear=='venue':
   page.evaluate('dashboardSettings()')
   page.locator('#dashsettings select[onchange="selectGym(this.value)"]').select_option('Salle jumelle fictive')
   page.wait_for_timeout(500)
   page.locator('#dashsettings[open]').get_by_role('button',name='Retour',exact=True).click()
   page.wait_for_function("!document.querySelector('#dashsettings[open]')")
   page.wait_for_timeout(250)
   if page.locator('#dashsettings[open]').count():page.locator('#dashsettings[open]').get_by_role('button',name='Retour',exact=True).click()
   assert page.evaluate('gymName()')=='Salle jumelle fictive'
  if i==3 and gear in ('date','duration','venue'):
   desired=page.evaluate("n=>strideRouteProgramAt(d.program,d.program.completed,n)",45 if gear=='duration' else lt)
  old_history=page.evaluate('JSON.stringify(d.history)')
  page.get_by_role('button',name='C’est parti',exact=False).first.click()""")
s=s.replace("  assert desired['plan']==seen['plan']", """  assert old_history==page.evaluate('JSON.stringify(d.history)')
  if i==3:
   print(json.dumps({'admission':gear,'selected':selected,'actual':seen['plan'],'expectedPlan':desired['plan'],'samePrescription':seen['details']==desired['details']}),flush=True)
   snapshot=page.evaluate('JSON.stringify(d.active)')
   page.reload(wait_until='domcontentloaded')
   assert page.evaluate('JSON.stringify(d.active)')==snapshot
   page.get_by_role('button',name='Reprendre',exact=False).first.click()
   assert page.evaluate('JSON.stringify(d.active)')==snapshot
  assert desired['plan']==seen['plan']""")
s=s.replace(" for i in range(3 if focus=='glutes' else 6):"," for i in range(3 if focus=='glutes' else 4):")
Path('trial.py').write_text(s)


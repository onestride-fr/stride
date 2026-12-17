import os
os.environ['QA_LEVEL']='regular'
exec(open('fixture.py').read().split('def add_fatigue(page):',1)[0])
exec('def complete('+open('prior19.py').read().split('def complete(',1)[1].split('\n\ncases=',1)[0].split("\n\n\ncases=",1)[0])
from playwright.sync_api import expect
A='QA';B='Autre salle fictive'
expected=sys.argv[3]=='candidate'
def nav(p,route):p.locator('nav [data-route="'+route+'"]').click()
def form(p,kind,effort,notes=''):
 nav(p,'home')
 p.get_by_role('button',name='Objectifs',exact=False).first.click()
 p.get_by_role('button',name='Demander une séance ponctuelle',exact=True).click()
 q=p.locator('#strideOnceDialog[open]')
 q.locator('#onceFocus').select_option(kind)
 q.locator('#onceEffort').select_option(effort)
 q.locator('#onceNotes').fill(notes)
 q.locator('button[onclick="strideSaveOnce()"]').click()
 return q
def launch(p):
 p.get_by_role('button',name='C’est parti',exact=False).first.click()
 p.wait_for_function("!!d.active || !!document.querySelector('#launchadvice[open]')")
 choose=p.locator('[data-stride-ordinary-launch]')
 text=''
 if choose.is_visible():
  text=p.locator('#launchadvice[open]').inner_text()
  choose.click()
 p.wait_for_function('!!d.active')
 return text
def activity(p):
 nav(p,'home')
 p.locator('[data-stride-program-roadmap]').click()
 p.get_by_role('button',name='Détails du programme et calendrier').click()
 p.get_by_role('button',name='Sport hors OneStride',exact=True).click()
 q=p.locator('#activitydialog[open]')
 q.locator('#exttype').select_option('cycling')
 q.locator('#extminutes').fill('55')
 q.locator('#exteffort').select_option('hard')
 q.locator('#extdate').fill('2026-01-05T12:00')
 q.get_by_role('button',name='Enregistrer',exact=True).click()
 q.get_by_role('button',name='Fermer',exact=True).click()
 p.keyboard.press('Escape')
 expect(p.locator('#programdialog[open]')).to_have_count(0)
with sync_playwright() as w:
 browser=w.chromium.launch(executable_path=os.environ['CHROME'],args=['--no-sandbox','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
 for story,onceEffort,onceFocus,shift in [('external','strong','upper',0),('habitual','normal','legs',1)]:
  ctx=browser.new_context(timezone_id='UTC',viewport={'width':390,'height':844},service_workers='block')
  p=ctx.new_page();p.set_default_timeout(16000);prep(p)
  before=p.evaluate('JSON.stringify([d.program,d.history])')
  if story=='external':
   activity(p)
   assert p.evaluate('externalSportEvents().length===1 && externalExposure().hard')
  assert p.evaluate('JSON.stringify([d.program,d.history])')==before
  # Security rule remains native and does not create a workout.
  q=form(p,'upper','normal','Pas de sport')
  expect(q.locator('#onceStatus')).to_contain_text('Ne commence pas une séance')
  assert p.evaluate('!d.strideOnce && !d.active')
  p.keyboard.press('Escape')
  form(p,onceFocus,onceEffort)
  p.locator('.stride-once-program').click()
  preview=p.locator('#strideUpcomingSession[open]')
  expect(preview).to_be_visible()
  notice=preview.locator('[data-stride-once-effort-context]')
  head=preview.locator(':scope > p').first.inner_text()
  spec=p.evaluate("(()=>{const s=strideOncePrescription(strideRouteTarget(),d.strideOnce,true);return [s.plan,s.details,s.effortApplied,s.warnings]})()")
  assert spec[2]=='normal',spec
  if story=='external':
   assert ('Habituelle' in head and '+++' not in head) if expected else 'Très soutenue +++' in head
   if expected:expect(notice).to_contain_text('Intensité demandée : Très soutenue +++')
  else:
   assert 'Habituelle' in head
   expect(notice).to_have_count(0)
  assert p.evaluate('JSON.stringify([d.program,d.history])')==before
  preview.get_by_role('button',name='Fermer',exact=True).click()
  once_warning=launch(p)
  actual=p.evaluate('[d.active.plan,d.active.prescription,d.active.once.effortApplied,d.active.coachNotes]')
  assert actual==spec and not once_warning,(actual,spec)
  assert p.evaluate('d.active.once!=null && d.active.programId===null')
  complete(p,0,A)
  assert p.evaluate('d.program.completed===0 && d.history.length===1 && d.history[0].once!=null')
  journal=p.evaluate('JSON.stringify(d.history)')
  nav(p,'home')
  p.get_by_role('button',name='Revenir à mon programme',exact=True).click()
  # Respect the selected day or deliberately start the next day outside the Mon/Thu schedule.
  p.clock.set_fixed_time(t0+timedelta(days=shift,hours=2))
  assert p.evaluate('d.history[0].end<Date.now()')
  nav(p,'journey')
  p.locator('button[onclick="strideUpcomingSession()"]').click()
  expect(p.locator('#strideUpcomingSession[open]')).to_be_visible()
  programme=p.evaluate("(()=>{const p=d.program,slot=p.completed,n=strideRouteTarget(),s=strideRouteProgramAt(p,slot,n),normal=strideQaOrdinaryChoice(s,n,p); const x=normal?strideRouteOrdered(normal,strideRouteProgramKey(p,n),strideRouteFull(normal)):s;return [x.plan,x.details]})()")
  p.locator('#strideUpcomingSession[open]').get_by_role('button',name='Fermer',exact=True).click()
  nav(p,'home')
  programme_warning=launch(p)
  assert p.evaluate('[d.active.plan,d.active.prescription]')==programme
  assert p.evaluate('d.active.programId===d.program.id && !d.active.once && !d.active.supplemental && d.program.completed===0')
  assert p.evaluate('JSON.stringify(d.history)')==journal
  print('CASE',json.dumps({'story':story,'selectedEffort':onceEffort,'applied':spec[2],
    'previewHeading':head,'oncePlan':actual[0], 'onceDose':actual[1],'activeWarnings':actual[3],
    'programmePlan':programme[0],'programmeDose':programme[1],'programmeWarning':programme_warning,
    'programmeMovedDay':bool(shift),'securityTextGuard':True},ensure_ascii=False),flush=True)
  ctx.close()
 browser.close()

import os
os.environ['QA_LEVEL']='regular'
# Reuse the pinned synthetic profile + Objectifs fixture, without its test body.
exec(open('fixture.py').read().split('def add_fatigue(page):',1)[0])
from urllib.parse import urlsplit
from playwright.sync_api import expect
snapshot='JSON.stringify([d.program,d.active,d.history,d.last,d.health])'
def nav(p,route):
 p.locator('nav button[data-route="'+route+'"]').click()
def opened(p):
 return p.locator('#activitydialog[open]')
def add(p,sport,minutes,twice=False):
 pane=opened(p)
 pane.locator('#exttype').select_option(sport)
 pane.locator('#extminutes').fill(str(minutes))
 pane.locator('#exteffort').select_option('easy')
 pane.get_by_role('button',name='Enregistrer',exact=True).click(click_count=2 if twice else 1)
def browser_page(view):
 return bctx.new_page()
with sync_playwright() as w:
 browser=w.chromium.launch(executable_path=os.environ['CHROME'],args=['--no-sandbox','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost'])
 for wide in [False,True]:
  bctx=browser.new_context(viewport={'width':844 if wide else 390,'height':390 if wide else 844},timezone_id='UTC',has_touch=True)
  p=browser_page(wide);prep(p)
  p.wait_for_function('!!navigator.serviceWorker.controller',timeout=20000)
  if wide:
   p.get_by_role('button',name='C’est parti',exact=False).first.click()
   p.wait_for_function('!!d.active')
  state=p.evaluate(snapshot)
  nav(p,'history')
  cta=p.get_by_role('button',name='Ajouter une activité',exact=True)
  expect(cta).to_be_visible()
  expect(p.locator('[data-stride-journal-activity]')).to_contain_text('Aucune activité')
  cta.click();expect(opened(p)).to_be_visible()
  opened(p).locator('#extminutes').fill('17')
  opened(p).get_by_role('button',name='Annuler').click()
  expect(opened(p)).to_have_count(0)
  expect(cta).to_be_focused()
  assert p.evaluate('externalSportEvents().length')==0 and p.evaluate(snapshot)==state
  nav(p,'journey')
  p.get_by_role('button',name='Activités dans le Journal').click()
  expect(cta).to_be_focused()
  cta.click();add(p,'cycling',31,True)
  expect(opened(p)).to_have_count(0)
  expect(cta).to_be_focused()
  expect(p.locator('[data-stride-journal-activity]')).to_contain_text('Vélo / VTT')
  assert p.evaluate('externalSportEvents().length')==1 and p.evaluate(snapshot)==state
  p.reload(wait_until='domcontentloaded')
  nav(p,'history');expect(p.locator('[data-stride-journal-activity]')).to_contain_text('31 min')
  assert p.evaluate(snapshot)==state
  cut=True
  p.reload(wait_until='domcontentloaded')
  nav(p,'history');expect(cta).to_be_visible()
  cta.click();add(p,'hiking',22)
  assert p.evaluate('externalSportEvents().length')==2 and p.evaluate(snapshot)==state
  p.reload(wait_until='domcontentloaded');nav(p,'history')
  expect(p.locator('[data-stride-journal-activity]')).to_contain_text('22 min')
  assert p.evaluate(snapshot)==state and networkFailed>0
  cut=False
  print('JOURNAL_ACTIVITY',{'landscape':wide,'active':wide,'entries':2,'duplicate':False,'snapshotUnchanged':True,'genuineOriginRefusals':networkFailed},flush=True)
  bctx.close()
 browser.close()

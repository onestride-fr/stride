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
 browser=w.chromium.launch(executable_path=os.environ['CHROME'],args=['--no-sandbox','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
 for wide in [False,True]:
  bctx=browser.new_context(viewport={'width':844 if wide else 390,'height':390 if wide else 844},timezone_id='UTC',has_touch=True)
  p=browser_page(wide);prep(p)
  p.wait_for_function('!!navigator.serviceWorker.controller',timeout=20000)
  if wide:
   nav(p,'home')
   p.get_by_role('button',name='C’est parti',exact=False).first.click()
   p.wait_for_function('!!d.active')
   p.locator('.routeworkhead .routejourneybutton').click()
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
  p.clock.set_fixed_time(t0+timedelta(minutes=5))
  cta.click();add(p,'hiking',22)
  expect(opened(p)).to_have_count(0)
  assert p.evaluate('externalSportEvents().length')==2 and p.evaluate(snapshot)==state
  p.reload(wait_until='domcontentloaded');nav(p,'history')
  expect(p.locator('[data-stride-journal-activity]')).to_contain_text('22 min')
  assert p.evaluate(snapshot)==state and networkFailed>0
  cut=False
  print('JOURNAL_ACTIVITY',{'landscape':wide,'active':wide,'entries':2,'duplicate':False,'snapshotUnchanged':True,'genuineOriginRefusals':networkFailed},flush=True)
  bctx.close()
 # Same-browser two-tab admission witness. Both tabs use native forms.
 bctx=browser.new_context(timezone_id='UTC')
 A=bctx.new_page();prep(A)
 B=bctx.new_page(); B.goto(origin,wait_until='domcontentloaded')
 date(B,0)
 A.clock.set_fixed_time(t0+timedelta(minutes=5))
 nav(A,'history');nav(B,'history')
 A.get_by_role('button',name='Ajouter une activité',exact=True).click()
 B.get_by_role('button',name='Ajouter une activité',exact=True).click()
 add(B,'team',28)
 expect(opened(B)).to_have_count(0)
 assert B.evaluate('externalSportEvents().length')==1
 add(A,'cycling',31)
 expect(opened(A)).to_have_count(0)
 B.reload(wait_until='domcontentloaded');nav(B,'history')
 vals=B.evaluate('externalSportEvents().map(x=>x.type).sort()')
 print('MODERN_MULTI_TAB',{'before':'team','after':vals,'verdict':'HOLD lost outing written in peer tab' if vals==['cycling'] else 'review'},flush=True)
 assert vals==['cycling','team'],vals
 # Another tab writes a non-activity change. A stale save must fail visibly,
 # leave its form open, and not touch the entire stored profile.
 nav(A,'history')
 A.get_by_role('button',name='Ajouter une activité',exact=True).click()
 B.evaluate("d.health.push({date:Date.now(),weight:92});save()")
 stable=B.evaluate("localStorage.getItem(profileKey)")
 add(A,'hiking',20)
 expect(opened(A).get_by_role('alert')).to_contain_text('n’a pas été enregistrée')
 expect(opened(A).locator('#extminutes')).to_have_value('20')
 assert B.evaluate("localStorage.getItem(profileKey)")==stable
 A.reload(wait_until='domcontentloaded');nav(A,'history')
 assert A.evaluate('d.health.at(-1).weight')==92
 # Same timestamp, both forms submitted before the next page reload.
 date(A,0);date(B,0)
 for tab,sport in [(A,'hiking'),(B,'cycling')]:
  tab.get_by_role('button',name='Ajouter une activité',exact=True).click()
  opened(tab).locator('#exttype').select_option(sport)
  opened(tab).locator('#extminutes').fill('23')
  opened(tab).locator('#exteffort').select_option('easy')
 for tab in [A,B]:
  tab.evaluate("document.querySelector('#activitydialog button[onclick=\"saveExternalSport()\"]').click()")
 for tab in [A,B]:expect(opened(tab)).to_have_count(0)
 B.reload(wait_until='domcontentloaded');nav(B,'history')
 ids=B.evaluate('strideActivityView(profiles.current,d).map(x=>x.id)')
 assert len(ids)==len(set(ids))==4
 # Storage error is never reported as a successful save.
 B.get_by_role('button',name='Ajouter une activité',exact=True).click()
 before=B.evaluate("localStorage.getItem(profileKey)")
 B.evaluate("""()=>{const set=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){
  if(k===strideActivityKey(profiles.current))throw new DOMException('QA full','QuotaExceededError');return set.call(this,k,v)}}""")
 add(B,'hiking',24)
 expect(opened(B).get_by_role('alert')).to_contain_text('Enregistrement impossible')
 assert B.evaluate("localStorage.getItem(profileKey)")==before
 assert B.evaluate('strideActivityView(profiles.current,d).length')==4
 print('ACTIVITY_GUARDS',{'uniqueActivities':len(ids),'preservesPeerChange':True,'storageFailureReported':True},flush=True)
 bctx.close()
 # Native legacy r266 tab is loaded first, stays open, and saves after the candidate.
 bctx=browser.new_context(timezone_id='UTC',accept_downloads=True)
 old=bctx.new_page()
 old.on('dialog',lambda dialog:dialog.accept())
 old.goto(origin+'legacy.html',wait_until='domcontentloaded')
 prep(old,first=False)
 old.evaluate('activityDialog()')
 newer=bctx.new_page();newer.goto(origin,wait_until='domcontentloaded');date(newer,0)
 newer.on('dialog',lambda dialog:dialog.accept())
 nav(newer,'history')
 active=newer.evaluate(snapshot)
 newer.get_by_role('button',name='Ajouter une activité',exact=True).click()
 add(newer,'team',28)
 expect(opened(newer)).to_have_count(0)
 add(old,'cycling',25)
 old.wait_for_function("externalSportEvents().some(x=>x.type==='cycling')")
 assert old.evaluate("typeof strideActivityKey")== 'undefined'
 assert newer.evaluate("JSON.parse(localStorage.getItem(profileKey)).items[profiles.current].data.externalSports.map(x=>x.type)")==['cycling']
 newer.reload(wait_until='domcontentloaded');date(newer,0);nav(newer,'history')
 section=newer.locator('[data-stride-journal-activity]')
 expect(section).to_contain_text('28 min')
 expect(section).to_contain_text('25 min')
 assert newer.evaluate(snapshot)==active
 assert newer.evaluate('externalSportEvents().length')==2
 with newer.expect_download() as downloaded:
  newer.evaluate('backup()')
 export=json.loads(Path(downloaded.value.path()).read_text())
 assert sorted(x['type'] for x in export['data']['externalSports'])==['cycling','team']
 # Delete the new entry through its real button, then save again from the unchanged old tab.
 newer.evaluate('activityDialog()')
 eid=newer.evaluate("externalSportEvents().find(x=>x.type==='team').id")
 opened(newer).locator(f'button[onclick="removeExternalSport({eid})"]').click()
 newer.wait_for_function("!externalSportEvents().some(x=>x.type==='team')")
 old.clock.set_fixed_time(t0+timedelta(minutes=5))
 add(old,'hiking',22)
 old.wait_for_function("externalSportEvents().some(x=>x.type==='hiking')")
 newer.reload(wait_until='domcontentloaded');newer.clock.set_fixed_time(t0+timedelta(minutes=5));nav(newer,'history')
 assert newer.evaluate('externalSportEvents().map(x=>x.type).sort()')==['cycling','hiking']
 assert newer.evaluate(snapshot)==active
 print('LEGACY_UPDATE_ACTIVITY',{'legacyCode':True,'bothSurvive':True,'localExportIncludesBoth':True,'deletionSurvivesLegacyWrite':True,'snapshotUnchanged':True},flush=True)
 browser.close()

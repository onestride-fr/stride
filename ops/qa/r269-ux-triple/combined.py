from pathlib import Path
import os,json
os.environ['QA_LEVEL']='regular'
exec(Path('fixture.py').read_text().split('\ntry:\n with sync_playwright()',1)[0])
from playwright.sync_api import expect
def route(p,n):p.locator(f'body > nav button[data-route="{n}"]').tap()
def state(p):return p.evaluate('JSON.stringify([d.program,d.active,d.history,d.strideSessionOrders])')
with sync_playwright() as pw:
 br=pw.chromium.launch(executable_path=os.environ['CHROME'],args=['--no-sandbox','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
 for w,h in [(320,568),(390,844),(667,375)]:
  ctx=br.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True,timezone_id='UTC',service_workers='block')
  p=ctx.new_page();p.set_default_timeout(7000);prep(p)
  p.evaluate("""()=>{
    Object.assign(d.program,{frequency:3,strideWeekdays:[1,3,5],started:+new Date('2026-01-05T12:00:00Z'),weeks:8,total:24,completed:0});
    save();show('home')
  }""")
  route(p,'journey');state0=state(p)
  p.locator('[data-par-week="1"]').tap()
  row=p.locator('button[data-par-slot="3"]');expect(row).to_be_visible()
  card=row.locator('b').text_content().strip();row.tap()
  session=p.locator('#strideUpcomingSession[open]');expect(session).to_have_class(__import__('re').compile('os-session-sheet'))
  expect(session.locator('#osSheetTitle')).to_have_text(card)
  entry=session.locator('[data-consult-kind=preview]:visible').first
  expect(entry).to_be_visible();entry.tap()
  fiche=p.locator('#strideExerciseInfo[open]');expect(fiche).to_be_visible()
  p.screenshot(path=f'screens/composed-fiche-{w}.png')
  p.keyboard.press('Escape');expect(fiche).to_have_count(0)
  expect(session).to_be_visible()
  session.get_by_role('button',name='Retour au parcours',exact=True).tap()
  expect(row).to_be_focused();expect(p.locator('.os-par-week')).to_have_attribute('data-par-selected','1')
  assert state(p)==state0
  print('COMPOSED_AGENDA_SESSION_EXERCISE_BACK',w,h,flush=True)
  ctx.close()

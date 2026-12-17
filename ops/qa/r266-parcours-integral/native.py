import os
os.environ['QA_LEVEL']='regular'
exec(open('fixture.py').read().split('def add_fatigue(page):',1)[0])
from playwright.sync_api import expect
def route(p,n):p.locator('nav button[data-route="'+n+'"]').click()
def fit(p,selector,title):
 print(title,p.locator(selector).evaluate("""e=>({sh:e.scrollHeight,ch:e.clientHeight,sw:e.scrollWidth,cw:e.clientWidth,top:e.getBoundingClientRect().top,bottom:e.getBoundingClientRect().bottom,vh:innerHeight,doc:document.documentElement.scrollHeight,nav:document.querySelector('nav').getBoundingClientRect().top})"""),flush=True)
 if selector.startswith('#stride'):assert p.locator(selector).evaluate("e=>e.scrollHeight<=e.clientHeight+1 && e.scrollWidth<=e.clientWidth+1")
 else:assert p.locator(selector).evaluate("e=>e.getBoundingClientRect().bottom<=(document.querySelector('nav').getBoundingClientRect().top+1)") 
with sync_playwright() as pw:
 br=pw.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/chromium'),args=['--no-sandbox','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
 for width,height in [(320,568),(667,375),(390,844)]:
  ctx=br.new_context(viewport={'width':width,'height':height},timezone_id='UTC',has_touch=True)
  p=ctx.new_page();p.on('pageerror',lambda e:print('PAGE ERROR',e,flush=True));prep(p)
  # Long, dense six-day fixture for navigation layout; the plan and all saved data remain real package objects.
  p.evaluate("""()=>{Object.assign(d.program,{name:'Renforcement musculaire ciblé et progression des performances sur toute la saison de préparation',frequency:6,total:24,weeks:4});show('journey')}""")
  fit(p,'.ux266-journey','today '+str(width));p.screenshot(path='today-%s.png'%width)
  expect(p.get_by_role('button',name='Semaines')).to_be_visible();p.get_by_role('button',name='Semaines').click()
  fit(p,'.ux266-journey','weeks '+str(width));p.screenshot(path='weeks-%s.png'%width)
  p.locator('#strideJourneyWeek').select_option('1')
  expect(p.locator('[data-stride-journey-week-rows] > .journey-step')).to_have_count(6)
  rows=p.locator('[data-stride-journey-week-rows] > .journey-step:not(.ux266-offpage)')
  rows.first.click();dlg=p.locator('#strideUpcomingSession[open]');expect(dlg).to_be_visible()
  fit(p,'#strideUpcomingSession','preview '+str(width));p.screenshot(path='preview-%s.png'%width)
  ex=dlg.locator('[data-stride-route-list] button.stride-exercise-row:visible').first
  expect(ex).to_be_visible();ex.click()
  ficha=p.locator('#strideExerciseInfo[open]')
  expect(ficha.locator('.stride-bike-pilot-front img')).to_be_visible();expect(ficha.locator('.stride-bike-pilot-back img')).to_be_visible()
  fit(p,'#strideExerciseInfo','exercise '+str(width));p.screenshot(path='exercise-%s.png'%width)
  ficha.get_by_role('button',name='Retour à la liste').click()
  dlg.get_by_role('button',name='Retour au parcours').click();expect(p.locator('#strideJourneyWeek')).to_have_value('1')
  ctx.close()

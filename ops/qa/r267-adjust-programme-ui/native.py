from pathlib import Path
from playwright.sync_api import sync_playwright
a=Path(__file__).parent
with sync_playwright() as w:
 b=w.chromium.launch(channel='chrome')
 for width,height,theme,done,active in [(320,568,'green',0,None),(390,844,'purple',13,None),(430,932,'green',13,{'kg':22,'rest':42}),(667,375,'purple',13,None),(568,320,'green',13,{'kg':22})]:
  p=b.new_page(viewport={'width':width,'height':height})
  p.route('**/*', lambda r:r.abort() if not r.request.url.startswith('file:') else r.continue_())
  p.goto(Path('demo2/index.html').resolve().as_uri())
  p.add_style_tag(path=str(a/'adjust.css'));p.add_script_tag(path=str(a/'adjust.js'))
  p.evaluate("""([t,done,active])=>{document.documentElement.dataset.theme=t;window.fixture=Object.freeze({name:'Renforcement du haut du corps et des fessiers',weeks:8,frequency:3,total:24,completed:done,strideWeekdays:[1,3,5]});window.testActive=active;const btn=document.createElement('button');btn.id='qa-open';document.body.prepend(btn);btn.textContent='Ouvrir';btn.onclick=()=>openAdjustQA(fixture,testActive,btn)}""",[theme,done,active])
  snap=p.evaluate("JSON.stringify([fixture,testActive,Object.entries(localStorage)])")
  p.locator('#qa-open').click();d=p.locator('.qa-adjust')
  assert d.locator('select').input_value()=='8' and d.locator('input:checked').input_value()=='3'
  assert d.get_by_role('button',name='Ajuster mon programme',exact=True).is_disabled()
  p.screenshot(path=f'/tmp/ajuster-{width}-{height}-initial.png')
  dims=d.evaluate('(e)=>[e.scrollHeight,e.clientHeight,e.scrollWidth,e.clientWidth]')
  assert dims[0]<=dims[1]+1 and dims[2]<=dims[3]+1,(width,height,dims)
  d.locator('select').select_option('10');d.locator('input[value="4"] + span').click()
  assert d.locator('.weeks').inner_text()=='8 → 10' and d.locator('.sessions').inner_text()=='3 → 4'
  assert '3 jours déclarés' in d.locator('.note').inner_text()
  if done:
   d.locator('select').select_option('4');assert 'Semaine 5 déjà atteinte' in d.locator('.note').inner_text()
  assert d.evaluate('(e)=>e.scrollHeight<=e.clientHeight+1 && e.scrollWidth<=e.clientWidth+1')
  p.screenshot(path=f'/tmp/ajuster-{width}-{height}.png')
  d.get_by_role('button',name='Annuler et revenir').click()
  assert p.evaluate("JSON.stringify([fixture,testActive,Object.entries(localStorage)])")==snap
  assert p.evaluate("document.activeElement.id")=='qa-open'
  p.close()
 b.close()

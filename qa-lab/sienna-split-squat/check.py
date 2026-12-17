from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from shutil import which
import json
from playwright.sync_api import sync_playwright,expect
root=Path(__file__).resolve().parents[2]
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
srv=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=str(root)))
Thread(target=srv.serve_forever,daemon=True).start()
uri=f'http://127.0.0.1:{srv.server_port}'
key='stride-lab-image-reviews-v1'
reviews={'amber-f:split-squat:r1':{'status':'fix','note':'fixture QA','at':'2026-12-17T00:00:00Z'},'sapphire-f:stepup:r4':{'status':'ok','note':'fixture QA','at':'2026-12-17T00:00:00Z'}}
target=['amber-f-split-squat-r2.webp']*2+['amber-f-split-squat-below-b-r2.webp','amber-f-split-squat-above-b-r2.webp']
def open_move(p,avatar,move):
 p.goto(uri+'/animation-lab/?atelier=images',wait_until='domcontentloaded')
 expect(p.locator('#lab-tab-images')).to_have_attribute('aria-selected','true')
 p.get_by_role('button',name='Choisir',exact=True).click()
 p.locator('[data-pick=avatar]').select_option(avatar)
 p.locator('[data-pick=move]').select_option(move)
 p.get_by_role('button',name='Voir l’exercice',exact=True).click()
 return p.locator('[data-part=detail]')
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=which('google-chrome'),args=['--no-sandbox','--disable-dev-shm-usage'])
 for w,h in [(390,844),(844,390)]:
  c=browser.new_context(viewport={'width':w,'height':h},service_workers='block',is_mobile=True,has_touch=True)
  c.route('**/*',lambda r:r.continue_() if r.request.url.startswith(uri+'/') else r.abort())
  p=c.new_page();urls=[]
  p.on('request',lambda request:urls.append(request.url));p.goto(uri+'/animation-lab/')
  p.evaluate('([k,v])=>localStorage.setItem(k,JSON.stringify(v))',[key,reviews])
  hst=open_move(p,'amber-f','split-squat');p.clock.install()
  expect(hst.locator('small[data-action]')).to_have_text('À vérifier')
  frame=hst.locator('.img-review-frame')
  pane=frame.locator('[data-exercise-pose][display=inline]')
  button=hst.get_by_role('button',name='Lire les deux côtés du squat bulgare')
  button.evaluate('(b)=>b.click()')
  for i in [0,1,0,3,2,3,0]:
   expect(pane).to_have_attribute('data-exercise-pose',str(i))
   src=pane.locator('image').first.get_attribute('href')
   assert src.endswith('/'+target[i]),src
   dims=p.evaluate("async s=>{const im=new Image();im.src=s;await im.decode();return [im.naturalWidth,im.naturalHeight]}",src)
   assert dims==([1536,768] if i<=1 else [768,768]),dims
   p.clock.run_for(1000)
  expect(pane).to_have_attribute('data-exercise-pose','1')
  button.evaluate('(b)=>b.click()');p.clock.run_for(3000)
  expect(button).to_have_attribute('aria-pressed','false')
  expect(pane).to_have_attribute('data-exercise-pose','1')
  frame.press('Enter');expect(pane).to_have_attribute('data-exercise-pose','0')
  hst.get_by_role('button',name='Comparer',exact=True).evaluate('(b)=>b.click()')
  assert pane.count()==4
  indices=pane.evaluate_all("(ns)=>ns.map(n=>[Number(n.dataset.exercisePose),Number(n.getAttribute('transform').match(/-?[0-9.]+/)[0])]).sort((a,b)=>a[1]-b[1]).map(n=>n[0])")
  assert indices==[0,1,3,2],indices
  # Viewer detail uses one visible enlarged presentation plus comparison; no native fullscreen control exists.
  step=open_move(p,'sapphire-f','stepup')
  p.locator('.img-review-frame').wait_for()
  expect(step.get_by_role('button',name='Lire la montée et la descente des deux côtés, depuis le sol')).to_be_visible()
  step.get_by_role('button',name='Départ au sol',exact=True).evaluate('(b)=>b.click()')
  f=step.locator('.img-review-frame');step_pane=f.locator('[data-exercise-pose][display=inline]')
  for i in [0,1,2,1,0,3,2,3]:
   expect(step_pane).to_have_attribute('data-exercise-pose',str(i));f.press('Enter')
  bike=open_move(p,'amber-f','bike')
  f=bike.locator('.img-review-frame')
  assert bike.get_by_role('button',name='Boucle',exact=True).count()==0
  assert f.locator('[data-exercise-pose][display=inline]').count()==1
  f.press('Enter')
  assert f.locator('[data-exercise-pose][display=inline]').count()==1
  assert any('/lab-shell.js?v=1.92.328-sienna-split-squat-r2' in u for u in urls),urls
  assert any('/exercise-images/review.js?v=1.92.327-sienna-split-squat-r2' in u for u in urls),urls
  assert p.evaluate('(k)=>JSON.parse(localStorage.getItem(k))',key)==reviews
  print('PASS',w,h,'four poses, loop, pause, enlarged detail, comparison, step-up, fixed bike, unchanged fake reviews',flush=True)
  c.close()
 browser.close()
srv.shutdown()

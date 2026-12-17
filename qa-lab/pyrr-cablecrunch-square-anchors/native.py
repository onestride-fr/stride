from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from shutil import which
from playwright.sync_api import sync_playwright,expect
import os,json
here=Path.cwd()
key='stride-lab-image-reviews-v1'
r1={'ruby-h:cablecrunch:r1':{'status':'fix','note':'fixture synthétique, jamais synchronisée','at':'2026-12-17T19:00:00Z'}}
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*_): pass
srv=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=str(here)))
Thread(target=srv.serve_forever,daemon=True).start()
uri=f'http://127.0.0.1:{srv.server_port}'
revised=os.environ.get('PYRR_R2')=='1'
legacy='ruby-h-cablecrunch-r1.webp'
expected=['ruby-h-cablecrunch-finish-r2.webp' if revised else legacy]
try:
 with sync_playwright() as pw:
  br=pw.chromium.launch(executable_path=next((x for x in map(which,['google-chrome','google-chrome-stable','chromium']) if x),None),args=['--no-sandbox','--disable-dev-shm-usage'])
  for w,h in [(390,844),(844,390)]:
   cx=br.new_context(viewport={'width':w,'height':h},service_workers='block',is_mobile=True,has_touch=True)
   cx.route('**/*',lambda route:route.continue_() if route.request.url.startswith(uri+'/') else route.abort())
   p=cx.new_page()
   p.goto(uri+'/',wait_until='domcontentloaded')
   p.evaluate('([k,v])=>localStorage.setItem(k,JSON.stringify(v))',[key,r1])
   p.goto(uri+'/animation-lab/?atelier=images',wait_until='domcontentloaded')
   p.get_by_role('button',name='Choisir',exact=True).click()
   p.locator('[data-pick=avatar]').select_option('ruby-h')
   p.locator('[data-pick=move]').select_option('cablecrunch')
   p.get_by_role('button',name='Voir l’exercice',exact=True).click()
   host=p.locator('[data-part=detail]')
   expect(host.locator('h3')).to_contain_text('Crunch')
   expect(host.locator('small[data-action]')).to_have_text('À vérifier' if revised else 'À reprendre')
   f=host.locator('.img-review-frame')
   pane=f.locator('[data-exercise-pose][display=inline]')
   host.get_by_role('button',name='Avant',exact=True).evaluate('(b)=>b.click()')
   expect(pane).to_have_attribute('data-exercise-pose','0')
   assert pane.locator('image').first.get_attribute('href').endswith('/'+legacy)
   f.press('Enter')
   expect(pane).to_have_attribute('data-exercise-pose','1')
   src=pane.locator('image').first.get_attribute('href')
   assert src.endswith('/'+expected[0]),src
   dims=p.evaluate("async s=>{const i=new Image();i.src=s;await i.decode();return [i.naturalWidth,i.naturalHeight]}",src)
   assert dims==([768,768] if revised else [1536,768]),dims
   host.get_by_role('button',name='Comparer',exact=True).evaluate('(b)=>b.click()')
   assert pane.count()==2
   assert p.evaluate('(k)=>JSON.parse(localStorage.getItem(k))',key)==r1
   print('QA stock' if not revised else 'QA candidate',w,h,'real Lab route, two poses, compare and unchanged synthetic historic review')
   cx.close()
  br.close()
finally:srv.shutdown()

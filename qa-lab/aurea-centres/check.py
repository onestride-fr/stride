import hashlib, json, shutil, subprocess
from pathlib import Path
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from threading import Thread
from playwright.sync_api import sync_playwright,expect
root=Path.cwd()
assets=root/'animation-lab/exercise-images'
raw=subprocess.check_output(['git','show','96bcd2fb14a061f3a663f0cea20ad2430ee374f4:animation-lab/exercise-images/review.js'])
(assets/'review-old-qa.js').write_bytes(raw)
canonical=(assets/'review.js').read_text()
orig=raw.decode()
assert sum(a!=b for a,b in zip(orig.splitlines(),canonical.splitlines()))==2
moves={'reverse-lunge':([1,0,2],[0,1,0,2]),'split-squat':([0,1,3,2],[3,1,3,2]),'stepup':([0,1,2],[1,0,1,2])}
ids=['gold-f:'+m for m in moves]
record={i+':r1':{'status':'fix','note':'avis fictif '+i} for i in ids}
key='stride-lab-image-reviews-v1'
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*args): pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
uri=f'http://127.0.0.1:{server.server_port}'
url=uri+'/animation-lab/'
chrome=next((x for x in map(shutil.which,['google-chrome','google-chrome-stable','chromium','chromium-browser']) if x),None)
assert chrome,'No preinstalled Chromium'
with sync_playwright() as pw:
 br=pw.chromium.launch(executable_path=chrome,args=['--no-sandbox','--disable-dev-shm-usage'])
 print('Browser Chromium',br.version)
 for w,h in [(390,844),(844,390)]:
  c=br.new_context(viewport={'width':w,'height':h},service_workers='block',is_mobile=True,has_touch=True)
  c.route('**/*',lambda route: route.continue_() if route.request.url.startswith(uri+'/') else route.abort())
  pg=c.new_page();pg.bring_to_front();pg.clock.install();pg.goto(url,wait_until='domcontentloaded')
  pg.evaluate('([k,v])=>localStorage.setItem(k,JSON.stringify(v))',[key,record])
  for move,(order,cycle) in moves.items():
   pg.evaluate("""async m=>{for(const id of ['previous-qa','target-qa'])document.getElementById(id)?.remove();const base=await import('./exercise-images/review-old-qa.js');const revised=await import('./exercise-images/review.js');for(const [id,mod] of [['previous-qa',base],['target-qa',revised]]){const el=document.createElement('section');el.id=id;el.style.cssText=id==='target-qa'?'position:fixed;top:0;left:0;z-index:9999;overflow:auto;max-height:100vh;width:100vw':'display:none';document.body.appendChild(el);mod.mount(el).open({avatar:'gold-f',id:m});}}""",move)
   old=pg.locator('#previous-qa'); host=pg.locator('#target-qa')
   expect(old.locator('[data-part=detail] small[data-action]')).to_have_text('À reprendre')
   expect(host.locator('[data-part=detail] small[data-action]')).to_have_text('À reprendre' if move=='stepup' else 'À vérifier')
   host.get_by_role('button',name='Comparer',exact=True).evaluate('(b)=>b.click()')
   assert host.locator('[data-exercise-pose][display=inline]').count()==len(order)
   for place,i in enumerate(order):
    pose=host.locator(f'[data-exercise-pose="{i}"]')
    assert pose.get_attribute('transform')==f'translate({place*768} 0)'
    img=pose.locator('image').first.get_attribute('href')
    assert old.locator(f'[data-exercise-pose="{i}"]').locator('image').first.get_attribute('href')==img
    assert pg.evaluate('async src=>{const i=new Image();i.src=src;await i.decode();return i.naturalWidth>0}',img)
   loop=host.get_by_role('button',name='Lire la boucle des deux côtés avec retour au centre')
   loop.evaluate('(b)=>b.click()')
   for step,i in enumerate(cycle):
    if step: pg.clock.run_for(1001)
    expect(host.locator('[data-exercise-pose][display=inline]')).to_have_attribute('data-exercise-pose',str(i),timeout=1700)
   loop.evaluate('(b)=>b.click()')
   assert pg.evaluate('(k)=>JSON.parse(localStorage.getItem(k))',key)==record
   print(f'PASS {w}x{h} {move}: compare {order} loop {cycle}; images et avis témoins intacts')
  c.close()
 br.close()

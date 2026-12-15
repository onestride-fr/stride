import hashlib, json, shutil, subprocess
from pathlib import Path
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from threading import Thread
from playwright.sync_api import sync_playwright,expect
root=Path.cwd()
assets=root/'animation-lab/exercise-images'
raw=subprocess.check_output(['git','show','e9dcc47a38d5a3d21c04c167baa88b5d2041290e:animation-lab/exercise-images/review.js'])
(assets/'review-old-qa.js').write_bytes(raw)
canonical=(assets/'review.js').read_text()
orig=raw.decode()
assert sum(a!=b for a,b in zip(orig.splitlines(),canonical.splitlines()))==3
moves=['bird','strideCorePlay-2']
ids=['gold-f:'+m for m in moves]+['rose-f:split-squat']
record={ids[0]+':r1':{'status':'fix','note':'fictif un'},ids[1]+':r1':{'status':'fix','note':'fictif deux'},ids[2]+':r1':{'status':'ok','note':'fictif trois'}}
key='stride-lab-image-reviews-v1'
target='gold-f-bird-opposite-r2.webp'
assert hashlib.sha256((assets/target).read_bytes()).hexdigest()=='28927507cc39de11e52ea7a50c7ba69f0e0036429dcafe62db5250d3ba835922'
assert hashlib.sha256((assets/'gold-f-bird-r1.webp').read_bytes()).digest()==hashlib.sha256((assets/'gold-f-strideCorePlay-2-r1.webp').read_bytes()).digest()
assert (assets/'gold-f-bird-opposite-r1.webp').is_file()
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
  for avatar,movement in [('gold-f',m) for m in moves]+[('rose-f','split-squat')]:
   pg.evaluate("""async ([avatar,m])=>{for(const id of ['previous-qa','target-qa'])document.getElementById(id)?.remove();const base=await import('./exercise-images/review-old-qa.js');const revised=await import('./exercise-images/review.js');for(const [id,mod] of [['previous-qa',base],['target-qa',revised]]){const el=document.createElement('section');el.id=id;el.style.cssText=id==='target-qa'?'position:fixed;top:0;left:0;z-index:9999;overflow:auto;max-height:100vh;width:100vw':'display:none';document.body.appendChild(el);mod.mount(el).open({avatar,id:m});}}""",[avatar,movement])
   old=pg.locator('#previous-qa'); host=pg.locator('#target-qa')
   if avatar=='gold-f':
    expect(old.locator('[data-part=detail] small[data-action]')).to_have_text('À reprendre')
    expect(host.locator('[data-part=detail] small[data-action]')).to_have_text('À vérifier')
    for label,index,expected in [('Centre',0,'gold-f-'+movement+'-r1.webp'),('Côté A',1,'gold-f-'+movement+'-r1.webp'),('Côté B',2,target),('Comparer',None,None)]:
     host.get_by_role('button',name=label,exact=True).evaluate('(b)=>b.click()')
     visible=host.locator('[data-exercise-pose][display=inline]')
     assert visible.count()==(3 if index is None else 1)
     if index is not None:
      assert visible.get_attribute('data-exercise-pose')==str(index)
      img=visible.locator('image').first.get_attribute('href')
      assert img.endswith('/'+expected),img
      assert pg.evaluate("""async src=>{const i=new Image();i.src=src;await i.decode();return i.naturalWidth===768||i.naturalWidth===1536}""",img)
    loop=host.get_by_role('button',name='Lire la boucle des deux côtés avec retour au centre')
    loop.evaluate('(b)=>b.click()')
    for step,i in enumerate(['0','1','0','2']):
     if step: pg.clock.run_for(1001)
     print('loop',movement,step,loop.get_attribute('aria-pressed'),'document hidden',pg.evaluate('document.hidden'),flush=True)
     expect(host.locator('[data-exercise-pose][display=inline]')).to_have_attribute('data-exercise-pose',i,timeout=1700)
    loop.evaluate('(b)=>b.click()')
   else:
    expect(old.locator('[data-part=detail] small[data-action]')).to_have_attribute('data-action','ok')
    expect(host.locator('[data-part=detail] small[data-action]')).to_have_attribute('data-action','ok')
    assert old.get_by_role('button',name='Départ côté A',exact=True,include_hidden=True).count()==1
    assert host.get_by_role('button',name='Départ côté B',exact=True).count()==1
    host.get_by_role('button',name='Comparer',exact=True).evaluate('(b)=>b.click()')
    assert host.locator('[data-exercise-pose][display=inline]').count()==4
    for i,x in [(1,0),(3,768),(0,1536),(2,2304)]:
     pose=host.locator(f'[data-exercise-pose="{i}"]')
     assert pose.get_attribute('transform')==f'translate({x} 0)'
     img=pose.locator('image').first.get_attribute('href')
     assert pg.evaluate('async src=>{const i=new Image();i.src=src;await i.decode();return i.naturalWidth>0}',img)
    print('Rosélia compare: A, Centre, Départ B, B')
   assert pg.evaluate('(k)=>JSON.parse(localStorage.getItem(k))',key)==record
   print(f'PASS {w}x{h} {avatar}:{movement} records preserved')
  assert hashlib.sha256(c.request.get(url+'exercise-images/'+target).body()).hexdigest()=='28927507cc39de11e52ea7a50c7ba69f0e0036429dcafe62db5250d3ba835922'
  c.close()
 br.close()

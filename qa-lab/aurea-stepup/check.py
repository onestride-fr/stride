import hashlib, json, shutil, subprocess
from pathlib import Path
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from threading import Thread
from playwright.sync_api import sync_playwright,expect
root=Path.cwd()
assets=root/'animation-lab/exercise-images'
raw=(assets/'review.js').read_text()
key='gold-f:stepup'
old=subprocess.check_output(['git','show','01c3a32362e1ec37c3f541de10bf3c0c54dfff82:animation-lab/exercise-images/review.js'],text=True)
def variant(source):
 line=next(l for l in source.splitlines() if f"'{key}':" in l)
 return json.loads(line.split("':",1)[1].rstrip(','))
entry=variant(raw)
before=variant(old)
assert before['rev']==1 and before['centreSource']==1 and entry['columns']==2 and entry['rev']==2
assert sum(a!=b for a,b in zip(raw.splitlines(),old.splitlines()))==1
assert before['file']==entry['file'] and before['oppositeFile']==entry['oppositeFile']
assert len(raw.splitlines())==len(old.splitlines())
assert 'content="1.92.303"' in (assets.parent/'index.html').read_text()
assert 'review.js?v=1.92.303' in (assets.parent/'lab-shell.js').read_text()
assert hashlib.sha256((assets/entry['centreFile']).read_bytes()).hexdigest()=='a3b431d3e784a03e129adc082e3e1db0a4aff1c7feced259000ac3079bc977a6'
(assets/'review-step-previous-qa.js').write_text(old)
record={key+':r1':{'status':'fix','note':'avis fictif ancien'}}
storekey='stride-lab-image-reviews-v1'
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
  pg.evaluate('([k,v])=>localStorage.setItem(k,JSON.stringify(v))',[storekey,record])
  pg.evaluate("""async()=>{const base=await import('./exercise-images/review-step-previous-qa.js');const revised=await import('./exercise-images/review.js?v=1.92.303');for(const [id,mod] of [['previous-qa',base],['target-qa',revised]]){const el=document.createElement('section');el.id=id;el.style.cssText=id==='target-qa'?'position:fixed;top:0;left:0;z-index:9999;overflow:auto;max-height:100vh;width:100vw':'display:none';document.body.appendChild(el);mod.mount(el).open({avatar:'gold-f',id:'stepup'});}}""")
  old=pg.locator('#previous-qa'); host=pg.locator('#target-qa')
  expect(old.locator('[data-part=detail] small[data-action]')).to_have_text('À reprendre')
  expect(host.locator('[data-part=detail] small[data-action]')).to_have_text('À vérifier')
  expect(host.locator('[data-exercise-pose][display=inline]')).to_have_attribute('data-exercise-pose','3')
  for name,i,src in [('Départ au sol',3,entry['centreFile']),('Appui côté A',0,before['file']),('Debout sur la marche',1,before['file']),('Appui côté B',2,before['oppositeFile'])]:
   host.get_by_role('button',name=name,exact=True).evaluate('(b)=>b.click()')
   p=host.locator('[data-exercise-pose][display=inline]')
   assert p.get_attribute('data-exercise-pose')==str(i)
   img=p.locator('image').first.get_attribute('href')
   assert img.endswith('/'+src),img
   assert pg.evaluate('async src=>{const i=new Image();i.src=src;await i.decode();return i.naturalWidth>0}',img)
  host.get_by_role('button',name='Comparer',exact=True).evaluate('(b)=>b.click()')
  for j,i in enumerate([3,0,1,2]):
   p=host.locator(f'[data-exercise-pose="{i}"][display=inline]')
   assert p.get_attribute('transform')==f'translate({j*768} 0)'
  loop=host.get_by_role('button',name='Lire la montée et la descente des deux côtés, depuis le sol')
  loop.evaluate('(b)=>b.click()')
  for tick,i in enumerate(entry['playSequence']):
   if tick: pg.clock.run_for(1001)
   expect(host.locator('[data-exercise-pose][display=inline]')).to_have_attribute('data-exercise-pose',str(i),timeout=1700)
  loop.evaluate('(b)=>b.click()')
  assert pg.evaluate('(k)=>JSON.parse(localStorage.getItem(k))',storekey)==record
  for f in (entry['file'],entry['oppositeFile'],entry['centreFile']):
   assert hashlib.sha256(c.request.get(url+'exercise-images/'+f).body()).digest()==hashlib.sha256((assets/f).read_bytes()).digest()
  print(f'PASS {w}x{h}: départ au sol, A, sommet, B, lecture entière; avis r1 fictif préservé; r2 à vérifier')
  c.close()
 br.close()

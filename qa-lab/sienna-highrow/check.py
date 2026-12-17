from PIL import Image, ImageChops
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from shutil import which
from playwright.sync_api import sync_playwright,expect
here=Path(__file__).resolve().parents[2]
assets=here/'animation-lab'/'exercise-images'
a=Image.open(assets/'amber-f-highrow-r1.webp').convert('RGB')
b=Image.open(assets/'amber-f-highrow-r2.webp').convert('RGB')
assert a.size==b.size==(1536,768)
assert not ImageChops.difference(a.crop((0,0,768,768)),b.crop((0,0,768,768))).getbbox()
assert ImageChops.difference(a.crop((768,0,1536,768)),b.crop((768,0,1536,768))).getbbox()
files={'amber-f':(2,'À vérifier','amber-f-highrow-r2.webp',1536,768,None,None,[0,1])}
fixtures={'amber-f:highrow:r1':{'status':'fix','note':'fixture synthétique','at':'2026-12-16T22:00:00Z'}}
key='stride-lab-image-reviews-v1'
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*_): pass
srv=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=str(here)))
Thread(target=srv.serve_forever,daemon=True).start()
uri=f'http://127.0.0.1:{srv.server_port}'
try:
 with sync_playwright() as pw:
  br=pw.chromium.launch(executable_path=next((x for x in map(which,['google-chrome','google-chrome-stable','chromium']) if x),None),args=['--no-sandbox','--disable-dev-shm-usage'])
  print('Chromium',br.version,flush=True)
  for w,h in [(390,844),(844,390)]:
   cx=br.new_context(viewport={'width':w,'height':h},service_workers='block',is_mobile=True,has_touch=True)
   cx.route('**/*',lambda route:route.continue_() if route.request.url.startswith(uri+'/') else route.abort())
   p=cx.new_page()
   urls=[]
   p.on('request',lambda request: urls.append(request.url))
   p.goto(uri+'/',wait_until='domcontentloaded')
   p.evaluate('([k,v])=>localStorage.setItem(k,JSON.stringify(v))',[key,fixtures])
   for char,(_,status,sprite,w_img,h_img,opp,floor,seq) in files.items():
    p.goto(uri+'/animation-lab/?atelier=images',wait_until='domcontentloaded')
    expect(p.locator('#lab-tab-images')).to_have_attribute('aria-selected','true')
    p.get_by_role('button',name='Choisir',exact=True).click()
    p.locator('[data-pick=avatar]').select_option(char)
    p.locator('[data-pick=move]').select_option('highrow')
    p.get_by_role('button',name='Voir l’exercice',exact=True).click()
    host=p.locator('[data-part=detail]')
    expect(host.locator('h3')).to_be_visible()
    expect(host.locator('small[data-action]')).to_have_text(status)
    frame=host.locator('.img-review-frame')
    pane=frame.locator('[data-exercise-pose][display=inline]')
    count=2
    for i in seq+[seq[0]]:
     expect(pane).to_have_attribute('data-exercise-pose',str(i))
     src=pane.locator('image').first.get_attribute('href')
     assert src.endswith('/'+([sprite]*count+[opp]+([floor] if floor else []))[i]),src
     dims=p.evaluate("async s=>{const i=new Image();i.src=s;await i.decode();return [i.naturalWidth,i.naturalHeight]}",src)
     if i<count: assert dims==[w_img,h_img],dims
     else: assert dims[0]==dims[1] and dims[0]>=700,dims
     frame.press('Enter')
    host.get_by_role('button',name='Comparer',exact=True).evaluate('(b)=>b.click()')
    assert pane.count()==2
    shown=pane.evaluate_all("(ns)=>ns.map(n=>[Number(n.dataset.exercisePose),Number(n.getAttribute('transform').match(/-?[0-9.]+/)[0])]).sort((a,b)=>a[1]-b[1]).map(n=>n[0])")
    assert shown==[0,1],shown
    assert any('/lab-shell.js?v=1.92.328-sienna-highrow-r2' in u for u in urls),urls
    assert any('/exercise-images/review.js?v=1.92.327-sienna-highrow-r2' in u for u in urls),urls
    assert p.evaluate('(k)=>JSON.parse(localStorage.getItem(k))',key)==fixtures
    print('PASS',w,h,char,'keyboard states, decode, 2 aligned comparison poses, reviews untouched',flush=True)
   cx.close()
  br.close()
finally: srv.shutdown()

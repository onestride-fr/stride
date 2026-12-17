import os
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from shutil import which
from playwright.sync_api import sync_playwright,expect
here=Path(__file__).resolve().parents[2]
candidate=os.environ.get('BALTAN_R3')=='1'
baltan=(3,'À vérifier','amber-h-stepup-side-r3.webp',2304,768,'amber-h-stepup-side-opposite-r3.webp',None,[0,1,2,1,0,3,2,3]) if candidate else (2,'À reprendre','amber-h-stepup-r1.webp',1448,724,'amber-h-stepup-opposite-r1.webp','amber-h-stepup-floor-r2.webp',[3,0,1,0,3,2,1,2])
files={
 'amber-h':baltan,
 'emerald-h':(10,'Validé','emerald-stepup-r10.webp',2661,887,'emerald-h-stepup-opposite-r8.webp',None,[0,1,2,1,0,3,2,3]),
 'sapphire-f':(4,'Validé','sapphire-f-stepup-r4.webp',2304,768,'sapphire-f-stepup-opposite-r4.webp',None,[0,1,2,1,0,3,2,3]),
}
fixtures={f'{name}:stepup:r{2 if name=="amber-h" else a[0]}':{'status':'fix' if name=='amber-h' else 'ok','note':'fixture synthétique, jamais synchronisée','at':'2026-12-17T19:00:00Z'} for name,a in files.items()}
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
   fetched={}
   p.on('response', lambda response: fetched.update({response.url:response.status}))
   p.goto(uri+'/',wait_until='domcontentloaded')
   p.evaluate('([k,v])=>localStorage.setItem(k,JSON.stringify(v))',[key,fixtures])
   for char,(_,status,sprite,w_img,h_img,opp,floor,seq) in files.items():
    fetched.clear()
    p.goto(uri+'/animation-lab/?atelier=images',wait_until='domcontentloaded')
    expect(p.locator('#lab-tab-images')).to_have_attribute('aria-selected','true')
    ver='1.92.330' if candidate else '1.92.329'
    expect(p.locator('meta[name=application-version]')).to_have_attribute('content',ver)
    expect(p.locator('#labVersion')).to_have_text('Lab V'+ver)
    expected_suffix='1.92.330-baltan-stepup-side-r3' if candidate else '1.92.329-pyrr-stepup-r2'
    p.get_by_role('button',name='Choisir',exact=True).click()
    for key_path in ('lab-shell.js','exercise-images/review.js'):
     url=uri+'/animation-lab/'+key_path+'?v='+expected_suffix
     assert fetched.get(url)==200,(url,fetched)
    p.locator('[data-pick=avatar]').select_option(char)
    p.locator('[data-pick=move]').select_option('stepup')
    p.get_by_role('button',name='Voir l’exercice',exact=True).click()
    host=p.locator('[data-part=detail]')
    expect(host.locator('h3')).to_contain_text('Montée sur box basse')
    expect(host.locator('small[data-action]')).to_have_text(status)
    frame=host.locator('.img-review-frame')
    pane=frame.locator('[data-exercise-pose][display=inline]')
    legacy=char=='amber-h' and not candidate
    first='Départ au sol'
    host.get_by_role('button',name=first,exact=True).evaluate('(b)=>b.click()')
    count=2 if legacy else 3
    if char=='amber-h':
     p.clock.install()
     button=host.get_by_text('Boucle',exact=True)
     button.evaluate('(b)=>b.click()')
     for z in seq+[seq[0]]:
      expect(pane).to_have_attribute('data-exercise-pose',str(z))
      p.clock.run_for(1000)
     button.evaluate('(b)=>b.click()')
     paused=pane.get_attribute('data-exercise-pose')
     p.clock.run_for(3000)
     expect(button).to_have_attribute('aria-pressed','false')
     expect(pane).to_have_attribute('data-exercise-pose',paused)
     host.get_by_role('button',name=first,exact=True).evaluate('(b)=>b.click()')
    for i in seq+[seq[0]]:
     expect(pane).to_have_attribute('data-exercise-pose',str(i))
     src=pane.locator('image').first.get_attribute('href')
     assert src.endswith('/'+([sprite]*count+[opp]+([floor] if floor else []))[i]),src
     dims=p.evaluate("async s=>{const i=new Image();i.src=s;await i.decode();return [i.naturalWidth,i.naturalHeight]}",src)
     if i<count: assert dims==[w_img,h_img],dims
     else: assert dims[0]==dims[1] and dims[0]>=700,dims
     frame.press('Enter')
    host.get_by_role('button',name='Comparer',exact=True).evaluate('(b)=>b.click()')
    assert pane.count()==4
    shown=pane.evaluate_all("(ns)=>ns.map(n=>[Number(n.dataset.exercisePose),Number(n.getAttribute('transform').match(/-?[0-9.]+/)[0])]).sort((a,b)=>a[1]-b[1]).map(n=>n[0])")
    assert shown==([3,0,1,2] if legacy else [0,1,2,3]),shown
    assert p.evaluate('(k)=>JSON.parse(localStorage.getItem(k))',key)==fixtures
    print('PASS',w,h,char,'keyboard, decode, stable comparison order, reviews untouched',flush=True)
   cx.close()
  br.close()
finally: srv.shutdown()

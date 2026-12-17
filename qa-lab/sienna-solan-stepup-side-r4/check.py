import os
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from shutil import which
from playwright.sync_api import sync_playwright,expect
here=Path(__file__).resolve().parents[2]
candidate=os.environ.get('POSE_R4')=='1'
altered={'amber-f','gold-h'}
steps=[0,1,2,1,0,3,2,3]
ready=lambda char:(4,'À vérifier',char+'-stepup-side-r4.webp',2304,768,char+'-stepup-side-opposite-r4.webp',None,steps)
files={
 'amber-f':ready('amber-f') if candidate else (3,'À reprendre','amber-f-stepup-r2.webp',1448,724,'amber-f-stepup-opposite-r2.webp','amber-f-stepup-floor-r3.webp',[3,1,0,1,3,2,0,2]),
 'gold-h':(3,'À reprendre','gold-h-stepup-r2.webp',1440,720,'gold-h-stepup-opposite-r2.webp','gold-h-stepup-floor-r3.webp',[3,0,1,0,3,2,1,2]),
 'amber-h':(3,'Validé','amber-h-stepup-side-r3.webp',2304,768,'amber-h-stepup-side-opposite-r3.webp',None,steps),
 'emerald-h':(10,'Validé','emerald-stepup-r10.webp',2661,887,'emerald-h-stepup-opposite-r8.webp',None,steps),
}
fixtures={f'{name}:stepup:r{3 if name in altered else a[0]}':{'status':'fix' if name in altered else 'ok','note':'fixture synthétique, jamais synchronisée','at':'2026-12-17T19:00:00Z'} for name,a in files.items()}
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
    ver='1.92.331' if candidate else '1.92.330'
    expect(p.locator('meta[name=application-version]')).to_have_attribute('content',ver)
    expect(p.locator('#labVersion')).to_have_text('Lab V'+ver)
    expected_suffix='1.92.331-sienna-stepup-side-r4' if candidate else '1.92.330-baltan-stepup-side-r3'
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
    legacy=char=='gold-h' or (char=='amber-f' and not candidate)
    first='Départ au sol'
    host.get_by_role('button',name=first,exact=True).evaluate('(b)=>b.click()')
    count=2 if legacy else 3
    if char in altered:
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
    assert shown==(([3,1,0,2] if char=='amber-f' else [3,0,1,2]) if legacy else [0,1,2,3]),shown
    assert p.evaluate('(k)=>JSON.parse(localStorage.getItem(k))',key)==fixtures
    Path('qa-screens').mkdir(exist_ok=True)
    host.screenshot(path=f'qa-screens/{char}-{w}x{h}.png',animations='disabled')
    print('PASS',w,h,char,'keyboard, decode, stable comparison order, reviews untouched',flush=True)
   cx.close()
  br.close()
finally: srv.shutdown()

from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from hashlib import sha256
from shutil import which
from playwright.sync_api import sync_playwright,expect
here=Path(__file__).resolve().parent
key='stride-lab-image-reviews-v1'
record={'gold-f:reverse-lunge:r2':{'status':'fix','note':'Avis fictif, test isolé','at':'2026-12-16T18:00:00.000Z'},'gold-f:stepup:r2':{'status':'ok','note':'Témoin fictif','at':'2026-12-16T18:00:00.000Z'}}
old='gold-f-reverse-lunge-r1.webp'
new='gold-f-reverse-lunge-r3.webp'
opposite='gold-f-reverse-lunge-opposite-r1.webp'
checks={old:'f21cf4014315ee848458c730344942981ce387a119dcd696e60b07051c8bf8f2',new:'080a153fd08ff9ce4014e9d5fdbc887f8b5f73783ee224833eb6acad837f5731',opposite:'e636c8a0312895f1ba413a02881f6260424fad061ff92c054b9d622c3b94078c'}
for e in ('original','revised'):
 for f in [old,opposite]+([new] if e=='revised' else []):
  p=here/e/'animation-lab'/'exercise-images'/f
  assert sha256(p.read_bytes()).hexdigest()==checks[f]
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*args): pass
serv=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=str(here)))
Thread(target=serv.serve_forever,daemon=True).start()
uri=f'http://127.0.0.1:{serv.server_port}'
try:
 with sync_playwright() as pw:
  br=pw.chromium.launch(executable_path=next((x for x in map(which,['google-chrome','google-chrome-stable','chromium']) if x),None),args=['--no-sandbox','--disable-dev-shm-usage'])
  print('Chromium',br.version,flush=True)
  for w,h in [(390,844),(844,390)]:
   cx=br.new_context(viewport={'width':w,'height':h},service_workers='block',is_mobile=True,has_touch=True)
   cx.route('**/*',lambda route:route.continue_() if route.request.url.startswith(uri+'/') else route.abort())
   pg=cx.new_page()
   pg.goto(uri+'/',wait_until='domcontentloaded')
   pg.evaluate('([k,v])=>localStorage.setItem(k,JSON.stringify(v))',[key,record])
   for edition,status,sprite in [('original','À reprendre',old),('revised','À vérifier',new),('original','À reprendre',old)]:
    pg.goto(f'{uri}/{edition}/animation-lab/?atelier=images',wait_until='domcontentloaded')
    expect(pg.locator('#lab-tab-images')).to_have_attribute('aria-selected','true')
    pg.get_by_role('button',name='Choisir',exact=True).click()
    pg.locator('[data-pick=avatar]').select_option('gold-f')
    pg.locator('[data-pick=move]').select_option('reverse-lunge')
    pg.get_by_role('button',name='Voir l’exercice',exact=True).click()
    host=pg.locator('[data-part=detail]')
    expect(host.locator('h3')).to_contain_text('Fente arrière')
    expect(host.locator('small[data-action]')).to_have_text(status)
    assert pg.evaluate('(k)=>JSON.parse(localStorage.getItem(k))',key)==record
    frame=host.locator('.img-review-frame')
    pane=frame.locator('[data-exercise-pose][display=inline]')
    for label,idx,asset,width in [('Centre','0',sprite,1536),('Côté A','1',sprite,1536),('Côté B','2',opposite,768)]:
     host.get_by_role('button',name=label,exact=True).evaluate('(b)=>b.click()')
     expect(pane).to_have_attribute('data-exercise-pose',idx)
     src=pane.locator('image').first.get_attribute('href')
     assert src.endswith('/'+asset),src
     assert pg.evaluate("async s=>{const i=new Image();i.src=s;await i.decode();return [i.naturalWidth,i.naturalHeight]}",src)==[width,768]
    host.get_by_role('button',name='Comparer',exact=True).evaluate('(b)=>b.click()')
    assert pane.count()==3
    poses=pane.evaluate_all("(ns)=>ns.map(n=>[n.dataset.exercisePose,Number(n.getAttribute('transform').match(/-?[0-9.]+/)[0])]).sort((a,b)=>a[1]-b[1]).map(n=>n[0])")
    assert poses==['1','0','2'],poses
    host.get_by_role('button',name='Centre',exact=True).evaluate('(b)=>b.click()')
    for phase in ['1','0','2','0']:
     frame.press('Enter')
     expect(pane).to_have_attribute('data-exercise-pose',phase)
    if edition=='revised':
     expect(pg.locator('#labVersion')).to_have_text('Lab V1.92.327')
     pg.reload(wait_until='domcontentloaded')
     expect(pg.locator('#lab-tab-images')).to_have_attribute('aria-selected','true')
     expect(pg.locator('[data-part=detail] h3')).to_contain_text('Fente arrière')
     expect(pg.locator('[data-part=detail] small[data-action]')).to_have_text('À vérifier')
    assert pg.evaluate('(k)=>JSON.parse(localStorage.getItem(k))',key)==record
   print('PASS',w,h,'Aurea Centre/A/B decodes, Compare A-Centre-B, keyboard, fixture r2 preserved, r3 reviewable, reload, return to r2',flush=True)
   cx.close()
  br.close()
finally: serv.shutdown()
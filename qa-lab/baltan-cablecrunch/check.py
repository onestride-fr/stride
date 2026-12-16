from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from hashlib import sha256
from playwright.sync_api import sync_playwright,expect
here=Path(__file__).resolve().parent
key='stride-lab-image-reviews-v1'
record={'amber-h:cablecrunch:r1':{'status':'fix','note':'Avis fictif, test isolé','at':'2026-12-15T00:00:00.000Z'}}
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*args): pass
serv=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=str(here)))
Thread(target=serv.serve_forever,daemon=True).start()
uri=f'http://127.0.0.1:{serv.server_port}'
try:
 with sync_playwright() as pw:
  br=pw.chromium.launch(executable_path=next((x for x in map(__import__('shutil').which,['google-chrome','google-chrome-stable','chromium']) if x),None),args=['--no-sandbox','--disable-dev-shm-usage'])
  print('Chromium',br.version,flush=True)
  for w,h in [(390,844),(844,390)]:
   cx=br.new_context(viewport={'width':w,'height':h},service_workers='block',is_mobile=True,has_touch=True)
   cx.route('**/*',lambda route:route.continue_() if route.request.url.startswith(uri+'/') else route.abort())
   pg=cx.new_page()
   pg.goto(uri+'/',wait_until='domcontentloaded')
   pg.evaluate('([k,v])=>localStorage.setItem(k,JSON.stringify(v))',[key,record])
   for edition,status in [('original','À reprendre'),('revised','À vérifier')]:
    pg.goto(f'{uri}/{edition}/animation-lab/?atelier=images',wait_until='domcontentloaded')
    expect(pg.locator('#lab-tab-images')).to_have_attribute('aria-selected','true')
    pg.get_by_role('button',name='Choisir',exact=True).click()
    pg.locator('[data-pick=avatar]').select_option('amber-h')
    pg.locator('[data-pick=move]').select_option('cablecrunch')
    pg.get_by_role('button',name='Voir l’exercice',exact=True).click()
    host=pg.locator('[data-part=detail]')
    expect(host.locator('h3')).to_contain_text('Crunch')
    expect(host.locator('small[data-action]')).to_have_text(status)
    assert pg.evaluate('(k)=>JSON.parse(localStorage.getItem(k))',key)==record
    if edition=='original': continue
    frame=host.locator('.img-review-frame')
    pane=frame.locator('[data-exercise-pose][display=inline]')
    expect(pane).to_have_attribute('data-exercise-pose','0')
    first=pane.locator('image').first.get_attribute('href')
    assert first.endswith('/amber-h-cablecrunch-r1.webp'),first
    frame.press('Enter')
    expect(pane).to_have_attribute('data-exercise-pose','1')
    img=pane.locator('image').first.get_attribute('href')
    assert img.endswith('/amber-h-cablecrunch-finish-r2.webp'),img
    assert pg.evaluate("async s=>{const i=new Image();i.src=s;await i.decode();return [i.naturalWidth,i.naturalHeight]}",img)==[768,768]
    assert sha256(cx.request.get(uri+'/revised/animation-lab/exercise-images/amber-h-cablecrunch-finish-r2.webp').body()).hexdigest()=='46d5de228d426a44d5166db465d897d3ee68832ce361a3f7f80a162addd9d225'
    frame.press('Enter')
    expect(pane).to_have_attribute('data-exercise-pose','0')
    host.get_by_role('button',name='Comparer',exact=True).evaluate('(b)=>b.click()')
    assert pane.count()==2
    assert pg.evaluate('(k)=>JSON.parse(localStorage.getItem(k))',key)==record
    expect(pg.locator('#labVersion')).to_have_text('Lab V1.92.311')
   print('PASS',w,h,'atelier / départ inchangé / retour boucle / Compare / ancienne reprise intacte et r2 à vérifier',flush=True)
   cx.close()
  br.close()
finally: serv.shutdown()

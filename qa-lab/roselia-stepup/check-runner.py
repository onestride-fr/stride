import base64, hashlib, json, re, shutil, tempfile, subprocess
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright,expect
here=Path(__file__).resolve().parent
repo=here.parents[1]
fixture=json.loads((here/'fixture-change.json').read_text())
target='rose-f-stepup-floor-r2.webp'
expected_sha='b6cb28dc31ba6ee68d6de76ed4b89edc689bb4348ff6179b2255690cf33b1233'
def sha(p): return hashlib.sha256(p.read_bytes()).hexdigest()
source=repo/'animation-lab'; src=source/'exercise-images'
assert sha(src/target)==expected_sha
baseline=subprocess.check_output(['git','show',fixture['base']+':animation-lab/exercise-images/review.js']).decode('utf-8')
pat=r"^ 'rose-f:stepup':(.*),$"
old=json.loads(re.search(pat,baseline,re.M)[1]); new=fixture['replacement']
assert old['rev']==1 and new['rev']==2
assert (old['file'],old['oppositeFile'])==(new['file'],new['oppositeFile'])
assert sha(src/old['file'])=='d4daf571b93e56d19032ea5d5912cff0e4ab0867dbaef0932bb4b2f85f1b8dad'
assert sha(src/old['oppositeFile'])=='3c6ef62143d85964313c199feef4766cc201e53d6796a8067d1978930c2d5043'
changed,n=re.subn(pat,lambda _: " 'rose-f:stepup':"+json.dumps(new,ensure_ascii=False,separators=(',',':'))+",",baseline,flags=re.M)
assert n==1 and changed==(src/'review.js').read_text()
assert 'content="1.92.305"' in (source/'index.html').read_text()
assert 'review.js?v=1.92.305' in (source/'lab-shell.js').read_text()
assert (repo/'demo2/VERSION').read_text().strip()=='1.0.199'
record={'rose-f:stepup:r1':{'status':'ok','note':'Avis fictif, test isolé','at':'2026-12-15T00:00:00.000Z'}}
key='stride-lab-image-reviews-v1'
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*args): pass
with tempfile.TemporaryDirectory() as tmp:
 web=Path(tmp)
 original=web/'original'/'animation-lab'
 revised=web/'revised'/'animation-lab'
 for dest in [original,revised]:
  shutil.copytree(source,dest)
 (original/'exercise-images/review.js').write_text(baseline)
 serv=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=tmp))
 Thread(target=serv.serve_forever,daemon=True).start()
 uri=f'http://127.0.0.1:{serv.server_port}'
 try:
  with sync_playwright() as pw:
   chrome=next((x for x in map(shutil.which,['google-chrome','google-chrome-stable','chromium','chromium-browser']) if x),None)
   assert chrome,'No preinstalled Chromium'
   br=pw.chromium.launch(executable_path=chrome,args=['--no-sandbox','--disable-dev-shm-usage'])
   print('Browser Chromium',br.version)
   for w,h in [(390,844),(844,390)]:
    context=br.new_context(viewport={'width':w,'height':h},service_workers='block',is_mobile=True,has_touch=True)
    context.route('**/*',lambda route:route.continue_() if route.request.url.startswith(uri+'/') else route.abort())
    pg=context.new_page()
    pg.goto(uri+'/',wait_until='domcontentloaded')
    pg.evaluate('([k,v])=>localStorage.setItem(k,JSON.stringify(v))',[key,record])
    assert pg.evaluate('(k)=>JSON.parse(localStorage.getItem(k))',key)==record
    for edition,status in [('original','Validé'),('revised','À vérifier')]:
     url=f'{uri}/{edition}/animation-lab/?atelier=images'
     pg.goto(url,wait_until='domcontentloaded')
     expect(pg.locator('#lab-tab-images')).to_have_attribute('aria-selected','true')
     pg.get_by_role('button',name='Choisir',exact=True).click()
     pg.locator('[data-pick=avatar]').select_option('rose-f')
     pg.locator('[data-pick=move]').select_option('stepup')
     pg.get_by_role('button',name='Voir l’exercice',exact=True).click()

     expect(pg.locator('[data-part=detail] h3')).to_have_text('Montée sur box basse')
     expect(pg.locator('[data-pick=avatar]')).to_have_value('rose-f')
     expect(pg.locator('[data-part=detail] small[data-action]')).to_have_text(status)
    host=pg.locator('[data-part=detail]')
    frame=host.locator('.img-review-frame')
    pane=frame.locator('[data-exercise-pose][display=inline]')
    expect(pane).to_have_attribute('data-exercise-pose','3')
    img=pane.locator('image').first.get_attribute('href')
    assert img.endswith('/'+target),img
    assert pg.evaluate("async s=>{const i=new Image();i.src=s;await i.decode();return [i.naturalWidth,i.naturalHeight]}",img)==[768,768]
    for i in [0,1,0,3,2,1,2,3]:
     frame.press('Enter')
     expect(pane).to_have_attribute('data-exercise-pose',str(i))
    host.get_by_role('button',name='Comparer',exact=True).evaluate('(b)=>b.click()')
    assert pane.count()==4
    for i,x in [(3,0),(0,768),(1,1536),(2,2304)]:
     expect(frame.locator(f'[data-exercise-pose="{i}"]')).to_have_attribute('transform',f'translate({x} 0)')
    assert pg.evaluate('(k)=>JSON.parse(localStorage.getItem(k))',key)==record
    assert hashlib.sha256(context.request.get(f'{uri}/revised/animation-lab/exercise-images/{target}').body()).hexdigest()==expected_sha
    print(f'PASS {w}x{h}: atelier, r1 préservé, r2 à vérifier, huit poses, comparaison et WebP exact')
    context.close()
   br.close()
 finally: serv.shutdown()

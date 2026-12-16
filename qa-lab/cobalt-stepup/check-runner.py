import base64, hashlib, json, re, shutil, tempfile
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright,expect
here=Path(__file__).resolve().parent
repo=here.parents[1]
fixture=json.loads((here/'fixture-change.json').read_text())
target='sapphire-h-stepup-floor-r3.webp'
expected_sha='5532567c5bb70061fe029878f4876f3c2ca0871b6cc6fd9112270d7da72ee81b'
def sha(p): return hashlib.sha256(p.read_bytes()).hexdigest()
source=repo/'animation-lab'; src=source/'exercise-images'
assert sha(here/target)==expected_sha
baseline=(src/'review.js').read_text()
pat=r"^ 'sapphire-h:stepup':(.*),$"
old=json.loads(re.search(pat,baseline,re.M)[1]); new=fixture['replacement']
assert old['rev']==2 and new['rev']==3
assert (old['file'],old['oppositeFile'])==(new['file'],new['oppositeFile'])
assert sha(src/old['file'])=='2eb28c9bb743653a66982385dde3ede7d1968b74bc42c98465a6211e06e05c93'
assert sha(src/old['oppositeFile'])=='753484dae0dff6a353ea48aa41d3167653cb324e46c1569de380762a2f25c490'
changed,n=re.subn(pat,lambda _: " 'sapphire-h:stepup':"+json.dumps(new,ensure_ascii=False,separators=(',',':'))+",",baseline,flags=re.M)
assert n==1 and sum(a!=b for a,b in zip(baseline.splitlines(),changed.splitlines()))==1
record={'sapphire-h:stepup:r2':{'status':'ok','note':'Avis fictif, test isolé','at':'2026-12-15T00:00:00.000Z'}}
key='stride-lab-image-reviews-v1'
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*args): pass
with tempfile.TemporaryDirectory() as tmp:
 web=Path(tmp)
 original=web/'original'/'animation-lab'
 revised=web/'revised'/'animation-lab'
 for dest in [original,revised]:
  shutil.copytree(source,dest)
 (revised/'exercise-images/review.js').write_text(changed)
 shutil.copy2(here/target,revised/'exercise-images'/target)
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
    init=json.dumps([key,record,{'avatar':'sapphire-h','id':'stepup','filter':'','search':''}],ensure_ascii=False)
    context.add_init_script(f"""([key,record,position]=>{{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(record));localStorage.setItem(key+':position',JSON.stringify(position));}})({init})""")
    pg=context.new_page()
    for edition,status in [('original','Validé'),('revised','À vérifier')]:
     url=f'{uri}/{edition}/animation-lab/?atelier=images'
     pg.goto(url,wait_until='domcontentloaded')
     expect(pg.locator('#lab-tab-images')).to_have_attribute('aria-selected','true')
     pg.get_by_role('button',name='Choisir',exact=True).click()
     pg.locator('[data-pick=avatar]').select_option('sapphire-h')
     pg.locator('[data-pick=move]').select_option('stepup')
     pg.get_by_role('button',name='Voir l’exercice',exact=True).click()

     expect(pg.locator('[data-part=detail] h3')).to_contain_text(re.compile('step',re.I))
     expect(pg.locator('[data-pick=avatar]')).to_have_value('sapphire-h')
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
    print(f'PASS {w}x{h}: atelier, r2 préservé, r3 à vérifier, huit poses, comparaison et WebP exact')
    context.close()
   br.close()
 finally: serv.shutdown()

import hashlib, json, re, shutil, subprocess, tarfile, tempfile, io
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright,expect
here=Path(__file__).resolve().parent
repo=here.parents[1]
target='amber-h-stepup-floor-r2.webp'
expected_sha='15bdf7100f30f529d973dbc0de6f261788fe0b7c87614dedb91ecd2bba7cf724'
base='6b9c4105335dcebd029133f4505055f3fd91504f'
def sha(p): return hashlib.sha256(p.read_bytes()).hexdigest()
source=repo/'animation-lab'; src=source/'exercise-images'
def previous(path): return subprocess.check_output(['git','show',base+':'+path],cwd=repo)
assert sha(src/target)==expected_sha
baseline=previous('animation-lab/exercise-images/review.js').decode()
changed=(src/'review.js').read_text()
def rows(contents):
 return {m.group(1):m.group(2) for m in re.finditer(r"^ '([^']+)':(\{.*\}),$",contents,re.M)}
old,new=rows(baseline),rows(changed)
assert old.keys()==new.keys()
assert [name for name in old if old[name]!=new[name]]==['amber-h:stepup']
prior,updated=(json.loads(entries['amber-h:stepup']) for entries in (old,new))
assert prior['rev']==1 and updated['rev']==2
assert 'stepUpTopSource' not in updated
assert updated['playSequence']==[3,0,1,0,3,2,1,2]
for k in ('file','oppositeFile'):
 assert prior[k]==updated[k]
 assert previous('animation-lab/exercise-images/'+prior[k])==(src/prior[k]).read_bytes()
record={'amber-h:stepup:r1':{'status':'ok','note':'Avis fictif, test isolé','at':'2026-12-15T00:00:00.000Z'}}
key='stride-lab-image-reviews-v1'
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*args): pass
with tempfile.TemporaryDirectory() as tmp:
 web=Path(tmp)
 original=web/'original'/'animation-lab'
 revised=web/'revised'/'animation-lab'
 original.parent.mkdir()
 archive=subprocess.check_output(['git','archive',base,'animation-lab'],cwd=repo)
 with tarfile.open(fileobj=io.BytesIO(archive)) as files: files.extractall(original.parent,filter='data')
 shutil.copytree(source,revised)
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
     pg.locator('[data-pick=avatar]').select_option('amber-h')
     pg.locator('[data-pick=move]').select_option('stepup')
     pg.get_by_role('button',name='Voir l’exercice',exact=True).click()

     expect(pg.locator('[data-part=detail] h3')).to_have_text('Montée sur box basse')
     expect(pg.locator('[data-pick=avatar]')).to_have_value('amber-h')
     expect(pg.locator('[data-part=detail] small[data-action]')).to_have_text(status)
    host=pg.locator('[data-part=detail]')
    frame=host.locator('.img-review-frame')
    pane=frame.locator('[data-exercise-pose][display=inline]')
    expect(pane).to_have_attribute('data-exercise-pose','3')
    img=pane.locator('image').first.get_attribute('href')
    assert img.endswith('/'+target),img
    assert pg.evaluate("async s=>{const i=new Image();i.src=s;await i.decode();return [i.naturalWidth,i.naturalHeight]}",img)==[724,724]
    for i in [0,1,0,3,2,1,2,3]:
     frame.press('Enter')
     expect(pane).to_have_attribute('data-exercise-pose',str(i))
    host.get_by_role('button',name='Comparer',exact=True).evaluate('(b)=>b.click()')
    assert pane.count()==4
    for i,filename in [(0,prior['file']),(1,prior['file']),(2,prior['oppositeFile']),(3,target)]:
     assert frame.locator(f'[data-exercise-pose="{i}"] image').first.get_attribute('href').endswith('/'+filename)
    assert frame.locator('[data-exercise-pose="0"] svg').first.get_attribute('viewBox')=='0 0 724 724'
    assert frame.locator('[data-exercise-pose="1"] svg').first.get_attribute('viewBox')=='724 0 724 724'
    for i,x in [(3,0),(0,724),(1,1448),(2,2172)]:
     expect(frame.locator(f'[data-exercise-pose="{i}"]')).to_have_attribute('transform',f'translate({x} 0)')
    assert pg.evaluate('(k)=>JSON.parse(localStorage.getItem(k))',key)==record
    assert hashlib.sha256(context.request.get(f'{uri}/revised/animation-lab/exercise-images/{target}').body()).hexdigest()==expected_sha
    print(f'PASS {w}x{h}: atelier, r1 préservé, r2 à vérifier, huit poses, comparaison et WebP exact')
    context.close()
   br.close()
 finally: serv.shutdown()

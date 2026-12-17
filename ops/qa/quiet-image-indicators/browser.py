from pathlib import Path
import os,json,re
os.environ['QA_LEVEL']='regular'
exec(Path('fixture.py').read_text().split('\ntry:\n with sync_playwright()',1)[0])
from playwright.sync_api import expect
def route(p,n):p.locator(f'body > nav button[data-route="{n}"]').tap()
def gesture(p,stage,dx,dy):
 bb=stage.bounding_box();x=bb['x']+bb['width']*.50;y=bb['y']+bb['height']*.43
 c=p.context.new_cdp_session(p)
 for kind,a,b in [('touchStart',x,y),('touchMove',x+dx,y+dy),('touchEnd',0,0)]:
  c.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':[] if kind=='touchEnd' else [{'x':a,'y':b}]})
 c.detach()
with sync_playwright() as pw:
 br=pw.chromium.launch(executable_path=os.environ['CHROME'],args=['--no-sandbox','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
 for w,h in [(320,568),(390,844),(667,375)]:
  ctx=br.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True,timezone_id='UTC',service_workers='block',reduced_motion='no-preference')
  p=ctx.new_page();p.set_default_timeout(9000);prep(p)
  p.evaluate("""()=>{Object.assign(d.program,{frequency:3,weeks:8,total:24});save();show('home')}""")
  route(p,'journey')
  p.get_by_role('button',name='Voir l’itinéraire de la séance',exact=True).tap()
  planned=p.locator('#strideUpcomingSession[open]')
  move=planned.locator('[data-consult-kind=preview]').filter(has_text=re.compile('Chest Press|Seated Row|Shoulder Press|Presse|Tirage',re.I)).first
  expect(move).to_be_visible();move.tap()
  info=p.locator('#strideExerciseInfo[open]')
  dots=info.locator('.stride-mannequin-dots button')
  assert dots.count()>=2
  expect(info.locator('.stride-mannequin-count')).to_be_hidden()
  sizes=dots.evaluate_all("a=>a.map(e=>({w:e.getBoundingClientRect().width,h:e.getBoundingClientRect().height,marker:getComputedStyle(e,'::after').width}))")
  assert all(x['w']>=44 and x['h']>=44 and x['marker'] in ('7px','9px') for x in sizes),sizes
  p.screenshot(path=f'screens/detail-{w}.png')
  p.locator('#strideExerciseInfo [data-avatar-index]:visible').first.tap()
  gallery=p.locator('#strideLargeViewer[open]');expect(gallery).to_be_visible()
  stage=gallery.locator('.slv-stage');caption=gallery.locator('.slv-phase')
  prev=gallery.get_by_role('button',name='Image précédente');nxt=gallery.get_by_role('button',name='Image suivante')
  assert gallery.locator('.slv-position i').count()==dots.count()
  assert not re.search(r'\b\d+\s*/\s*\d+\b',caption.text_content())
  for _ in range(3):
   if not stage.evaluate("(e)=>stridePoseState(e).paused"):stage.tap()
   if stage.evaluate("(e)=>stridePoseState(e).paused"):break
  assert stage.evaluate("(e)=>stridePoseState(e).paused")
  held=caption.text_content();p.wait_for_timeout(1250);assert caption.text_content()==held
  side=1 if nxt.is_enabled() else -1
  gesture(p,stage,-68*side,0);expect(caption).not_to_have_text(held)
  held=caption.text_content();stage.press('Space')
  assert not stage.evaluate("(e)=>stridePoseState(e).paused")
  expect(caption).not_to_have_text(held,timeout=4500)
  coords=gallery.evaluate("""e=>{
   const mid=x=>{const b=x.getBoundingClientRect();return b.x+b.width/2};
   return [mid(e.querySelector('.slv-stage')),mid(e.querySelector('.slv-footer')),mid(e.querySelector('.slv-phase')),mid(e.querySelector('.slv-position'))]
  }""")
  assert max(coords)-min(coords)<=3,coords
  p.screenshot(path=f'screens/fullscreen-{w}.png')
  gesture(p,stage,0,85);expect(gallery).to_have_count(0)
  p.keyboard.press('Escape');p.keyboard.press('Escape')
  assert p.evaluate("!!strideMannequinEntry('bike')?.images?.length")
  p.evaluate("strideExerciseInfo('bike')")
  bikeinfo=p.locator('#strideExerciseInfo[open]')
  expect(bikeinfo.locator('.stride-mannequin-dots button')).to_have_count(0)
  expect(bikeinfo.locator('.stride-mannequin-count')).to_be_hidden()
  bikeinfo.locator('[data-avatar-index]:visible').first.tap()
  expect(gallery.locator('.slv-position')).to_be_hidden()
  expect(gallery.get_by_role('button',name='Image suivante')).to_be_hidden()
  gallery.get_by_role('button',name='Fermer').tap();p.keyboard.press('Escape')
  p.evaluate("strideProgramRoadmap()")
  rm=p.locator('#strideProgramRoadmap[open]');rm.get_by_role('button',name='Plus de détails',exact=True).tap()
  pages=rm.locator('.os-rm-dots button')
  expect(pages.first).to_be_visible()
  assert pages.first.evaluate("e=>getComputedStyle(e,'::before').width") in ('7px','9px')
  if pages.count()>1:
   pages.nth(1).tap();expect(pages.nth(1)).to_have_attribute('aria-current','page')
  print('QUIET_DOTS_NATIVE',w,h,sizes,flush=True)
  ctx.close()

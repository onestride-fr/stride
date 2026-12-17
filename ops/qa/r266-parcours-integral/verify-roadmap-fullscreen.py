import os
os.environ['QA_LEVEL']='regular'
exec(open('fixture.py').read().split('\ntry:\n with sync_playwright()',1)[0])
from playwright.sync_api import expect
def route(p,n):p.locator('nav button[data-route="'+n+'"]').click()
measure="""root=>{const b=root.getBoundingClientRect();const fit=e=>({x:e.clientWidth,sx:e.scrollWidth,y:e.clientHeight,sy:e.scrollHeight,top:e.getBoundingClientRect().top,bottom:e.getBoundingClientRect().bottom});return {fit:fit(root),doc:[innerWidth,innerHeight],left:b.left,right:b.right,diag:[...root.querySelectorAll('.os-rm-hero,.os-rm-hero *')].map(e=>[e.className,e.tagName,e.clientWidth,e.scrollWidth,e.getBoundingClientRect().right]),section:[...root.querySelectorAll('.os-rm-hero,.os-rm-strategy,.os-rm-detail-display,.os-rm-footer')].filter(e=>e.getClientRects().length).map(fit),readable:[...root.querySelectorAll('h2,h3,span,p,button:not([data-rm-back])')].filter(e=>e.getClientRects().length).map(e=>[e.textContent,parseFloat(getComputedStyle(e).fontSize)]),touch:[...root.querySelectorAll('button')].filter(e=>e.getClientRects().length).map(e=>e.getBoundingClientRect().height)}}"""
def assert_fit(dlg):
 q=dlg.evaluate(measure)
 assert q['left']==0 and q['right']==q['doc'][0] and q['fit']['top']==0 and abs(q['fit']['bottom']-q['doc'][1])<=1,q
 assert all(a['sx']<=a['x']+1 and a['sy']<=a['y']+1 and a['top']>=0 and a['bottom']<=q['doc'][1]+1 for a in [q['fit'],*q['section']]),q
 assert min(v for _,v in q['readable'])>=14 and min(q['touch'])>=44,q
 return {'size':q['doc'],'minText':min(v for _,v in q['readable']),'minTouch':min(q['touch']),'overflow':0}
def enter(p):
 route(p,'home')
 p.locator('[data-stride-program-roadmap]').tap()
 dlg=p.locator('#strideProgramRoadmap[open]');expect(dlg).to_be_visible()
 return dlg
def seed(p,theme,mode):
 opts=[theme,mode]
 p.evaluate("""([theme,mode])=>{
  d.theme=theme;
  const long='Renforcement progressif et préparation musculaire complète pour développer mes jambes, mes fessiers, mes épaules et mon dos, avec stabilité sur tout le cycle';
  Object.assign(d.program,{name:mode==='long'?long:'Renforcement et développement des fessiers',focus:'glutes',secondary:[],level:'regular',
      weeks:8,frequency:mode==='optional'?6:3,total:mode==='optional'?48:24,completed:7,
      reason:mode==='long'?'Les jours de récupération séparent les séances, pour te laisser progresser sans perdre tes exercices repères. '.repeat(15):'La priorité est donnée au bas du corps, avec un rappel du haut.'});
  d.lastDuration=60;
  show('home');
 }""",opts)
def state(p):return p.evaluate('JSON.stringify([d.active,d.program,d.history])')
with sync_playwright() as pw:
 br=pw.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/chromium'),args=['--no-sandbox','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
 for w,h in [(320,568),(390,844),(430,932),(667,375)]:
  for theme in ['green','purple']:
   ctx=br.new_context(viewport={'width':w,'height':h},timezone_id='UTC',has_touch=True,is_mobile=True)
   p=ctx.new_page();p.set_default_timeout(12000)
   errors=[];p.on('pageerror',lambda error:errors.append(str(error)))
   prep(p);seed(p,theme,'long' if w==320 else 'ordinary')
   before=state(p)
   dlg=enter(p);expect(dlg.get_by_text('Étapes prévues dans le cycle')).to_be_visible()
   expect(dlg.locator('[data-rm-week]')).to_have_text('Semaine 3 sur 8')
   expect(dlg.locator('[data-rm-done]')).to_have_text('7 / 24 étapes')
   expect(dlg.locator('progress')).to_have_attribute('max','24')
   expect(dlg.locator('progress')).to_have_attribute('value','7')
   expect(dlg.get_by_role('button',name='Détails du programme et calendrier')).to_have_count(0)
   if h>=760:
    expect(dlg.get_by_role('heading',name='Les phases du cycle')).to_be_visible()
    expect(dlg.locator('.os-rm-now')).to_contain_text('Consolidation du volume')
   print('overview',w,h,theme,assert_fit(dlg),flush=True);p.screenshot(path=f'programme-{theme}-{w}-overview.png')
   dlg.get_by_role('button',name='Plan détaillé').tap()
   expect(dlg.locator('.os-rm-detail')).to_be_visible()
   n=assert_fit(dlg);p.screenshot(path=f'programme-{theme}-{w}-detail.png')
   seen=[]
   while True:
    seen.append(dlg.locator('.os-rm-detail-display').inner_text())
    next=dlg.get_by_role('button',name='Lire la suite')
    if not next.is_enabled():break
    next.tap();assert_fit(dlg);assert len(seen)<30
   assert '24 étapes au total, dont 7 parcourues' in ' '.join(seen),seen
   assert 'Consolidation et bilan' in ' '.join(seen),seen
   if w==320:assert len(seen)>=3 and 'avec stabilité sur tout le cycle' in ' '.join(seen),seen
   dlg.get_by_role('button',name='Retour',exact=True).tap()
   expect(dlg.locator('.os-rm-strategy')).to_be_visible()
   assert state(p)==before and errors==[],errors
   dlg.get_by_role('button',name='Voir mon parcours').tap()
   expect(p.locator('.ux266-journey')).to_be_visible()
   assert state(p)==before
   p.evaluate("""()=>{d.active={plan:['press'],programId:d.program.id,sessionNumber:d.program.completed+1,i:0,s:1,logs:[],prescription:{}};show('home')}""")
   active=state(p)
   dlg=enter(p);expect(dlg.get_by_text('Ajustements après la séance en cours.')).to_be_visible()
   print('active layout',w,h,theme,assert_fit(dlg),flush=True);p.screenshot(path=f'programme-{theme}-{w}-active.png')
   dlg.get_by_role('button',name='Retour',exact=True).tap()
   assert state(p)==active
   ctx.close()
 ctx=br.new_context(viewport={'width':320,'height':568},timezone_id='UTC',has_touch=True,is_mobile=True)
 p=ctx.new_page();p.set_default_timeout(12000);prep(p)
 seed(p,'green','optional')
 historic=p.evaluate("""()=>{const p=d.program;return Array.from({length:p.completed},(_,i)=>i).filter(i=>stridePlannedRecovery(p,i))}""")
 assert historic,'fixture must contain an optional recovery'
 p.evaluate('values=>d.program.stridePassedRecovery=values',historic[:1])
 dlg=enter(p);expect(dlg.get_by_text('Récupération facultative',exact=True)).to_be_visible();print('optional',assert_fit(dlg),flush=True)
 dlg.get_by_role('button',name='Plan détaillé').tap()
 seen=[]
 while True:
  seen.append(dlg.locator('.os-rm-detail-display').inner_text())
  next=dlg.get_by_role('button',name='Lire la suite')
  if not next.is_enabled():break
  next.tap();assert_fit(dlg);assert len(seen)<30
 assert '1 récupération passée, non réalisée' in ' '.join(seen)
 dlg.get_by_role('button',name='Retour',exact=True).tap();dlg.get_by_role('button',name='Retour',exact=True).tap()
 seed(p,'purple','ordinary')
 p.evaluate("""()=>{Object.assign(d.program,{completed:0,weeks:8,frequency:3,total:24});show('home')}""")
 p.get_by_role('button',name='C’est parti',exact=False).first.click();p.wait_for_function('!!d.active')
 p.evaluate("show('home')");expect(p.get_by_role('button',name='Annuler le démarrage de la séance')).to_be_visible()
 native=p.evaluate('JSON.stringify([d.program,d.history,d.active.start,d.active.logs])')
 dlg=enter(p);expect(dlg.get_by_text('Ajustements après la séance en cours.')).to_be_visible()
 assert not dlg.get_by_role('button',name='Réglages').count()
 print('active',assert_fit(dlg),flush=True);p.screenshot(path='programme-active-320.png')
 dlg.get_by_role('button',name='Retour',exact=True).tap()
 assert native==p.evaluate('JSON.stringify([d.program,d.history,d.active.start,d.active.logs])')
 p.evaluate("show('train')");batch(p,stop_after_set=True);p.evaluate("show('home')")
 expect(p.get_by_role('button',name='Annuler le démarrage de la séance')).to_have_count(0)
 expect(p.get_by_role('button',name='Terminer',exact=True)).to_be_visible()
 p.evaluate("""()=>{d.active=null;d.program=null;show('home')}""");dlg=enter(p)
 expect(dlg.get_by_role('button',name='Définir mes objectifs')).to_be_visible();print('empty',assert_fit(dlg),flush=True)
 p.screenshot(path='programme-empty-320.png');ctx.close()
 for w,h in [(320,568),(390,844),(430,932),(667,375)]:
  for theme in ['green','purple']:
   ctx=br.new_context(viewport={'width':w,'height':h},timezone_id='UTC',has_touch=True,is_mobile=True)
   p=ctx.new_page();p.set_default_timeout(12000)
   p.route(origin,lambda route:route.fulfill(path=str(root/'roadmap-layout-before.html'),content_type='text/html'))
   prep(p);seed(p,theme,'long' if w==320 else 'ordinary')
   dlg=enter(p)
   expect(dlg.get_by_role('button',name='Vue d’ensemble')).to_be_visible()
   p.screenshot(path=f'programme-{theme}-{w}-before.png');ctx.close()
 br.close()
print('Mon programme : 8 overview and details combinations, optional/active/empty sentinels, no writes from navigation',flush=True)

"""Integration proof: same r266-derived program and journey in before/after browser contexts."""
from pathlib import Path
import os,json,re,sys
os.environ['QA_LEVEL']='regular'
exec(Path('fixture.py').read_text().split('\ndef add_fatigue(page):',1)[0])
from playwright.sync_api import expect
afterRoot=Path(sys.argv[4]).resolve()
weeks=8;freq=3;weekdays=[1,3,5];name={1:'lundi',3:'mercredi',5:'vendredi'}
os.makedirs('screens',exist_ok=True)
def route(p,n):p.locator('body > nav button[data-route="'+n+'"]').click()
def snap(p):return p.evaluate('JSON.stringify([d.program,d.active,d.history,d.strideSessionOrders])')
def shot(p,key):p.screenshot(path='screens/'+key+'.png')
def geometry(p,selector):
 return p.locator(selector).evaluate("""e=>{
  const r=e.getBoundingClientRect(),nav=document.querySelector('body > nav')?.getBoundingClientRect(),app=document.getElementById('app').getBoundingClientRect();
  const dlg=e.tagName==='DIALOG',end=dlg?innerHeight:Math.min(nav?.top||innerHeight,app.bottom);
  return {top:Math.round(r.top),bottom:Math.round(r.bottom),end,width:e.clientWidth,scrollWidth:e.scrollWidth,height:e.clientHeight,scrollHeight:e.scrollHeight};
 }""")
def assertFits(rec):
 assert rec['bottom']<=rec['end']+2 and rec['scrollWidth']<=rec['width']+1 and rec['scrollHeight']<=rec['height']+1,rec
def rows(p,sel):
 return p.locator(sel).evaluate("""e=>{
  const live=Array.from(e.children).filter(x=>x.getClientRects().length);
  return {visible:live.length,total:e.children.length,over:e.hasAttribute('data-ux-density-overflow'),
    x:[...new Set(live.map(x=>Math.round(x.getBoundingClientRect().left)))],y:live.map(x=>Math.round(x.getBoundingClientRect().bottom)),height:Math.round(e.getBoundingClientRect().height),
    buttons:[...e.querySelectorAll('button')].filter(x=>x.getClientRects().length).map(x=>[Math.round(x.getBoundingClientRect().width),Math.round(x.getBoundingClientRect().height)])};
 }""")
def media(p):
 return p.locator('#strideExerciseInfo').evaluate("""d=>{
  let out={};for(const [k,s] of Object.entries({photo:'.stride-mannequin-frame',face:'.stride-bike-pilot-front',back:'.stride-bike-pilot-back',guide:'.stride-consult-guide'})){
   const r=d.querySelector(s)?.getBoundingClientRect();out[k]=r&&[Math.round(r.width),Math.round(r.height)];}
  out.steps=[...d.querySelectorAll('[data-consult-choice]')].filter(x=>x.getClientRects().length).map(x=>Math.round(x.getBoundingClientRect().height));return out;
 }""")
def ready(p,theme):
 prep(p)
 p.evaluate("""theme=>{d.theme=theme;save();show('home')}""",theme)
 expect(p.locator('html')).to_have_attribute('data-theme',theme)
def consult(p,base,label,boolAfter):
 route(p,'journey')
 state=snap(p)
 o={}
 o['today']=geometry(p,'.ux266-journey')
 if boolAfter:assertFits(o['today'])
 shot(p,label+'-today')
 p.get_by_role('button',name='Semaines',exact=True).tap()
 expect(p.locator('#strideJourneyWeek')).to_have_value('0')
 o['programme3']=rows(p,'[data-stride-journey-week-rows]')
 shot(p,label+'-3-seances')
 p.locator('#strideJourneyWeek').select_option('1')
 p.locator('[data-stride-journey-week-rows] > button:visible').first.tap()
 dlg=p.locator('#strideUpcomingSession[open]');expect(dlg).to_be_visible()
 o['preview']=rows(p,'#strideUpcomingSession [data-stride-route-list]')
 o['previewfit']=geometry(p,'#strideUpcomingSession')
 if boolAfter:assertFits(o['previewfit']);assert not o['preview']['over']
 shot(p,label+'-apercu')
 choices=dlg.locator('[data-stride-route-list] button.stride-exercise-row:visible')
 choice=choices.filter(has_text=re.compile('Chest Press|Seated Row',re.I)).first
 if not choice.count():choice=choices.first
 choice.tap()
 fiche=p.locator('#strideExerciseInfo[open]')
 expect(fiche.locator('.stride-bike-pilot-front')).to_be_visible();expect(fiche.locator('.stride-bike-pilot-back')).to_be_visible()
 o['fiche']=media(p);o['fichefit']=geometry(p,'#strideExerciseInfo')
 if boolAfter:assertFits(o['fichefit']);assert all(y>=44 for y in o['fiche']['steps'])
 shot(p,label+'-fiche')
 if boolAfter:
  step=fiche.get_by_role('button',name='À éviter',exact=True)
  if step.is_visible():
   step.tap();expect(step).to_have_attribute('aria-pressed','true');assertFits(geometry(p,'#strideExerciseInfo'))
 fiche.get_by_role('button',name='Retour à la liste').tap()
 dlg.get_by_role('button',name='Retour au parcours').tap();expect(p.locator('#strideJourneyWeek')).to_have_value('1')
 assert snap(p)==state
 # Six-slot boundary with explicit long row title, not a prescription change: this stresses the same renderer.
 p.evaluate("""()=>{Object.assign(d.program,{frequency:6,total:48});
 const real=sessionName;sessionName=(program,i)=>i===1?'Haut du corps : développement des pectoraux et des épaules, avec renforcement des tirages':real(program,i);
 show('journey');}""")
 state=snap(p)
 p.get_by_role('button',name='Semaines',exact=True).tap()
 expect(p.locator('[data-stride-journey-week-rows]')).to_contain_text('développement des pectoraux')
 o['six']=rows(p,'[data-stride-journey-week-rows]')
 o['sixfit']=geometry(p,'.ux266-journey')
 if boolAfter:assertFits(o['sixfit']);assert not o['six']['over']
 shot(p,label+'-6-seances')
 assert snap(p)==state
 return o
def active_test(p,theme,label):
 ready(p,theme)
 p.get_by_role('button',name='C’est parti',exact=False).first.tap()
 p.wait_for_function('!!d.active')
 p.evaluate("d.active.sessionName='Renforcement des pectoraux et stabilisation du haut du corps, avec progression des mouvements repères';show('journey')")
 before=snap(p)
 expect(p.get_by_role('button',name='Reprendre la séance')).to_be_visible()
 assertFits(geometry(p,'.ux266-journey'))
 shot(p,label+'-actif')
 p.get_by_role('button',name='Exercices',exact=True).tap()
 expect(p.locator('[data-ux-itinerary]').get_by_role('button').first).to_be_visible()
 itin=rows(p,'[data-ux-itinerary]');assertFits(geometry(p,'.ux266-journey'));assert not itin['over']
 shot(p,label+'-actif-exercices')
 p.get_by_role('button',name='Semaines',exact=True).tap();p.locator('#strideJourneyWeek').select_option('1')
 p.locator('[data-stride-journey-week-rows] > button:visible').first.tap()
 dlg=p.locator('#strideUpcomingSession[open]');expect(dlg).to_be_visible()
 expect(dlg.get_by_role('button',name='Organiser',exact=True)).to_have_count(0)
 dlg.get_by_role('button',name='Retour au parcours').tap()
 assert snap(p)==before
 print('EXISTING_ACTIVE',label,json.dumps(itin),flush=True)
with sync_playwright() as pw:
 br=pw.chromium.launch(executable_path=os.environ['CHROME'],args=['--no-sandbox','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
 for width,height in [(320,568),(390,844),(430,932),(667,375)]:
  for theme in ['green','purple']:
   outputs={}
   for stage,activeRoot in [('A',root),('B',afterRoot)]:
    ctx=br.new_context(viewport={'width':width,'height':height},timezone_id='UTC',has_touch=True,service_workers='block')
    p=ctx.new_page();p.set_default_timeout(12000);errors=[];p.on('pageerror',lambda e: errors.append(str(e)))
    ready(p,theme);label=f'{stage}-{theme}-{width}'
    try: result=consult(p,root,label,stage=='B')
    except Exception:
     shot(p,label+'-echec');raise
    outputs[stage]=result
    assert not errors,errors
    ctx.close()
    print('UI_METRICS',label,json.dumps(result),flush=True)
   old,new=outputs['A'],outputs['B']
   assert new['six']['visible']>old['six']['visible'],outputs
   assert new['preview']['visible']>old['preview']['visible'],outputs
   assert new['fiche']['photo'][1]>=old['fiche']['photo'][1] and new['fiche']['face'][1]>=old['fiche']['face'][1],outputs
   assert all(height>=44 and width>=44 for width,height in new['six']['buttons']+new['preview']['buttons'])
   if width==667:
    assert len(set(new['six']['x']))==2 and len(set(new['preview']['x']))==2
   ctx=br.new_context(viewport={'width':width,'height':height},timezone_id='UTC',has_touch=True,service_workers='block')
   p=ctx.new_page();p.set_default_timeout(12000)
   try: active_test(p,theme,f'B-{theme}-{width}')
   except Exception:
    shot(p,f'B-{theme}-{width}-actif-echec');raise
   ctx.close()
 print('ALL_DENSITY_CHECKS_4_SIZES_2_THEMES_ACTIVE_VS_INACTIVE',flush=True)

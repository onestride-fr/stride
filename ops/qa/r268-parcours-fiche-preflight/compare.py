from pathlib import Path
import os,json,sys
os.environ['QA_LEVEL']='regular'
exec(Path('fixture.py').read_text().split('\ntry:\n with sync_playwright()',1)[0])
from playwright.sync_api import expect
afterRoot=Path(sys.argv[4]).resolve();os.makedirs('screens',exist_ok=True)
def route(p,n):p.locator('body > nav button[data-route="'+n+'"]').tap()
def state(p):return p.evaluate('JSON.stringify([d.program,d.active,d.history,d.strideSessionOrders,localStorage.getItem(profileKey)])')
def shot(p,k):p.screenshot(path=f'screens/{k}.png')
def seed(p,theme):
 prep(p)
 p.evaluate("""({theme})=>{
   const plan=d.program;Object.assign(d,{theme}); Object.assign(plan,{name:'Renforcement du haut du corps',focus:'upper',weeks:8,frequency:3,total:24,completed:7,secondary:[]});
   const stamp=Date.now()-86400000*20;
   d.history=Array.from({length:7},(_,j)=>({programId:plan.id,sessionNumber:j+1,sessionKind:j%3===1?'lowerA':'upperA',sessionName:j%3===1?'Lower Body A':'Upper Body A',start:stamp+j*5000,end:stamp+j*5000+3000,partial:j===6,progressionAdvanced:j===6,logs:[{k:'press',feel:'normal'}],plan:['press'],prescription:{press:{sets:1}}}));
   save();show('home');
 }""",{'theme':theme})
def heading(p,week):expect(p.locator('[data-par-heading]')).to_have_text('Semaine '+str(week)+' / 8')
def layout(p):
 b=p.locator('.os-par').evaluate("""e=>({w:e.scrollWidth,cw:e.clientWidth,nav:document.querySelector('body > nav').getBoundingClientRect().top,bottom:e.getBoundingClientRect().bottom,rows:e.querySelector('[data-stride-journey-week-rows]').getBoundingClientRect().bottom,actions:[...e.querySelectorAll('button:not([hidden])')].filter(x=>x.getClientRects().length).map(x=>Math.round(x.getBoundingClientRect().height))})""")
 assert b['w']<=b['cw']+1 and min(b['actions'])>=44,b
 return b
with sync_playwright() as pw:
 br=pw.chromium.launch(executable_path=os.environ['CHROME'],args=['--no-sandbox','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
 for w,h in [(320,568),(390,844),(430,932),(667,375)]:
  for theme in ['green','purple']:
   for stage,activeRoot in [('A',root),('B',afterRoot)]:
    ctx=br.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True,timezone_id='UTC',service_workers='block')
    p=ctx.new_page();p.set_default_timeout(9000);errs=[];p.on('pageerror',lambda e:errs.append(str(e)));key=f'{stage}-{theme}-{w}'
    seed(p,theme);route(p,'journey');shot(p,key+'-initial')
    before=state(p)
    if stage=='A':
     p.get_by_role('button',name='Semaines',exact=True).tap();shot(p,key+'-weeks')
    else:
     heading(p,3)
     expect(p.locator('.os-par-tally')).to_contain_text('6 / 24 séances validées')
     expect(p.locator('.os-par-rail button')).to_have_count(8)
     assert p.locator('.os-par select,.os-par [data-ux-tab]').count()==0
     p.get_by_role('button',name='Semaine 4 · à venir',exact=True).tap();heading(p,4)
     future=p.locator('[data-par-slot="9"]');expect(future).to_be_visible();future.tap()
     preview=p.locator('#strideUpcomingSession[open]');expect(preview).to_be_visible()
     expect(preview.locator('h2')).to_contain_text('Séance 10')
     expect(preview.locator('[data-route-handle]').first).to_be_visible()
     preview.get_by_role('button',name='Retour au parcours').tap();heading(p,4);expect(future).to_be_focused()
     p.get_by_role('button',name='Semaine 3 · actuelle',exact=True).tap();heading(p,3)
     part=p.locator('[data-par-slot="6"]');expect(part).to_contain_text('Partielle · passage validé');part.tap()
     expect(p.locator('#sessionpage')).to_be_visible()
     p.locator('#sessionpage .sessionback').tap()
     heading(p,3);expect(part).to_be_focused()
     p.get_by_role('button',name='Ajuster mon programme',exact=True).tap()
     dlg=p.locator('.os-par-info[open]');expect(dlg).to_contain_text('n’est pas encore disponible')
     dlg.get_by_role('button',name='Retour au parcours').tap()
     assert state(p)==before and not errs,errs
    route(p,'home');p.get_by_role('button',name='C’est parti',exact=False).first.tap();p.wait_for_function('!!d.active')
    p.evaluate("show('journey')");shot(p,key+'-active')
    if stage=='B':
     heading(p,3);expect(p.get_by_role('button',name='Reprendre ma séance',exact=True)).to_be_visible()
     bounds=layout(p);print('VIEW',key,bounds,flush=True)
     assert bounds['bottom']<=bounds['nav']+1,bounds
     if w in (390,430):
      expect(p.locator('.os-par-row:visible')).to_have_count(3)
     assert p.locator('.os-par-rail [aria-pressed=true]').evaluate("e=>getComputedStyle(e).backgroundColor")!=p.locator('.os-par-rail [aria-pressed=false]').first.evaluate('e=>getComputedStyle(e).backgroundColor')
     again=state(p);p.get_by_role('button',name='Voir l’itinéraire de la séance',exact=True).tap()
     active=p.locator('#strideJourneyItinerary[open]');expect(active).to_be_visible()
     expect(active.locator('[data-stride-route-list] .stride-route-preview-row').first).to_be_visible()
     assert active.locator('[data-route-handle]').count()==0
     row=active.locator('[data-consult-kind=preview]:visible').first
     expect(row).to_be_visible();dose=row.get_attribute('data-consult-primary');assert dose
     row.tap()
     fiche=p.locator('#strideExerciseInfo[open]')
     expect(fiche.locator('[data-stride-consult-context=preview]')).to_contain_text(dose)
     fiche.get_by_role('button',name='Retour à la liste').tap();expect(row).to_be_focused()
     shot(p,key+'-active-itinerary-with-fiche-return')
     active.get_by_role('button',name='Retour au parcours').tap()
     assert state(p)==again and not errs,errs
    ctx.close()
 ctx=br.new_context(viewport={'width':320,'height':568},has_touch=True,is_mobile=True,timezone_id='UTC',service_workers='block')
 p=ctx.new_page();seed(p,'green')
 title='Renforcement progressif pour retrouver une routine et préparer durablement les jambes, les épaules et les fessiers avec les disponibilités du programme'
 p.evaluate("name=>{d.program.name=name;show('journey')}",title)
 expect(p.locator('.os-par-cycle h3')).to_have_text(title)
 assert p.locator('.os-par-cycle h3').evaluate('e=>e.scrollWidth<=e.clientWidth+1&&e.scrollHeight<=e.clientHeight+1')
 p.get_by_role('button',name='Semaine 8 · à venir',exact=True).tap()
 heading(p,8);expect(p.locator('.os-par-row:visible').first).to_be_visible()
 shot(p,'B-green-320-long-title-and-week-8');ctx.close()
 print('PARCOURS_RAIL_NATIVE_VISUAL_MATRIX',flush=True)

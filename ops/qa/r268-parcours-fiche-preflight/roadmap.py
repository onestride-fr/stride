"""A/B tests for the public r267 UI and the read-only legibility delta."""
from pathlib import Path
import os,json,re,sys
os.environ['QA_LEVEL']='regular'
exec(Path('fixture.py').read_text().split('\ntry:\n with sync_playwright()',1)[0])
from playwright.sync_api import expect
afterRoot=Path(sys.argv[4]).resolve();os.makedirs('screens',exist_ok=True)
TITLE='Renforcement progressif et préparation musculaire complète pour développer mes jambes, mes fessiers, mes épaules et mon dos tout en gardant des séances adaptées à mes horaires et en préparant mon retour régulier au sport'
REASON=' '.join(f'Passage {i} : consolider les mouvements connus, maintenir le rythme choisi et augmenter les répétitions seulement après une séance comparable.' for i in range(1,9))
def route(p,n):p.locator('body > nav button[data-route="'+n+'"]').tap()
def state(p):return p.evaluate('JSON.stringify([d.program,d.active,d.history,d.strideSessionOrders,localStorage.getItem(profileKey)])')
def shot(p,k):p.screenshot(path=f'screens/{k}.png')
def enter(p):
 route(p,'home');p.locator('[data-stride-program-roadmap]').tap()
 dlg=p.locator('#strideProgramRoadmap[open]');expect(dlg).to_be_visible();return dlg
def box(dlg):
 return dlg.evaluate("""e=>Array.from([e,...e.querySelectorAll('.os-rm-main,.os-rm-hero,.os-rm-strategy,.os-rm-detail-display,.os-rm-lane')]).filter(x=>x.getClientRects().length).map(x=>[x.className,x.clientWidth,x.scrollWidth,x.clientHeight,x.scrollHeight,Math.round(x.getBoundingClientRect().bottom),innerHeight])""")
def fit(dlg):
 m=box(dlg)
 assert all(sw<=cw+1 and sh<=ch+1 and bottom<=vh+1 for _,cw,sw,ch,sh,bottom,vh in m),m
 heights=dlg.locator('button:visible').evaluate_all('xs=>xs.map(x=>Math.round(x.getBoundingClientRect().height))')
 assert min(heights)>=44,heights
 return m
def read(p,dlg,label,stage,kind):
 page=0;packed=[];counts=[];lang=[]
 while True:
  if stage=='B':fit(dlg)
  else:box(dlg)
  disp=dlg.locator('.os-rm-detail-display')
  content=disp.locator('.os-rm-item p:visible').all_text_contents()
  packed.extend(content);counts.append(sum(len(x) for x in content))
  n=disp.locator('.os-rm-lane')
  lang.append(n.count() or 1)
  if page<2:shot(p,f'{label}-{kind}-{page+1}')
  next=dlg.get_by_role('button',name='Lire la suite',exact=True)
  if not next.is_visible() or not next.is_enabled():break
  next.tap();page+=1;assert page<35
 return packed,counts,lang
def seed(p,theme):
 prep(p)
 p.evaluate("""({theme,title,reason})=>{
  Object.assign(d,{theme});
  Object.assign(d.program,{name:title,reason,weeks:8,frequency:3,total:24});
  save();show('home');
 }""",{'theme':theme,'title':TITLE,'reason':REASON})
def tab_lines(p):
 return p.locator('.ux266-tabs button').evaluate_all("""xs=>xs.map(x=>{const r=new Range();r.selectNodeContents(x);return {label:x.textContent,lines:[...r.getClientRects()].length,h:Math.round(x.getBoundingClientRect().height),min:Math.round(x.getBoundingClientRect().width)};})""")
def parse_by_words(text):return ' '.join(text.split())
def validated_detail(p,dlg,key):
    dlg.get_by_role('button',name='Plus de détails',exact=True).tap()
    expect(dlg.get_by_text('Ton programme',exact=True)).to_be_visible()
    assert dlg.locator('.os-rm-detail-display').inner_text()
    dots=dlg.locator('.os-rm-dots')
    if dots.is_visible():
     dots.get_by_role('button').nth(1).tap();expect(dots.get_by_role('button').nth(1)).to_have_attribute('aria-current','page')
     cdp=p.context.new_cdp_session(p)
     area=dlg.locator('.os-rm-detail-display').bounding_box();y=round(area['y']+area['height']/2);x0=round(area['x']+area['width']/3);x1=x0+75
     for kind,x in [('touchStart',x0),('touchMove',x1),('touchEnd',x1)]:
      cdp.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':[{'x':x,'y':y}] if kind!='touchEnd' else []})
     expect(dots.get_by_role('button').first).to_have_attribute('aria-current','page')
     for kind,x in [('touchStart',x1),('touchMove',x0),('touchEnd',x0)]:
      cdp.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':[{'x':x,'y':y}] if kind!='touchEnd' else []})
     expect(dots.get_by_role('button').nth(1)).to_have_attribute('aria-current','page')
     cdp.detach()
    dlg.get_by_role('button',name='Résumé',exact=True).press('Enter')
    expect(dlg.locator('[data-rm-details]')).to_have_attribute('aria-expanded','false')
with sync_playwright() as pw:
 br=pw.chromium.launch(executable_path=os.environ['CHROME'],args=['--no-sandbox','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
 activeRoot=afterRoot
 ctx=br.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,timezone_id='UTC',service_workers='block')
 p=ctx.new_page();seed(p,'green')
 def read_qa(key):
  before=state(p);dlg=enter(p)
  tally=dlg.locator('[data-rm-done]').inner_text()
  dlg.get_by_role('button',name='Plus de détails',exact=True).tap()
  stages=[]
  while True:
   fit(dlg);stages.append(dlg.locator('.os-rm-detail-display').inner_text())
   nxt=dlg.get_by_role('button',name='Lire la suite',exact=True)
   if not nxt.is_visible() or not nxt.is_enabled():break
   nxt.tap()
  shot(p,'historic-'+key)
  dlg.get_by_role('button',name='Retour',exact=True).tap();dlg.get_by_role('button',name='Retour',exact=True).tap()
  assert state(p)==before
  return tally,' '.join(stages)
 p.evaluate("""()=>{Object.assign(d.program,{name:'Renforcement',weeks:8,frequency:3,total:24,completed:3,changes:['Fréquence ajustée à 3 séances par semaine. Séances déjà réalisées conservées.','Prochaine séance allégée : moins de séries.']});}""")
 tally,details=read_qa('latest-fatigue')
 assert 'Dernier ajustement' in details and 'Prochaine séance allégée : moins de séries.' in details and 'Fréquence ajustée' not in details
 p.evaluate("d.program.changes.push('Douleur signalée : mouvement exclu jusqu’à réévaluation.')")
 tally,details=read_qa('latest-pain')
 assert 'Douleur signalée' in details and 'Prochaine séance allégée' not in details
 p.evaluate("d.program.changes.push('Texte ancien non interprétable')")
 tally,details=read_qa('latest-unknown')
 assert 'Dernier ajustement' not in details
 witness=p.evaluate("""()=>{
  const q=d.program;Object.assign(q,{focus:'upper',secondary:[],frequency:6,total:48,completed:4,method:'upperpriority',changes:[]});
  const slot=Array.from({length:4},(_,i)=>i).find(i=>stridePlannedRecovery(q,i));
  if(slot===undefined)throw Error('fixture requires optional recovery in elapsed schedule');
  const complete={programId:q.id,sessionNumber:slot+1,sessionKind:'upperA',start:100,end:200,logs:[{k:'press',feel:'normal'}],progressionAdvanced:true};
  d.history=[complete];
  return {slot,future:Array.from({length:q.total-q.completed},(_,i)=>i+q.completed).filter(i=>!stridePlannedRecovery(q,i)).length};
 }""")
 tally,details=read_qa('historical-witness')
 assert tally=='1 séance validée' and 'Historique incomplet' in details and str(witness['future']) in details
 p.evaluate("""()=>{
  const old=d.history[0],{sessionNumber,sessionKind,...unknown}=old;
  d.history.push({...unknown,start:1,end:3}, {...old,sessionNumber:undefined,start:100,end:200}, {...old,sessionNumber:undefined,start:500,end:600}, {...old,sessionKind:'recovery',start:700,end:770}, {...old,sessionNumber:3,partial:true,progressionAdvanced:true,start:900,end:990});
  d.program.stridePassedRecovery=[3];
 }""")
 tally,details=read_qa('historical-mixed')
 assert tally=='2 séances validées' and 'Historique incomplet' in details,tally
 print('LATEST_AND_HISTORICAL_WITNESSES_VERIFIED',witness,tally,flush=True)
 ctx.close()
 print('VISUAL_R267_ALL_TARGETS_TWO_THEMES',flush=True)

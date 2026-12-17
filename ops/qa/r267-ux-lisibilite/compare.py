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
 for w,h in [(320,568),(390,844),(430,932),(667,375)]:
  for theme in ['green','purple']:
   got={}
   for stage,activeRoot in [('A',root),('B',afterRoot)]:
    ctx=br.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True,timezone_id='UTC',service_workers='block')
    p=ctx.new_page();p.set_default_timeout(12000);errs=[];p.on('pageerror',lambda e:errs.append(str(e)))
    key=f'{stage}-{theme}-{w}'
    seed(p,theme)
    before=state(p)
    try:
     dlg=enter(p)
     shot(p,key+'-programme')
     if stage=='B':
      fit(dlg)
      for attr,text,ctl in [('[data-rm-name]',TITLE,'Lire l’intitulé complet'),('.os-rm-why',REASON,'Lire la note du Coach')]:
       item=dlg.locator(attr)
       if item.is_visible():
        assert item.evaluate('e=>e.scrollHeight<=e.clientHeight+1&&e.scrollWidth<=e.clientWidth+1')
        assert text in item.inner_text()
       else:
        control=dlg.get_by_role('button',name=ctl,exact=True);expect(control).to_be_visible();control.tap()
        pieces,_,_=read(p,dlg,key,stage,'direct-title' if attr=='[data-rm-name]' else 'direct-why')
        assert parse_by_words(' '.join(pieces))==parse_by_words(text)
        dlg.get_by_role('button',name='Retour',exact=True).tap();expect(control).to_be_focused()
     if stage=='B':validated_detail(p,dlg,key)
     dlg.get_by_role('button',name='Plus de détails' if stage=='B' else 'Plan détaillé',exact=True).tap()
     pieces,counts,lanes=read(p,dlg,key,stage,'detail')
     assert parse_by_words(TITLE) in parse_by_words(' '.join(pieces))
     text=parse_by_words(' '.join(pieces))
     assert (parse_by_words(REASON) in text) == (stage=='A')
     if stage=='B':assert 'cette semaine prévoit' in text
     got[stage]={'pages':len(counts),'counts':counts,'lanes':lanes}
     dlg.get_by_role('button',name='Retour',exact=True).tap()
     dlg.get_by_role('button',name='Voir mon parcours',exact=True).tap()
     week=p.locator('#strideJourneyWeek')
     p.get_by_role('button',name='Semaines',exact=True).tap();week.select_option('1')
     shot(p,key+'-parcours')
     p.locator('[data-stride-journey-week-rows] > button:visible').first.tap()
     preview=p.locator('#strideUpcomingSession[open]');expect(preview).to_be_visible()
     preview.get_by_role('button',name='Retour au parcours').tap()
     expect(week).to_have_value('1')
     assert state(p)==before and not errs,errs
     # Real start adds the fourth Parcours tab; do not seed the active reader.
     route(p,'home');p.get_by_role('button',name='C’est parti',exact=False).first.tap();p.wait_for_function('!!d.active')
     p.evaluate("d.active.sessionName='Renforcement musculaire complet avec progression des mouvements repères pour le haut du corps';show('journey')")
     tl=tab_lines(p);shot(p,key+'-parcours-actif')
     if stage=='B':
      bounds=p.locator('.ux266-journey').evaluate("e=>[e.getBoundingClientRect().bottom,document.querySelector('body > nav').getBoundingClientRect().top,e.scrollWidth,e.clientWidth]")
      assert bounds[0]<=bounds[1]+1 and bounds[2]<=bounds[3]+1,bounds
      assert len(tl)==4 and all(x['lines']==1 and min(x['min'],x['h'])>=44 for x in tl),tl
      activa=state(p)
      dlg=enter(p);fit(dlg);expect(dlg.get_by_text('Ajustements après la séance en cours.')).to_be_visible()
      shot(p,key+'-programme-actif')
      dlg.get_by_role('button',name='Retour',exact=True).tap()
      assert state(p)==activa
      p.evaluate("d.active=null;d.program=null;show('home')")
      dlg=enter(p);fit(dlg);expect(dlg.get_by_role('button',name='Définir mes objectifs')).to_be_visible()
      shot(p,key+'-programme-vide')
     print('UI',key,json.dumps({'tabs':tl,**got[stage]}),flush=True)
    except Exception:
     shot(p,key+'-echec');print(dlg.locator('.os-rm-main').inner_text(),flush=True);raise
    finally:ctx.close()
   if w==667:assert max(got['B']['lanes'])==2
  # Standard case plus a partial attempt that did advance and duplicate historical completion.
 for w,h,theme in [(390,844,'green'),(430,932,'purple'),(320,568,'purple'),(667,375,'green')]:
  ctx=br.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True,timezone_id='UTC',service_workers='block')
  p=ctx.new_page();seed(p,theme)
  p.evaluate("""()=>{
   Object.assign(d.program,{name:'Renforcement haut du corps',focus:'upper',secondary:['core','chest'],reason:'Note ancienne : trois séances corps entier.',completed:7,changes:[]});
   const complete=i=>({start:100*i,end:100*i+50,programId:d.program.id,sessionNumber:i,sessionKind:'upperA',logs:[{feel:'normal'}]});
   d.history=[complete(1),complete(1),{...complete(2),partial:true,progressionAdvanced:true},complete(3),...[4,5,6,7].map(i=>({...complete(i),partial:true,progressionAdvanced:true}))];
   show('home');
  }""")
  before=state(p);dlg=enter(p);fit(dlg)
  expect(dlg.get_by_text('2 / 24 séances validées',exact=True)).to_be_visible()
  expect(dlg.locator('[data-rm-week]')).to_have_text('Semaine 3 sur 8')
  dlg.get_by_role('button',name='Plus de détails',exact=True).tap()
  if w in (390,430):
   expect(dlg.locator('.os-rm-dots button')).to_have_count(2)
   expect(dlg.get_by_text('Répartition · semaine 3',exact=True)).to_be_visible()
   fit(dlg);shot(p,f'programme-standard-{theme}-{w}-programme')
   dlg.get_by_role('button',name='Lire la suite',exact=True).tap()
   expect(dlg.get_by_text('Ta progression',exact=True)).to_be_visible()
   strategy=dlg.locator('.os-rm-detail-display').inner_text()
   assert 'cette semaine prévoit' in strategy and 'Note ancienne' not in strategy,strategy
   expect(dlg.locator('.os-rm-detail-display').get_by_text('Semaine 1',exact=True)).to_be_visible()
   expect(dlg.get_by_text('En cours',exact=True)).to_have_count(1)
   expect(dlg.get_by_text('Dernier ajustement',exact=True)).to_have_count(0)
   fit(dlg);shot(p,f'programme-standard-{theme}-{w}-phases')
  assert state(p)==before
  ctx.close()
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

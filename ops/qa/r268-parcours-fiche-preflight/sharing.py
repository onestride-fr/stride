from pathlib import Path
import os,sys
os.environ['QA_LEVEL']='regular'
exec(Path('fixture.py').read_text().split('\ntry:\n with sync_playwright()',1)[0])
from playwright.sync_api import expect
arm=sys.argv[3]
def setup(p):
 prep(p)
 p.evaluate("""()=>{
  const plan={plan:['press','row'],details:{press:{sets:2,reps:'8–12',rest:60},row:{sets:2,reps:'8–12',rest:60}},videoMeta:{},target:30,duration:25,kind:'gym',focus:'upper'};
  d.strideDemoShares=[{id:'share-a',status:'accepted',senderName:'Témoin Alpha',plan},{id:'share-b',status:'accepted',senderName:'Témoin Beta',plan},{id:'share-r',status:'refused',senderName:'Témoin Refus',answered:Date.now(),plan}];
  strideSharedHomeSet('program');save();
 }""")
def state(p):return p.evaluate("JSON.stringify([d.program,d.active,d.history,d.strideDemoShares,d.strideSessionOrders,localStorage.getItem(profileKey)])")
def journey(p):p.locator('body > nav button[data-route=journey]').tap()
def bcard(p,new):
 if new:
  button=p.get_by_role('button',name='Séances partagées (2)',exact=False)
  adjust=p.get_by_role('button',name='Ajuster mon programme',exact=True)
  bb,ab=button.bounding_box(),adjust.bounding_box()
  assert min(bb['height'],bb['width'],ab['height'],ab['width'])>=43.5,(bb,ab)
  overlap=max(bb['x'],ab['x'])<min(bb['x']+bb['width'],ab['x']+ab['width']) and max(bb['y'],ab['y'])<min(bb['y']+bb['height'],ab['y']+ab['height'])
  assert not overlap,(bb,ab)
  shell=p.locator('.os-par').evaluate("e=>[e.scrollWidth,e.clientWidth]")
  assert shell[0]<=shell[1]+1,shell
  p.screenshot(path=f'screens/sharing-parcours-{p.viewport_size["width"]}-'+('active' if p.evaluate('!!d.active') else 'future')+'.png')
  button.tap()
  dlg=p.locator('.os-par-extras[open]')
  expect(dlg).to_contain_text('Témoin Alpha')
  dlg.get_by_role('button',name='Carte suivante').tap()
  return dlg.locator('.journey-summary').filter(has_text='Témoin Beta')
 p.get_by_role('button',name='Options',exact=True).tap()
 return p.locator('[data-ux-options] > .journey-summary').filter(has_text='Témoin Beta')
def inspect(p,card,active):
 expect(card).to_be_visible()
 card.get_by_role('button',name='Voir les exercices').tap()
 dlg=p.locator('#strideSharePreview[open]')
 expect(dlg).to_contain_text('Témoin Beta')
 if active:
  expect(dlg.locator('[data-route-handle]')).to_have_count(0)
  expect(dlg.get_by_role('button',name='Démarrer',exact=False)).to_have_count(0)
 dlg.get_by_role('button',name='Fermer').tap()
with sync_playwright() as pw:
 br=pw.chromium.launch(executable_path=os.environ['CHROME'],args=['--no-sandbox','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
 for w,h in ([(390,844)] if arm=='stock' else [(390,844),(320,568),(667,375)]):
  ctx=br.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True,service_workers='block')
  p=ctx.new_page();p.set_default_timeout(9000);setup(p)
  new=arm=='r269'
  journey(p);before=state(p)
  card=bcard(p,new);inspect(p,card,False)
  assert state(p)==before
  card.get_by_role('button',name='Afficher sur l’accueil').tap()
  assert p.evaluate("strideSharedHomeSelection.choice")=='share-b'
  assert state(p)==before
  if new:expect(p.locator('.os-par-extras[open]')).to_have_count(0)
  p.evaluate("""()=>{strideSharedHomeSet('program');d.active={plan:['press','row'],prescription:{press:{sets:2},row:{sets:2}},start:Date.now(),logs:[],i:0,coachNotes:['Allègement test : moins de séries.'],sessionName:'Séance témoin',programId:d.program.id,sessionNumber:1};show('home')}""")
  journey(p);before=state(p);card=bcard(p,new);inspect(p,card,True)
  expect(card.get_by_role('button',name='Afficher sur l’accueil')).to_have_count(0)
  if new:
   dlg=p.locator('.os-par-extras[open]')
   dlg.get_by_role('button',name='Carte suivante').tap()
   expect(dlg).to_contain_text('Allègement test : moins de séries.')
   p.screenshot(path=f'screens/sharing-active-{w}.png')
   dlg.get_by_role('button',name='Retour au parcours').tap()
   expect(p.get_by_role('button',name='Séances partagées (2) et adaptations du Coach',exact=True)).to_be_focused()
  assert state(p)==before
  p.evaluate("""()=>{d.active=null;d.strideDemoShares.push({...structuredClone(d.strideDemoShares[0]),id:'share-p',status:'pending',senderName:'Témoin Attente'});show('home');strideDemoInvitePrompt()}""")
  modal=p.locator('#strideShareInvite[open]');expect(modal).to_contain_text('Témoin Attente')
  modal.get_by_role('button',name='Refuser',exact=True).tap()
  p.locator('body > nav button[data-route=history]').tap()
  expect(p.locator('[data-stride-refusal=share-r]')).to_be_visible()
  expect(p.locator('[data-stride-refusal=share-p]')).to_be_visible()
  print('PARCOURS_SHARING_AND_COACH_CONTINUITY',arm,w,h,flush=True)
  ctx.close()

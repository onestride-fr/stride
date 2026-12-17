from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright,expect
import os,threading
ROOT=Path('demo2').resolve()
class Handler(SimpleHTTPRequestHandler):
 def __init__(self,*a,**kw): super().__init__(*a,directory=str(ROOT),**kw)
 def log_message(self,*a): pass
srv=ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=srv.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{srv.server_port}/'
def seed(page,theme,case):
 page.goto(url,wait_until='domcontentloaded')
 page.evaluate("""([theme,scenario])=>{
  d={gym:'QA',birthDate:'1990-07-01',strideGymConfirmed:true,strideGoalsConfirmed:true,strideProgramRemoved:true,level:'regular',focus:'glutes',secondary:['upper'],theme,lastDuration:55,history:[],health:[],photos:[],readiness:[],settings:{},coachScreen:'none',active:null,externalSports:scenario==='external'?[{id:5,type:'racket',date:Date.now()-3600000,minutes:60,effort:'moderate'}]:[]};
  gyms={QA:{present:['bike','press','row','leg','hip','abduct','ham','dead','lat','pec'],absent:[]}};
  profiles={current:'qa-user',items:{'qa-user':{name:'Fictif QA',data:d}}};
  if(scenario!=='empty'){
    d.program=strideProgramDraft(4,3,undefined,Date.now(),'qa-program');
    d.program.reason='La priorité fessiers garde un travail du haut du corps.';
  }
  if(scenario==='active')d.active={plan:['hip','leg'],i:0,s:0,sessionName:'Bas du corps',programId:d.program.id,sessionNumber:1,logs:[],skipEvents:[],skips:[],deferred:[],prescription:{hip:{sets:3,reps:'8–12'},leg:{sets:3,reps:'8–12'}},start:Date.now(),rest:0};
  save();bootProfile();
 }""",[theme,case])
def nav(p,k):p.locator(f'nav [data-route="{k}"]').click()
def data(p):return p.evaluate("""()=>({stored:localStorage.getItem(profileKey),current:JSON.stringify({program:d.program,active:d.active,history:d.history,externalSports:d.externalSports})})""")
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ['STRIDE_CHROMIUM'],args=['--no-sandbox','--disable-dev-shm-usage','--no-proxy-server','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
 for theme,case,width,height in [('green','pristine',320,568),('purple','active',667,375),('purple','external',390,844),('green','empty',390,844)]:
  ctx=b.new_context(viewport={'width':width,'height':height},service_workers='allow')
  p=ctx.new_page();p.set_default_timeout(8000)
  seed(p,theme,case)
  before=data(p)
  card=p.locator('button[data-stride-program-roadmap]')
  card.click();dlg=p.locator('#strideProgramRoadmap[open]')
  expect(dlg.get_by_role('heading',name='Mon programme')).to_be_focused()
  if case=='empty':
   expect(dlg.get_by_text('Aucun programme en cours.')).to_be_visible()
  else:
   expect(dlg).to_contain_text('3 créneaux par semaine')
   expect(dlg).to_contain_text('55 min')
   expect(dlg).to_contain_text('La priorité fessiers garde un travail du haut du corps.')
   expect(dlg.get_by_text('Phases',exact=True)).to_have_count(0)
   dlg.get_by_role('button',name='Détails du programme et calendrier').click()
   classic=p.locator('#programdialog[open]')
   expect(classic.locator('.programcalendar')).to_be_visible()
   classic.get_by_role('button',name='Retour',exact=True).click()
   card.click()
  p.locator('#strideProgramRoadmap[open]').get_by_role('button',name='Retour',exact=True).click()
  expect(card).to_be_focused()
  nav(p,'journey')
  if case=='active':
   expect(p.get_by_role('button',name='Reprendre l’exercice →')).to_be_visible()
   expect(p.get_by_text('Itinéraire de la séance')).to_be_visible()
   p.locator('button.journey-step.current').click()
   expect(p.locator('#strideExerciseInfo[open]')).to_be_visible()
   p.locator('#strideExerciseInfo[open]').get_by_role('button',name='Retour à la liste').click()
  elif case=='empty':
   expect(p.get_by_text('Aucun programme en cours.')).to_be_visible()
   expect(p.locator('main progress')).to_have_count(0)
  else:
   expect(p.get_by_role('button',name='Voir et organiser les exercices')).to_be_visible()
   timeline=p.locator('details[data-stride-program-timeline]')
   expect(timeline).not_to_have_attribute('open','')
   timeline.locator('summary').click();expect(timeline).to_have_attribute('open','')
   expect(timeline.get_by_text('Semaine 4',exact=True)).to_be_visible()
   if case=='external':
    expect(p.locator('[data-stride-external-activity]')).to_contain_text('Padel / raquette')
    expect(p.locator('[data-stride-external-activity]')).to_contain_text('Ne compte pas')
  assert data(p)==before
  assert p.evaluate('document.documentElement.scrollWidth <= innerWidth')
  # Genuine offline reload after the r265 service worker has controlled this document.
  if case=='pristine':
   p.wait_for_function('!!navigator.serviceWorker.controller',timeout=15000)
   ctx.set_offline(True);p.reload(wait_until='domcontentloaded')
   card.click();expect(p.locator('#strideProgramRoadmap[open]')).to_be_visible()
   assert data(p)==before
  print(case,theme,width,height,'PASS')
  ctx.close()
 b.close()

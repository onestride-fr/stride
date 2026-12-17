from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright,expect
import os,threading,sys
roots=list(map(Path,sys.argv[1:3]))
def serve(root):
 class Handler(SimpleHTTPRequestHandler):
  def __init__(self,*a,**kw):super().__init__(*a,directory=str(root),**kw)
  def log_message(self,*a):pass
 srv=ThreadingHTTPServer(('127.0.0.1',0),Handler)
 threading.Thread(target=srv.serve_forever,daemon=True).start()
 return f'http://127.0.0.1:{srv.server_port}/'
def seed(page,url,theme,case):
 page.goto(url,wait_until='domcontentloaded')
 page.evaluate("""([theme,scenario])=>{
  d={gym:'QA',birthDate:'1990-07-01',strideGymConfirmed:true,strideGoalsConfirmed:true,strideProgramRemoved:true,level:'regular',focus:'glutes',secondary:['upper'],theme,lastDuration:55,history:[],health:[],photos:[],readiness:[],settings:{},coachScreen:'none',active:null};
  gyms={QA:{present:['bike','press','row','leg','hip','abduct','ham','dead','lat','pec'],absent:[]}};
  profiles={current:'qa-user',items:{'qa-user':{name:'Fictif QA',data:d}}};
  if(scenario!=='empty'){d.program=strideProgramDraft(12,3,undefined,Date.now(),'qa-program');d.program.reason='Programme de test.'}
  if(scenario==='progress'||scenario==='active'){
   d.program.completed=4;
   for(let i=0;i<4;i++) d.history.push({plan:['hip'],i:1,s:0,sessionName:'Historique QA',programId:d.program.id,sessionNumber:i+1,logs:[{k:'hip',kg:18,reps:9,feel:'normal'}],skipEvents:[],skips:[],deferred:[],prescription:{hip:{sets:1,reps:'8–12'}},start:Date.now()-(5-i)*86400000,end:Date.now()-(5-i)*86400000+120000,rest:0});
  }
  if(scenario==='active')d.active={plan:['hip','leg'],i:0,s:0,sessionName:'Bas du corps QA',programId:d.program.id,sessionNumber:5,logs:[],skipEvents:[],skips:[],deferred:[],prescription:{hip:{sets:3,reps:'8–12'},leg:{sets:3,reps:'8–12'}},start:Date.now(),rest:0};
  save();bootProfile();
 }""",[theme,case])
def nav(p,k):p.locator(f'nav [data-route="{k}"]').click()
def data(p):return p.evaluate("""()=>({raw:localStorage.getItem(profileKey),p:JSON.stringify([d.program,d.active,d.history]),keys:Object.keys(localStorage).sort()})""")
def visible_no_overflow(p):assert p.evaluate('document.documentElement.scrollWidth <= innerWidth')
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ['STRIDE_CHROMIUM'],args=['--no-sandbox','--disable-dev-shm-usage','--no-proxy-server','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
 baseline,candidate=[serve(x) for x in roots]
 signatures=[]
 for base,url in [(True,baseline),(False,candidate)]:
  for theme,case,w,h in [('green','empty',320,568),('green','pristine',320,568),('purple','progress',390,844),('purple','active',667,375)]:
   ctx=b.new_context(viewport={'width':w,'height':h},service_workers='allow');p=ctx.new_page();p.set_default_timeout(8000)
   seed(p,url,theme,case);before=data(p);nav(p,'journey')
   selector=p.locator('#strideJourneyWeek')
   if case=='empty':
    expect(p.get_by_text('Aucun programme en cours.')).to_be_visible();expect(selector).to_have_count(0)
   elif base:
    expect(selector).to_have_count(0)
    arc=p.locator('[data-stride-program-timeline]')
    if case=='active':expect(arc).to_have_count(0);expect(p.get_by_text('Itinéraire de la séance')).to_be_visible()
    else:expect(arc.locator('.journey-week')).to_have_count(12)
   else:
    rows=p.locator('[data-stride-journey-week-rows]')
    initial='0' if case=='pristine' else '1';expect(selector).to_have_value(initial)
    expect(selector.locator('option')).to_have_count(12);expect(rows.locator('.journey-step')).to_have_count(3)
    if case=='active':
     expect(p.get_by_text('Itinéraire de la séance')).to_be_visible()
     p.get_by_role('button',name='Consulter une semaine').click();expect(selector).to_be_focused()
     expect(rows.locator('button.current')).to_be_visible()
    selector.select_option('11');expect(rows.get_by_role('heading',name='Semaine 12')).to_be_visible()
    expect(rows.locator('.journey-step')).to_have_count(3);expect(p.locator('.journey-week')).to_have_count(1)
    if case=='active':
     expect(rows.locator('button.future')).to_have_count(0)
     expect(p.get_by_text('Séance en cours : semaine 2',exact=False)).to_be_visible()
     p.get_by_role('button',name='Reprendre l’exercice →').click()
     expect(p.locator('.routework')).to_be_visible()
     p.locator('button.routejourneybutton').first.click();expect(selector).to_have_value('1')
    else:
     rows.locator('button.future').last.click()
     expect(p.locator('#strideUpcomingSession[open]')).to_contain_text('Séance 36')
     p.get_by_role('button',name='Retour au parcours').click();expect(selector).to_have_value('11')
     if case=='progress':
      selector.select_option('0');rows.locator('button.complete').last.click()
      expect(p.locator('.sessiondetail')).to_be_visible()
      p.get_by_role('button',name='Retour au Parcours · semaine 1').click();expect(selector).to_have_value('0');expect(selector).to_be_focused()
    if case=='pristine':
     p.wait_for_function('!!navigator.serviceWorker.controller',timeout=15000)
     ctx.set_offline(True);p.reload(wait_until='domcontentloaded');nav(p,'journey')
     expect(selector).to_have_value('0');selector.select_option('11');expect(rows.locator('.journey-step')).to_have_count(3)
   visible_no_overflow(p)
   assert data(p)==before
   print('A' if base else 'B',case,w,h,'OK byte-for-byte')
   if case=='pristine':
    ctx.set_offline(False)
    nav(p,'home')
    p.get_by_role('button',name='C’est parti →').click()
    p.wait_for_function('d.active?.plan?.length>0&&document.body.dataset.page==="train"',timeout=10000)
    signatures.append(p.evaluate("""()=>({plan:d.active.plan,prescription:d.active.prescription,completed:d.program.completed,journal:d.history.length})"""))
    assert signatures[-1]['completed']==0 and signatures[-1]['journal']==0
    p.locator('button.routejourneybutton').first.click()
    expect(p.get_by_text('Itinéraire de la séance')).to_be_visible()
    if not base:expect(selector).to_have_value('0')
    print('native start, no Journal mutation', 'A' if base else 'B')
   ctx.close()
 assert signatures[0]==signatures[1],str(signatures)
 print('identical native plan and prescription A/B')
 b.close()

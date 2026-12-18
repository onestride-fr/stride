from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from threading import Thread
from functools import partial
from playwright.sync_api import sync_playwright,expect
import os
root=Path(__file__).parent
srv=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=root/'site/demo2'))
Thread(target=srv.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{srv.server_port}/'
def state(p):return p.evaluate("JSON.stringify([d.program,d.history,d.active,d.strideSessionOrders])")
fixture="""([f,started,active,theme])=>{
 const gym='QA',focus='legs';
 d={gym,focus,secondary:[],level:'regular',birthDate:'1984-07-12',strideGymConfirmed:true,strideGoalsConfirmed:true,
    lastDuration:60,history:[],settings:{},coachScreen:'none',health:[],theme};
 profiles={current:'qa',items:{qa:{name:'QA fictif',data:d}}};gyms={[gym]:{present:['bike','leg','ham','hip','row','press'],absent:[]}};
 createProgram(8,f);d.program.strideWeekdays=(f===7?[1,2,3,4,5,6,0]:[1,3,5]);
 if(started){d.program.completed=1;d.history=[{programId:d.program.id,sessionNumber:1,sessionName:'Référence historique',start:Date.now()-4000,end:Date.now()-1000,logs:[{k:'press',kg:20,reps:9,feel:'normal'}],plan:['press']}];}
 if(active)d.active={plan:['press'],prescription:{press:{sets:2}},start:Date.now(),logs:[],i:0,programId:d.program.id,sessionNumber:d.program.completed+1,sessionName:'Séance témoin',coachNotes:['Note témoin']};
 save();bootProfile();show('home');
}"""
def measure(p):
 return p.locator('.os-par-fixed-adjust button').evaluate("""e=>({y:e.getBoundingClientRect().top,css:[...['#app','.os-par','.os-par-main','.os-par-content','.routehead','.os-par-week','.os-par-rail'].map(s=>{let q=document.querySelector(s),r=q.getBoundingClientRect(),t=getComputedStyle(q);return [s,r.top,r.bottom,t.padding,t.margin]}),getComputedStyle(e).height,getComputedStyle(e).minHeight,getComputedStyle(e).padding,getComputedStyle(e).lineHeight,getComputedStyle(e.querySelector('svg')).height,e.parentElement.getBoundingClientRect().height],b:e.getBoundingClientRect().bottom,v:innerHeight,n:document.querySelector('body>nav').getBoundingClientRect().top,rows:[...document.querySelectorAll('.os-ag-day:not(.ux266-offpage)')].map(e=>e.getBoundingClientRect().bottom),p:document.getElementById('app').scrollHeight-document.getElementById('app').clientHeight,dots:document.querySelector('.os-par-week .ux266-pager')?.hidden})""")
with sync_playwright() as pw:
 br=pw.chromium.launch(executable_path=os.environ['CHROME'],args=['--no-sandbox','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
 for w,h in [(320,568),(390,844),(430,932),(667,375)]:
  c=br.new_context(viewport={'width':w,'height':h},is_mobile=True,has_touch=True,service_workers='block')
  c.route('**/*',lambda r:r.continue_() if r.request.url.startswith(url) else r.abort())
  p=c.new_page();p.set_default_timeout(5000);p.goto(url,wait_until='domcontentloaded')
  positions=[]
  for f in [3,7]:
   p.evaluate(fixture,[f,False,False,'purple' if w==390 else 'green'])
   p.locator('body > nav button[data-route=journey]').tap()
   btn=p.locator('.os-par-fixed-adjust button')
   assert btn.locator('svg').count()==1
   m=measure(p);positions.append(m['y'])
   print('footer',w,h,f,m,flush=True)
   assert m['b']<=m['n']+1 and m['n']-m['b']<=20 and max(m['rows'])<=m['y']+1 and len(m['rows'])==7 and m['p']<=1
   p.locator('[data-par-week="1"]').tap()
   assert abs(measure(p)['y']-m['y'])<2
   before=state(p);btn.tap()
   dlg=p.locator('#osAdjustProgramme[open]');expect(dlg.get_by_role('heading',name='Ajuster mon programme')).to_be_visible()
   assert dlg.evaluate('x=>x.scrollHeight-x.clientHeight')<=1
   if f==3: p.screenshot(path=f'adjust-{w}x{h}.png')
   assert dlg.locator('button[type=submit]').is_disabled()
   dlg.locator('select').select_option('12')
   assert dlg.locator('[data-weeks]').inner_text()=='12'
   dlg.get_by_role('button',name='Retour',exact=True).tap()
   assert state(p)==before
  assert abs(positions[0]-positions[1])<2
  p.evaluate(fixture,[3,True,False,'green']);p.locator('body > nav button[data-route=journey]').tap();p.locator('.os-par-fixed-adjust button').tap()
  dlg=p.locator('#osAdjustProgramme[open]');assert dlg.get_by_role('radio',name='4 séances par semaine').is_disabled()
  orig=p.evaluate("JSON.stringify([d.program.id,d.history,d.active,d.program.strideWeekdays])")
  dlg.locator('select').select_option('12');dlg.locator('[type=submit]').tap();assert not dlg.count()
  p.reload(wait_until='domcontentloaded')
  assert p.evaluate("JSON.stringify([d.program.id,d.history,d.active,d.program.strideWeekdays])")==orig
  assert p.evaluate("[d.program.weeks,d.program.frequency,d.program.total]")==[12,3,36]
  p.evaluate(fixture,[3,True,True,'green']);p.locator('body > nav button[data-route=journey]').tap();p.locator('.os-par-fixed-adjust button').tap()
  expect(dlg).to_contain_text('Termine ta séance en cours')
  assert dlg.locator('[type=submit]').is_disabled()
  dlg.get_by_role('button',name='Retour',exact=True).tap()
  p.evaluate(fixture,[3,False,False,'green']);p.evaluate("strideProgramRoadmap()")
  p.locator('[data-rm-adjust]').tap();expect(dlg).to_be_visible()
  dlg.locator('select').select_option('12')
  dlg.get_by_role('radio',name='4 séances par semaine').check()
  p.once('dialog',lambda a:a.accept())
  dlg.locator('[type=submit]').tap();expect(p.locator('#strideProgramRoadmap[open]')).to_be_visible()
  assert p.evaluate("[d.program.weeks,d.program.frequency,d.program.total]")==[12,4,48]
  if w==390:
   p.locator('#strideProgramRoadmap').evaluate('el=>el.close()')
   p.evaluate(fixture,[3,True,False,'green'])
   p.evaluate('d.program.completed=17; save()')
   p.locator('body > nav button[data-route=journey]').tap();p.locator('.os-par-fixed-adjust button').tap()
   assert dlg.locator('option[value="4"]').evaluate("o=>o.disabled") and dlg.locator('option[value="5"]').evaluate("o=>o.disabled")
   dlg.locator('select').select_option('12')
   p.evaluate("(()=>{const s=JSON.parse(localStorage.getItem(profileKey));s.items.qa.data.program.changes.push('Changement dans un autre onglet');localStorage.setItem(profileKey,JSON.stringify(s));})()")
   dlg.locator('[type=submit]').tap();expect(dlg).to_contain_text('Aucun changement enregistré')
   assert p.evaluate("JSON.parse(localStorage.getItem(profileKey)).items.qa.data.program.changes.at(-1)")=='Changement dans un autre onglet'
   dlg.get_by_role('button',name='Retour',exact=True).tap()
   p.evaluate(fixture,[3,False,False,'green'])
   p.locator('body > nav button[data-route=journey]').tap();p.locator('.os-par-fixed-adjust button').tap()
   dlg.locator('select').select_option('12');p.evaluate("()=>{window.originalSetItem=Storage.prototype.setItem; Storage.prototype.setItem=function(k,v){if(k===profileKey)throw Error('Quota fictif');return originalSetItem.call(this,k,v);};}")
   dlg.locator('[type=submit]').tap();expect(dlg).to_contain_text('Aucun changement enregistré')
   assert p.evaluate('d.program.weeks')==8
   p.evaluate('()=>{Storage.prototype.setItem=originalSetItem}')
  c.close()
 br.close()
print('PASS: 4 viewports; 8 agendas; exact-week navigation; no writes on cancel; durability; active guard; new frequency; programme entry.')

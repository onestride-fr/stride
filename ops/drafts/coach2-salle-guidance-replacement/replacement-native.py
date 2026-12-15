from pathlib import Path
from playwright.sync_api import sync_playwright
import sys,mimetypes,json
root,bin,build=map(Path,sys.argv[1:4])
expect_fixed=sys.argv[4]=='fixed'
fixture="""()=>{
 const t=Date.now(),gym='ON AIR Pessac';
 d={birthDate:'1984-05-21',gym,strideGymConfirmed:true,level:'regular',coachScreen:'none',lastDuration:45,history:[],settings:{},health:[],photos:[],strideResistanceExperience:'new',program:{id:'salle-replace',name:'Cycle témoin',started:t-8*86400000,completed:0,total:12,sessions:[],partialSessions:[],changes:[],weeks:6,frequency:2,focus:'back',secondary:[],coachSplit:'full'}};
 gyms[gym]={absent:[],present:['row','lat','press','leg','ham','bike','hip']};profiles={current:'test',items:{test:{name:'Témoin synthétique',data:d}}}; page='home';save();render();
}"""
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=str(bin),args=['--no-sandbox'])
 page=b.new_page(viewport={'width':390,'height':844},service_workers='block')
 prompts=[]
 def dialog(d):
  prompts.append(d.message)
  d.accept('Varier le mouvement' if d.type=='prompt' else None)
 page.on('dialog',dialog)
 def route(r):
  if not r.request.url.startswith('http://stride.test/'):return r.abort()
  name=r.request.url.split('stride.test/',1)[1].split('?',1)[0]
  f=build if name=='demo2/index.html' else root/name
  return r.fulfill(body=f.read_bytes(),content_type=mimetypes.guess_type(str(f))[0] or 'application/octet-stream') if f.is_file() else r.fulfill(status=404,body='')
 page.route('**/*',route)
 def start():
  page.goto('http://stride.test/demo2/index.html',wait_until='domcontentloaded',timeout=20000)
  page.evaluate(fixture)
  page.get_by_role('button',name='C’est parti',exact=False).first.click(timeout=6500)
  page.wait_for_function('!!d.active',timeout=8000)
  assert page.evaluate("d.active.plan.includes('row')")
  page.evaluate("()=>{d.active.i=d.active.plan.indexOf('row');render()}")
  page.get_by_role('button',name='Guide',exact=False).first.click(timeout=8000)
  assert 'poitrine stable' in page.locator('#techdialog .techcoach p').first.inner_text()
  page.locator('#techdialog button').last.click(timeout=6000)
  page.locator('#kg').fill('37')
  page.locator('#reps').fill('9')
  page.locator('#strideWorkSetAction').click(timeout=6500)
  assert page.evaluate("d.active.logs.length===1 && d.active.logs[0].kg===37 && d.active.s===1")
  page.evaluate("()=>{d.active.rest=0;render()}")
  return page.evaluate("()=>structuredClone(d.active.originalPrescription.row)")
 def result(path,original):
  assert page.evaluate("d.active.plan[d.active.i]==='lowrow'"),page.evaluate("d.active.plan")
  assert page.evaluate("d.active.logs.length===1 && d.active.logs[0].k==='row' && d.active.logs[0].kg===37")
  assert page.evaluate("d.active.originalPrescription.row")==original
  fresh=page.evaluate("d.active.prescription.lowrow")
  assert [fresh[k] for k in ('sets','rest','reps','minutes')]==[2,90,'8–12',6],fresh
  assert (fresh.get('techniqueGuidance') is None)==expect_fixed,fresh
  assert (('poitrine stable' not in fresh.get('intensity',''))==expect_fixed),fresh
  assert page.locator('#kg').input_value()!='37'
  page.get_by_role('button',name='Guide',exact=False).first.click(timeout=8000)
  guide=page.locator('#techdialog .techcoach p').first.inner_text()
  assert ('poitrine stable' not in guide)==expect_fixed,guide
  print(path,json.dumps(fresh,ensure_ascii=False),guide,flush=True)
 x=start()
 # Select native replacement after the first validated series.
 page.evaluate("()=>{gyms[d.gym].present.unshift('lowrow')}")
 page.get_by_role('button',name='Passer',exact=True).click(timeout=6000)
 page.get_by_role('button',name='Remplacer cet exercice',exact=False).click(timeout=6000)
 result('substitution-after-one-set',x)
 x=start()
 # Stop using the native header action and save a partial entry.
 page.evaluate("()=>show('home')")
 page.locator('#app button[onclick="stopSession()"]').click(timeout=6000)
 page.get_by_role('button',name='Enregistrer mon bilan',exact=True).click(timeout=6000)
 assert page.evaluate("!d.active && d.history.length===1 && d.history[0].partial")
 assert page.evaluate("d.history[0].originalPrescription.row")==x
 page.evaluate("""()=>{d.gym='Salle témoin B';d.strideGymConfirmed=true;gyms[d.gym]={present:['lowrow','lat','press','leg','ham','bike','hip'],absent:['row']};show('history')}""")
 page.locator('#app button[onclick*="sessionDetail("]').first.click(timeout=6500)
 page.get_by_role('button',name='Reprendre cette séance',exact=False).click(timeout=6500)
 page.wait_for_function("!!d.active && d.active.plan.includes('lowrow')",timeout=8000)
 page.evaluate("()=>{d.active.i=d.active.plan.indexOf('lowrow');d.active.s=d.active.pendingSets?.lowrow||0;render()}")
 result('resume-with-venue-substitution',x)
 assert len(prompts)>=3,prompts
 print('PASS',sys.argv[4],flush=True)

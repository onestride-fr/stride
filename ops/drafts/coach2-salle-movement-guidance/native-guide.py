from pathlib import Path
from playwright.sync_api import sync_playwright
import mimetypes,sys,json
root,bin,old=map(Path,sys.argv[1:4])
fixture="""({completed=0,mode='new',history='none',level='regular',gym='ON AIR Pessac',sport=0})=>{
 const t=Date.now(),days=86400000;
 const h=(k,delta)=>({gym,end:t-delta*days,feedback:{difficulty:'normal'},originalPrescription:{[k]:{reps:'8–12',sets:2}},logs:[1,2].map(setNumber=>({k,reps:9,kg:15,setNumber,status:'complete',feel:'normal'}))});
 let hist=history==='old'?[h('row',3000),h('row',2994),h('lat',2967),h('lat',2960)]:
 history==='incomplete'?[{...h('row',44),originalPrescription:{}}]:[];
 d={birthDate:'1984-05-21',gym,strideGymConfirmed:true,level,coachScreen:'none',lastDuration:45,history:hist,settings:{},health:[],photos:[],sportFrequency:sport,activity:sport?'padel':'none',program:{id:'salle-guide',name:'Cycle nouveau',started:t-8*days,completed,total:12,sessions:[],partialSessions:[],changes:[],weeks:6,frequency:2,focus:'back',secondary:[],coachSplit:'full'}};
 if(mode)d.strideResistanceExperience=mode;
 gyms[gym]={absent:[],present:['row','lat','press','leg','ham','bike','hip']}; profiles={current:'test',items:{test:{name:'Témoin synthétique',data:d}}}; page='home';save();render();
}"""
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=str(bin),args=['--no-sandbox'])
 page=b.new_page(viewport={'width':390,'height':844},service_workers='block')
 builds={}
 def route(r):
  if not r.request.url.startswith('http://stride.test/'):return r.abort()
  name=r.request.url.split('stride.test/',1)[1].split('?',1)[0]
  f=builds['html'] if name=='demo2/index.html' else root/name
  if not f.is_file():return r.fulfill(status=404,body='')
  return r.fulfill(body=f.read_bytes(),content_type=mimetypes.guess_type(str(f))[0] or 'application/octet-stream')
 page.route('**/*',route)
 def witness(build, k, case):
  builds['html']=build
  page.goto('http://stride.test/demo2/index.html',wait_until='domcontentloaded',timeout=20000)
  page.evaluate(fixture,case)
  page.get_by_role('button',name='C’est parti',exact=False).first.click(timeout=6500)
  page.wait_for_function('!!d.active',timeout=8000)
  plan=page.evaluate('d.active.plan')
  assert k in plan,(k,plan,case)
  page.evaluate("k=>{d.active.i=d.active.plan.indexOf(k);render()}",k)
  page.get_by_role('button',name='Guide',exact=False).first.click(timeout=8000)
  guide=page.locator('#techdialog .techcoach p').first.inner_text()
  assert page.locator('#techdialog').is_visible()
  spec=page.evaluate("""()=>({plan:d.active.plan,mins:d.active.mins,target:d.active.targetMinutes,dose:Object.fromEntries(Object.entries(d.active.prescription).map(([k,r])=>[k,{sets:r.sets,reps:r.reps,rest:r.rest,minutes:r.minutes}])),logs:d.active.logs.length,history:d.history.length,load:document.getElementById("kg")?.value||null,timer:d.active.cardioTimer||null,restClock:d.active.rest,planMinutes:d.active.plannedMinutes})""")
  assert spec['logs']==0
  print(k,case,guide,json.dumps(spec['dose'],ensure_ascii=False),flush=True)
  return guide,spec
 candidate=root/'demo2/index.html'
 for k,completed,hint in [('row',0,'poitrine stable'),('lat',1,'côtes')]:
  case={'completed':completed}
  prev,before=witness(old,k,case)
  current,after=witness(candidate,k,case)
  assert hint in current and hint not in prev
  assert before==after
  learned,spec=witness(candidate,k,{**case,'history':'old','mode':'returning','sport':2})
  assert 'Technique d’abord' not in learned
  assert spec['history']==4
  unspecified,_=witness(candidate,k,{**case,'mode':None,'sport':2})
  assert 'Technique d’abord' not in unspecified
 incomplete,_=witness(candidate,'row',{'history':'incomplete','completed':0})
 assert 'Technique d’abord' not in incomplete
 page.evaluate("()=>{d.coachScreen='hold'}")
 # A safety stop suppresses the custom advice even with a stored active flag.
 page.evaluate("()=>{d.active.prescription.row.techniqueGuidance=true;d.active.prescription.row.intensity=strideNormalTechniqueCue('row')}")
 assert page.evaluate("advice('row').includes('restriction')")
 assert not page.evaluate("advice('row').includes('poitrine stable')")
 print('PASS: row and lat exact keys in real launches; native Guide and unchanged plans/doses; 8-year continuity, unknown setting with padel and incomplete log abstention.')

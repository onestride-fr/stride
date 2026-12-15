from pathlib import Path
from playwright.sync_api import sync_playwright
import mimetypes,sys,json
root,bin=map(Path,sys.argv[1:3])
scenario=sys.argv[3]
assert scenario in ('repro','fixed')
expected={'repro':'712c0d0b8438ee763faa88106c8d8c01cd14342cb3afde04558ad3a1e4d67edf','fixed':'653aefe1321311ec1823417d3d6818badab849e8924a205c3451a722fd9ae217'}[scenario]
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

 page.set_default_timeout(7000)
 candidate=root/'demo2/index.html'
 from hashlib import sha256
 assert sha256(candidate.read_bytes()).hexdigest()==expected
 builds['html']=candidate
 page.add_init_script("window.offset=0; const realDateNow=Date.now.bind(Date); Date.now=()=>realDateNow()+window.offset")
 page.goto('http://stride.test/demo2/index.html',wait_until='domcontentloaded')
 page.evaluate(fixture,{'completed':0})
 page.get_by_role('button',name='C’est parti',exact=False).first.click()
 page.wait_for_function('!!d.active')
 assert 'row' in page.evaluate('d.active.plan')
 # Finish native timed warm-up. No active pointer or dose forced.
 while page.evaluate('d.active.plan[d.active.i]')!='row':
  pre=page.evaluate("({k:d.active.plan[d.active.i],timed:!!document.querySelector('#strideCardioAction'),rest:d.active.rest})")
  assert pre['timed'] or pre['rest'], pre
  if pre['rest']:
   page.evaluate('t=>window.offset+=Math.max(0,t-Date.now())+200',pre['rest'])
   page.locator('button[onclick="strideFinishExerciseRest(d.active)"]').click()
  else:
   page.locator('#strideCardioAction').click()
   page.evaluate("()=>window.offset+=Math.max(0,d.active.cardioTimer.end-Date.now())+200")
   page.wait_for_function("!!document.querySelector('#strideCardioAction:not(:disabled)')")
   page.locator('#strideCardioAction').click()
 before=page.evaluate("()=>({state:structuredClone(d.active),hint:advice('row')})")
 assert 'poitrine stable' in before['hint'],before['hint']
 page.locator('#kg').fill('37')
 page.locator('#reps').fill('10')
 page.locator('#strideWorkSetAction').click()
 page.wait_for_function("d.active.logs.some(x=>x.k==='row'&&x.setNumber===1)")
 rest=page.evaluate('d.active.rest')
 if rest:
  page.evaluate('t=>window.offset+=Math.max(0,t-Date.now())+200',rest)
  page.locator('button[onclick="strideFinishExerciseRest(d.active)"]').click()
 # Isolated fixture expresses another confirmed station in the same room.
 page.evaluate("""()=>{const g=gyms[gymName()];g.present.push('lowrow');
   g.absent=Object.keys(E).filter(k=>!g.present.includes(k));
 }""")
 beforeSwitch=page.evaluate("()=>structuredClone(d.active)")
 assert beforeSwitch['s']==1 and beforeSwitch['plan'][beforeSwitch['i']]=='row'
 page.locator('button[onclick="strideQuickUnavailable()"]').click()
 page.locator('#strideQuickModal').get_by_role('button',name='Temporairement hors service',exact=False).click()
 after=page.evaluate("""()=>({state:structuredClone(d.active),k:d.active.plan[d.active.i],hint:advice(d.active.plan[d.active.i]),
      input:document.getElementById('kg')?.value})""")
 assert after['k']=='lowrow',after['k']
 source=beforeSwitch['prescription']['row']
 result=after['state']['prescription']['lowrow']
 assert result['sets']==source['sets']-1 and result['reps']==source['reps'] and result['rest']==source['rest']
 assert result['minutes']<=source['minutes'] and after['input']!='37'
 assert beforeSwitch['logs']==after['state']['logs']
 assert beforeSwitch['targetMinutes']==after['state']['targetMinutes']
 if scenario=='repro':
  assert result['techniqueGuidance'] and 'poitrine stable' in after['hint'],after['hint']
 else:
  assert not result.get('techniqueGuidance') and 'poitrine stable' not in after['hint'],after['hint']
 print(json.dumps({'nativeRoute':'C’est parti → tirage assis → première série validée → indisponible → temporairement hors service → Low Row','source':source,
     'substitute':result,'observedAdvice':after['hint'],'previousLogRetained':True,'previousLoadNotTransferred':True},ensure_ascii=False),flush=True)


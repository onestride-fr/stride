from pathlib import Path
from playwright.sync_api import sync_playwright
import sys,mimetypes,json
root,bin,build=map(Path,sys.argv[1:4])
fixed=sys.argv[4]=='fixed'
fixture="""()=>{
 const t=Date.now(),gym='ON AIR Pessac';
 d={birthDate:'1984-05-21',gym,strideGymConfirmed:true,level:'regular',coachScreen:'none',lastDuration:45,history:[],settings:{},health:[],photos:[],strideResistanceExperience:'new',program:{id:'salle-safety',name:'Cycle témoin',started:t-8*86400000,completed:0,total:12,sessions:[],partialSessions:[],changes:[],weeks:6,frequency:2,focus:'back',secondary:[],coachSplit:'full'}};
 gyms[gym]={absent:[],present:['row','lat','press','leg','ham','bike','hip']};profiles={current:'test',items:{test:{name:'Témoin synthétique',data:d}}}; page='home';save();render();
}"""
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=str(bin),args=['--no-sandbox'])
 page=b.new_page(viewport={'width':390,'height':844},service_workers='block')
 def route(r):
  if not r.request.url.startswith('http://stride.test/'):return r.abort()
  name=r.request.url.split('stride.test/',1)[1].split('?',1)[0]
  f=build if name=='demo2/index.html' else root/name
  return r.fulfill(body=f.read_bytes(),content_type=mimetypes.guess_type(str(f))[0] or 'application/octet-stream') if f.is_file() else r.fulfill(status=404,body='')
 page.route('**/*',route)
 def load():
  page.goto('http://stride.test/demo2/index.html',wait_until='domcontentloaded',timeout=20000)
  page.evaluate(fixture)
 def install(mode):
  return page.evaluate("""mode=>{
   const gym=d.gym,now=Date.now(),D=86400000;
   const h=(k,days,extra={})=>({gym,end:now-days*D,feedback:{difficulty:'normal'},originalPlan:[k],originalPrescription:{[k]:{reps:'8–12',sets:2}},logs:[1,2].map(setNumber=>({k,reps:9,kg:15,setNumber,status:'complete',feel:'normal'})),...extra});
   if(mode==='recent_pain')d.history=[h('lat',1,{feedback:{difficulty:'normal',stopReason:'pain'}})];
   if(mode==='positive')d.history=[h('row',7),h('row',3)];
   if(['not_found','still_occupied','absent'].includes(mode))d.history=[h('row',7),h('row',3,{skipEvents:[{k:'lowrow',replacement:'row',reason:mode}]})];
   if(mode==='undated_far')d.history=[h('row',2),h('lat',NaN),h('row',90)];
   if(mode==='undated_near')d.history=[h('row',2),h('lat',NaN),h('row',17)];
   if(mode==='unknown')d.history=[h('row',3,{originalPlan:null})];
   return strideRecentHealthSignal(now);
  }""",mode)
 def planned():
  return page.evaluate("""()=>{const p=coachPrescription(45,d.program);return {valid:p.valid,plan:p.plan,marked:!!p.details?.row?.techniqueGuidance,minutes:p.duration,dose:Object.fromEntries(Object.entries(p.details).map(([k,v])=>[k,[v.sets,v.reps,v.rest,v.minutes]]))}}""")
 load()
 normal=planned()
 assert normal['marked']
 outputs={}
 for mode,expectedFixed,expectedControl in [('positive',False,False),('not_found',True,False),('still_occupied',True,False),('absent',True,False),('recent_pain',False,True),('unknown',False,True),('undated_far',True,False),('undated_near',False,False)]:
  health=install(mode)
  assert health==(mode=='recent_pain')
  got=planned()
  assert got['valid'] and 'row' in got['plan']
  assert got['marked']==(expectedFixed if fixed else expectedControl),(mode,got)
  outputs[mode]=got
 load()
 page.get_by_role('button',name='C’est parti',exact=False).first.click(timeout=6500)
 page.wait_for_function('!!d.active',timeout=8000)
 page.evaluate("()=>{d.active.i=d.active.plan.indexOf('row');render()}")
 assert page.evaluate("d.active.prescription.row.techniqueGuidance")
 snap=page.evaluate("JSON.stringify(d.active)")
 assert install('recent_pain')
 assert page.evaluate("!d.history.some(h=>h.logs.some(z=>z.k==='row'))")
 page.get_by_role('button',name='Guide',exact=False).first.click(timeout=8000)
 guide=page.locator('#techdialog .techcoach p').first.inner_text()
 assert ('poitrine stable' not in guide)==fixed,guide
 assert page.evaluate("JSON.stringify(d.active)")==snap
 print(json.dumps({'build':sys.argv[4],'normal':normal,'history_cases':outputs,'native_guide_after_recent_pain_no_prior_log':guide,'active_unchanged':True},ensure_ascii=False),flush=True)

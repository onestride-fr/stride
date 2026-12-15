from pathlib import Path
from playwright.sync_api import sync_playwright
import mimetypes,sys,json
root,bin=map(Path,sys.argv[1:3])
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

 from hashlib import sha256
 candidate=root/'demo2/index.html'
 assert sha256(candidate.read_bytes()).hexdigest()=='25ee483f39c5de257872a45ab7aef355f67188541c66202983f04c202b63bd87'
 builds['html']=candidate
 page.set_default_timeout(7000)
 page.goto('http://stride.test/demo2/index.html',wait_until='domcontentloaded')
 page.evaluate(fixture,{'completed':0})
 page.get_by_role('button',name='C’est parti',exact=False).first.click()
 page.wait_for_function('!!d.active')
 # Same native Guide route with a persisted reminder already on a Row
 # awaiting its first set. The test pointer is staged; dose/timers/logs
 # are not edited. Simulate a delayed health entry for a different exercise.
 check=page.evaluate("""()=>{
  const a=d.active,k='row';
  a.i=a.plan.indexOf(k);render();
  return {i:a.i,stored:a.prescription[k]?.techniqueGuidance,initial:advice(k),prior:last(k).length}
 }""")
 assert check['i']>=0 and check['stored'] is True and check['prior']==0
 assert 'poitrine stable' in check['initial']
 previous=page.evaluate("""()=>{
  const snapshot=JSON.stringify(d.active),end=Date.now()-24*3600000;
  d.history.push({gym:gymName(),end,feedback:{stopReason:'pain',difficulty:'normal'},originalPlan:['lat'],
   originalPrescription:{lat:{sets:2,reps:'8–12'}},logs:[{k:'lat',reps:10,kg:15,setNumber:1,status:'complete',feel:'normal',gym:gymName()}]});
  persistProfiles();render();
  return {active:snapshot,recent:strideRecentHealthSignal(),fatigue:hardFatigue(),prior:last('row').length,
   stored:d.active.prescription.row.techniqueGuidance,after:advice('row'),
   rawActive:JSON.stringify(d.active),rawStored:localStorage.getItem(profileKey)}
 }""")
 assert previous['active']==previous['rawActive']
 assert previous['recent'] and previous['fatigue'] and previous['prior']==0 and previous['stored']
 assert 'poitrine stable' not in previous['after']
 page.get_by_role('button',name='Guide',exact=False).first.click()
 guide=page.locator('#techdialog .techcoach p').first.inner_text()
 assert 'poitrine stable' not in guide and 'restriction' in guide,guide
 assert page.evaluate('JSON.stringify(d.active)')==previous['active']
 assert page.evaluate('localStorage.getItem(profileKey)')==previous['rawStored']
 print(json.dumps({'actualGuide':guide,'recentPainDifferentMachine':True,'previousSameExerciseLogs':0,
  'persistedMarkerNotRemovedFromActive':True,'activeBytesUnchanged':True,'profileStorageUnchangedByGuide':True},ensure_ascii=False),flush=True)


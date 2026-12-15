from pathlib import Path
from playwright.sync_api import sync_playwright
import mimetypes,json,sys
root,bin,build=map(Path,sys.argv[1:4])
expected=sys.argv[4]
fixture="""mode=>{
 const g='Salle témoin lancement',day=86400000,t=Date.now();
 let p={id:'cycle-cold-1',name:'Cycle témoin',started:t-3*day,created:t-3*day,completed:0,total:mode==='beginner'?20:10,weeks:5,frequency:mode==='beginner'?5:2,focus:'muscle',secondary:['balanced'],sessions:[],changes:[],partialSessions:[]};
 if(mode==='legacy'){delete p.sessions;delete p.changes;delete p.partialSessions}
 d={birthDate:'1985-01-21',gym:g,strideGymConfirmed:true,level:mode==='beginner'?'beginner':'regular',coachScreen:'none',lastDuration:45,history:mode==='legacy'?[{programId:'cycle-ancien',start:t-24*day,end:t-24*day+600000,gym:g,logs:[{k:'row',kg:20,reps:9,status:'complete'}]}]:[],settings:{row:{values:['4'],note:'Repère réel'}} ,gymSettings:{[g]:{row:{note:'Siège 4',values:{0:4}}}},waterLog:{legacy:[{ml:350}]},strideHomeGear:{mat:true},health:[],photos:[],program:p};
 if(mode==='beginner')d.strideResistanceExperience='new';
 gyms[g]={present:['bike','press','row','leg','lat','ham','hip','curl','calf','pal'],absent:['hack'],displayName:g};
 profiles={current:'test',items:{test:{name:'Témoin synthétique',data:d}}}; page='journey';save();render();
}"""
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=str(bin),args=['--no-sandbox'])
 page=b.new_page(viewport={'width':390,'height':844},service_workers='block')
 errors=[]
 page.on('pageerror',lambda e: errors.append(str(e)))
 def route(r):
  if not r.request.url.startswith('http://stride.test/'):return r.abort()
  name=r.request.url.split('stride.test/',1)[1].split('?',1)[0]
  f=build if name=='demo2/index.html' else root/name
  return r.fulfill(body=f.read_bytes(),content_type=mimetypes.guess_type(str(f))[0] or 'application/octet-stream') if f.is_file() else r.fulfill(status=404,body='')
 page.route('**/*',route)
 for mode in ('beginner','regular','legacy'):
  errors.clear()
  page.goto('http://stride.test/demo2/index.html',wait_until='domcontentloaded',timeout=20000)
  page.evaluate(fixture,mode)
  stable=page.evaluate("JSON.stringify([d.history,d.gymSettings?.[d.gym]?.row,d.settings?.row,d.waterLog,d.strideHomeGear,gyms[d.gym],d.program.id,d.program.started,d.program.created,d.program.focus,d.program.secondary])")
  page.evaluate("""()=>{const fn=strideRouteProgramAt; strideRouteProgramAt=(p,i,t)=>{const s=fn(p,i,t); window.latestPreview=s;return s}}""")
  program_before_preview=page.evaluate('JSON.stringify(d.program)')
  page.get_by_role('button',name='Voir et organiser les exercices').click(timeout=6000)
  assert page.evaluate('JSON.stringify(d.program)')==program_before_preview
  assert page.locator('#strideUpcomingSession').is_visible()
  preview=page.evaluate('latestPreview')
  assert preview['valid'] and preview['plan']
  page.locator('#strideUpcomingSession').get_by_role('button',name='Fermer').click()
  page.locator('nav button').first.evaluate('(b)=>b.click()')
  page.get_by_role('button',name='C’est parti',exact=False).first.click(timeout=6500)
  page.wait_for_function('!!d.active || !launchingSession',timeout=8000)
  page.wait_for_timeout(150)
  assert stable==page.evaluate("JSON.stringify([d.history,d.gymSettings?.[d.gym]?.row,d.settings?.row,d.waterLog,d.strideHomeGear,gyms[d.gym],d.program.id,d.program.started,d.program.created,d.program.focus,d.program.secondary])")
  active=page.evaluate('d.active')
  if mode=='legacy' and expected=='control':
   assert active is None and any("slice" in s for s in errors),errors
   print(mode,'preview',preview['plan'],'launch blocked by',errors,flush=True)
   continue
  assert active is not None,errors
  assert active['plan']==preview['plan'] and active['originalPrescription']==preview['details'],(mode,preview['plan'],active['plan'])
  print(mode,'exact preview/launch',active['plan'],'series',{k:v['sets'] for k,v in active['prescription'].items()},flush=True)
  if mode=='legacy':
   assert page.evaluate("!Object.hasOwn(d.program,'sessions')&&!Object.hasOwn(d.program,'changes')")
   opened=page.evaluate("JSON.stringify(d.active)")
   page.evaluate("()=>show('home')")
   page.get_by_role('button',name='Reprendre',exact=False).first.click(timeout=6500)
   assert page.evaluate("JSON.stringify(d.active)")==opened
   total=page.evaluate('()=>d.active.plan.reduce((n,k)=>n+exerciseDose(k).sets,0)')
   for i in range(total):
    page.evaluate('''()=>{const a=d.active,k=a.plan[a.i];a.rest=0;render();
    if(strideUsesEffortClock(k)){
      cardio();const shift=(strideEffortSeconds(k)+1)*1000;
      a.cardioTimer.start-=shift;a.cardioTimer.end-=shift;
    }else{
      document.getElementById('kg').value='15';document.getElementById('reps').value='10';
    }
    log();
    }''')
    assert page.evaluate('d.active.logs.length')==i+1
   assert page.evaluate("d.active.logs.every(z=>z.status==='complete')")
   if not page.locator('#feedbackdialog').is_visible():page.evaluate('()=>finish()')
   page.get_by_role('button',name='Enregistrer mon bilan',exact=True).click(timeout=8000)
   page.wait_for_function('!d.active && d.program.completed===1 && d.history.length===2',timeout=8000)
   assert page.evaluate('d.program.sessions.length===1 && d.program.changes.length===1')
   assert json.loads(stable)[0]==page.evaluate('d.history.slice(0,1)')
   state=page.evaluate("JSON.stringify([d.program,d.history])")
   page.evaluate('()=>commitFeedback()')
   assert page.evaluate("JSON.stringify([d.program,d.history])")==state
   print('legacy resume exact; genuine save populated only one new session/one change/one journal entry; old record untouched',flush=True)

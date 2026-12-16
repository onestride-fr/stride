from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from datetime import datetime,timezone,timedelta
import threading,sys,json,hashlib,os
root=Path(sys.argv[1]).resolve()
focus=sys.argv[2]
gear=sys.argv[3] if len(sys.argv)>3 else 'normal'
lt=int(sys.argv[4]) if len(sys.argv)>4 else 75
weeks=int(sys.argv[5]) if len(sys.argv)>5 else 5
limit=int(sys.argv[6]) if len(sys.argv)>6 else 8
assert 1<=limit<=weeks*3
expected_mark='function strideQaAnchorKeepsIntent' in (root/'index.html').read_text()
dialogs=[]
class Handler(SimpleHTTPRequestHandler):
 def __init__(self,*a,**kw):super().__init__(*a,directory=str(root),**kw)
 def log_message(self,*a):pass
srv=ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=srv.serve_forever,daemon=True).start()
origin=f'http://127.0.0.1:{srv.server_port}/'
cases=[]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ['STRIDE_CHROMIUM'],args=['--no-sandbox','--no-proxy-server','--disable-dev-shm-usage'])
 ctx=b.new_context(timezone_id='Europe/Paris',viewport={'width':390,'height':844},service_workers='block')
 ctx.route('**/*',lambda route:route.continue_() if route.request.url.startswith(origin) else route.abort())
 page=ctx.new_page()
 page.on('dialog',lambda d:(dialogs.append(d.message),d.accept()))
 page.goto(origin,wait_until='domcontentloaded')
 t0=datetime(2026,1,5,18,tzinfo=timezone.utc)
 page.clock.set_fixed_time(t0)
 page.evaluate("""({focus,gear,lt})=>{
 const gym='Salle fictive';d={gym,birthDate:'1984-07-01',strideGymConfirmed:true,strideGoalsConfirmed:true,focus,secondary:['upper'],preferredFrequency:3,stridePreferredWeekdays:[1,3,5],lastDuration:lt,level:'new',strideResistanceExperience:'new',coachScreen:'none',history:[],health:[],photos:[],readiness:[],settings:{}};
 profiles={current:'synthetic',items:{synthetic:{name:'Témoin fictif',data:d}}};
 gyms={[gym]:{present:['bike','press','incline','pec','row','lat','leg','ham','hip','shoulder','tri','curl','pal','dead','calf','cablefly','dbpress','pushup','pushupknee'],absent:[]}};
 gyms[gym].present=['bike','leg','ham','hip','press','row','lat','shoulder','tri','curl','pal','dead','calf','incline','pec','abduct','kick','lowrow','cablelatbar','dbpress','dbrow','barbench','cablefly','highpulley','lowpulley'];
 show('home');save();programDialog();programSetup();
 }""",{'focus':focus,'gear':gear,'lt':lt})
 page.get_by_role('button',name='Réglages manuels').click()
 page.locator('#pweeks').select_option(str(weeks))
 page.locator('#pfreq').select_option('3')
 page.get_by_role('button',name='Valider',exact=True).click()
 assert page.evaluate("w=>d.program.weeks===w && d.program.frequency===3 && d.program.completed===0 && !d.history.length && !Object.hasOwn(d.program,'gym')",weeks)
 def now_shift(ms):
  page.clock.set_fixed_time(datetime.fromtimestamp(ms/1000,timezone.utc))
 def complete():
  empty_value=None;seen_alt=False
  for n in range(110):
   st=page.evaluate("""()=>({now:Date.now(),i:d.active.i,n:d.active.plan.length,rest:d.active.rest,k:d.active.plan[d.active.i],timer:d.active.cardioTimer?.end,kind:d.active.sessionKind,timed:!!document.querySelector('#strideCardioAction')})""")
   if st['i']>=st['n']:break
   if st['rest']:
    now_shift(max(st['rest'],st['now'])+1000)
    page.locator('button[onclick="strideFinishExerciseRest(d.active)"]').click()
    continue
   if st['timed']:
    page.locator('#strideCardioAction').click()
    end=page.evaluate('d.active.cardioTimer.end')
    now_shift(end+1000)
    page.evaluate("strideUpdateCardioAction()")
    page.locator('#strideCardioAction').click()
    continue
   kg=page.locator('#kg')
   if st['k'] in ('seatedcalf','overheadtri') and not seen_alt:
    empty_value=kg.input_value();seen_alt=True
   kg.fill('20')
   prescribed=page.evaluate('x=>d.active.prescription[x]?.reps||"10"',st['k'])
   numbers=__import__('re').findall(r'\d+',prescribed)
   page.locator('#reps').fill(numbers[-1] if numbers else '10')
   page.locator('#strideWorkSetAction').click()
  assert page.evaluate('d.active.i>=d.active.plan.length')
  page.locator('button[onclick="finish()"]').click()
  page.get_by_role('button',name='Enregistrer mon bilan').click()
  page.wait_for_function('!d.active')
  return empty_value
 matched=0
 for i in range(limit):
  page.evaluate('opt=>{window.qaPhaseVariant=opt;window.qaPhaseProof=null}',gear in ('variant','missing'))
  day=i//3*7+[0,2,4][i%3]-(1 if i==4 and gear=='advance' else 0)
  page.clock.set_fixed_time(t0+timedelta(days=day))
  if gear in ('missing','stock-missing') and i==7:
   page.evaluate("()=>{const g=gyms[d.gym];g.present=g.present.filter(k=>k!=='cablefly');g.absent.push('cablefly')}")
  before=page.evaluate('JSON.stringify([d.program,d.history,d.active])')
  page.evaluate("show('journey')")
  page.locator('button[onclick="strideUpcomingSession()"]').click()
  dlg=page.locator('#strideUpcomingSession[open]');dlg.wait_for()
  assert before==page.evaluate('JSON.stringify([d.program,d.history,d.active])')
  cf=page.evaluate("""()=>{
 const original=d.history, originalProgram=JSON.stringify(d.program), originalActive=d.active;
 const replayHistory=structuredClone(original);
 const idx=replayHistory.findLastIndex(h=>h.sessionNumber===8&&h.logs.some(z=>z.k==='pec'&&z.reps>0));
 if(idx===-1)return null;
 const stored=()=>JSON.stringify(Object.entries(localStorage).sort(([a],[b])=>a.localeCompare(b)));
 const storageBefore=stored();
 const n=replayHistory[idx].logs.filter(z=>z.k==='pec'&&z.reps>0).length;
 const clean=(k)=>{const hh=structuredClone(replayHistory);
  for(const z of hh[idx].logs)if(z.k==='pec'&&z.reps>0){z.k=k;z.kg=0;}
  return hh;
 };
 const noTransfer=structuredClone(replayHistory);
 for(const z of noTransfer[idx].logs)if(z.k==='pec'&&z.reps>0){z.k='cablefly';delete z.kg;}
 // Do not simulate a load transfer: both variants clear the accessory load
 // from the targeted native session; every other log stays byte-identical.
 const left=clean('pec'),right=clean('cablefly');
 const norm=x=>JSON.stringify(x, (key,v)=>key==='k'&&v==='cablefly'?'pec':v);
 if(norm(left)!==norm(right))throw Error('Diff beyond the exercise key');
 const snap=()=>{
  const now=Date.now(),target=d.lastDuration;
  const route=strideRouteProgramAt(d.program,d.program.completed,target);
  const keys=['press','incline','pec','cablefly'];
  return {plan:route.plan,details:route.details,minutes:target-route.remaining,valid:route.valid,
   counts:weeklyCounts(now),effectiveCounts:strideGymTargetWeeklyCounts(d.program,now),recent:[...recentMuscles(now)].sort(),hard:hardFatigue(now),
   readiness:readinessState(now),factors:eventContext(d.program,now),
   desired:Object.fromEntries(keys.map(k=>[k,plannedSets(d.program,k,now,false)])),
   evidence:Object.fromEntries(keys.map(k=>[k,strideVolumeEvidence(k,now,gymName(),false,d.program)]))};
 };
 const untouched=snap(); let baseline, alternate, safeAlternate, restored;
 try {d.history=left;baseline=snap();d.history=right;alternate=snap();d.history=noTransfer;safeAlternate=snap();}
 finally {d.history=original;}
 restored=snap();
 if(storageBefore!==stored()||JSON.stringify(untouched)!==JSON.stringify(restored)||originalActive!==d.active||originalProgram!==JSON.stringify(d.program))throw Error('Replay mutated the live in-memory fixture');
 return {n,baseline,alternate,safeAlternate,untouched,creditFrom:muscleCredits('pec'),creditTo:muscleCredits('cablefly')};
}""")
  if cf:
   assert cf['creditFrom']==cf['creditTo']=={'chest':1}
   assert cf['baseline']==cf['alternate']
   assert cf['untouched']['effectiveCounts']==cf['safeAlternate']['effectiveCounts']
   if i+1==14:
    u=cf['untouched'];v=cf['safeAlternate']
    assert [u['details']['pec']['sets'],v['details']['pec']['sets']]==[3,2]
    assert [u['evidence']['pec'],v['evidence']['pec']]==[2,0]
    assert u['plan']==v['plan'] and u['hard']==v['hard']
    matched+=1
   assert before==page.evaluate('JSON.stringify([d.program,d.history,d.active])')
   print(json.dumps({'counterfactualSession':i+1,**cf},ensure_ascii=False),flush=True)
  desired=page.evaluate('n=>strideRouteProgramAt(d.program,d.program.completed,n)',lt)
  phase=page.evaluate('window.qaPhaseProof||null')
  assert before==page.evaluate('JSON.stringify([d.program,d.history,d.active])')

  dlg.evaluate('(x)=>x.close()')
  page.evaluate("show('home')")
  page.get_by_role('button',name='C’est parti',exact=False).first.click()
  page.wait_for_function('!!d.active')
  seen=page.evaluate("()=>({plan:d.active.plan,details:d.active.prescription})")
  assert desired['plan']==seen['plan'] and desired['details']==seen['details'],(i+1,desired['plan'],seen['plan'])
  if gear in ('missing','stock-missing') and i>=7:
   assert 'cablefly' not in seen['plan']
  if phase and phase['decision'] and phase['week']==3:
   assert phase['decision']['to']=='cablefly' and 'cablefly' in seen['plan'] and 'pec' not in seen['plan']
   persisted=page.evaluate('JSON.stringify([d.program,d.history,d.active])')
   page.reload(wait_until='domcontentloaded');page.wait_for_function('!!d.active')
   assert persisted==page.evaluate('JSON.stringify([d.program,d.history,d.active])')
   page.evaluate("show('train')")
  proof=page.evaluate("""()=>({mark:d.program.strideQaAnchorFirstV1||null,gymField:Object.hasOwn(d.program,'gym'),scope:d.program.id,coverage:Object.fromEntries(d.active.plan.map(k=>[k,muscleFor(k)]))})""")
  if not i:assert not proof['mark'],(focus,gear,proof)
  cancelled=complete()
  assert page.evaluate("d.program.completed===d.history.length && d.history.at(-1).closureKind==='finished'")
  prior=page.evaluate("d.history.at(-1)")
  cases.append({'n':i+1,'kind':desired['kind'],'anchor':desired.get('qaAnchored'),'minutes':lt-desired['remaining'],'plan':seen['plan'],'details':seen['details'],'proof':proof,'phase':phase,'journal':{'sessionNumber':prior['sessionNumber'],'sessionKind':prior['sessionKind'],'closureKind':prior['closureKind']}})
  print(json.dumps(cases[-1],ensure_ascii=False),flush=True)
 assert matched==1
 print(json.dumps({'focus':focus,'gear':gear,'virtualDevice':'Chromium (GitHub runner)','weeks':weeks,'naturalClosures':len(cases),'sha':hashlib.sha256((root/'index.html').read_bytes()).hexdigest()},ensure_ascii=False),flush=True)

 b.close()
srv.shutdown()


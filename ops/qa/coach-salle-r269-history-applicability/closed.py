"""Supplemental proof: no seeded Journal, all sets/completions use the native reader."""
from pathlib import Path
import os,sys
os.environ['QA_LEVEL']='regular'
helper=Path(__file__).with_name('fixture.py').read_text()
helper=helper.replace('sets=0,before={};','sets=0,before={},guide=[];').replace('    const load=20;',"""    if(!a.s&&strideHistoryProvenance(d.program,k,a.prescription[k])?.code==='noted'){
     const button=document.querySelector('button[onclick="strideOpenMovementGuide()"]');
     click(button);
     const card=document.querySelector('#techdialog[open] [data-stride-history-source="noted"]');
     if(!card)throw Error('Guide natif sans repère');
     guide.push(card.innerText);card.closest('dialog').close();
    }
    const load=20;
 """).replace('return {now,sets,before,finished};','return {now,sets,before,finished,guide};')
exec(helper.split('\ntry:\n with sync_playwright()',1)[0])
# The helper serves the candidate exact packaged demo from a local origin.
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ['CHROME'],args=['--no-sandbox','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
 ctx=browser.new_context(viewport={'width':390,'height':844},timezone_id='UTC')
 page=ctx.new_page();page.set_default_timeout(12000);page.on('dialog',lambda box:box.accept())
 page.goto(origin,wait_until='domcontentloaded');date(page,0)
 page.evaluate("""()=>{
 const now=Date.now();
 d={gym:'QA',theme:'green',birthDate:'1994-07-01',strideGymConfirmed:true,strideGoalsConfirmed:true,
  lastDuration:60,focus:'chest',secondary:[],level:'regular',strideResistanceExperience:'familiar',coachScreen:'none',
  history:[],health:[],photos:[],readiness:[],settings:{},active:null};
 profiles={current:'native-history',items:{'native-history':{name:'Fictif',data:d}}};
 gyms={QA:{present:Object.keys(E).filter(k=>!k.startsWith('strideVid_')),absent:[]}};
 localStorage.setItem(gymKey,JSON.stringify(gyms));
 d.program=strideProgramDraft(6,2,undefined,now,'qa-real-native-closures');show('home');save();
 }""")
 def start():
  # The fixture sets the screen; the actual session action is the visible native button.
  page.evaluate("show('home')")
  page.get_by_role('button',name='C’est parti',exact=False).first.click()
  page.wait_for_function("!!d.active || !!document.querySelector('dialog[open]')")
  if not page.evaluate('!!d.active'):
   a=page.locator('dialog[open]').last
   b=a.locator('[data-stride-ordinary-launch]')
   if not b.count():b=a.get_by_role('button',name=re.compile('maintenir ma séance|séance habituelle|séance normale|séance prévue|continuer quand même|démarrer le renforcement adapté',re.I))
   b.first.click()
  page.wait_for_function('!!d.active')
 rows=[]
 for i,day in enumerate([0,3,7,10,14,45]):
  date(page,day)
  print('NATIVE START',i,day,flush=True)
  start();before=page.evaluate("JSON.stringify([d.program,d.active,d.history])")
  # Find a genuinely logged recent repère in this active plan through the same projection that the UI will show.
  proof=page.evaluate("""()=>d.active.plan.flatMap(k=>{
   const note=strideHistoryProvenance(d.program,k,d.active.prescription[k]);
   return note?.code==='noted'?[{k,describe:note.message}]:[];
  })""")
  if i==5:assert not proof,proof
  payload=batch(page);finish(page,'low')
  rows.append({'day':day,'before':proof,'sets':payload['sets'],'nativeGuide':payload['guide'],'index':page.evaluate('d.program.completed'),
   'history':page.evaluate('d.history.length')})
  assert rows[-1]['history']==i+1 and not page.evaluate('d.active'),rows[-1]
  if i==1:
   previous=page.evaluate("JSON.stringify([d.program,d.history])")
   page.reload(wait_until='domcontentloaded')
   assert page.evaluate("JSON.stringify([d.program,d.history])")==previous
 print('NATIVE JOURNAL CLOSURES',json.dumps(rows,ensure_ascii=False),flush=True)
 assert page.evaluate("new Set(d.history.map(x=>JSON.stringify([x.programId,x.sessionNumber,x.start]))).size===d.history.length")
 assert any('deux passages' in note for x in rows for note in x['nativeGuide']),rows
 browser.close()

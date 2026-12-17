"""Reuse Journal writer and native controls from the r267 multiweek bank; no Journal seed."""
from pathlib import Path
import os,sys
os.environ['QA_LEVEL']='beginner'
fixture=Path(__file__).with_name('fixture.py').read_text()
exec(fixture.split('\ntry:\n with sync_playwright()',1)[0])
with sync_playwright() as pw:
 br=pw.chromium.launch(executable_path=os.environ['CHROME'],args=['--no-sandbox','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
 ctx=br.new_context(viewport={'width':390,'height':844},timezone_id='UTC')
 page=ctx.new_page();page.set_default_timeout(10000);page.on('dialog',lambda box:box.accept())
 page.goto(origin,wait_until='domcontentloaded');date(page,0)
 page.evaluate("""()=>{
  d={gym:'QA',theme:'green',birthDate:'1994-07-01',strideGymConfirmed:true,strideGoalsConfirmed:true,lastDuration:75,focus:'balanced',secondary:[],
   level:'beginner',strideResistanceExperience:'new',coachScreen:'none',history:[],health:[],photos:[],readiness:[],settings:{},active:null};
  profiles={current:'qa-actual',items:{'qa-actual':{name:'Fictif',data:d}}};
  gyms={QA:{present:Object.keys(E).filter(k=>!k.startsWith('strideVid_')),absent:[]}};
  localStorage.setItem(gymKey,JSON.stringify(gyms));
  d.program=strideProgramDraft(8,3,undefined,Date.now(),'qa-actual-native');
  show('home');save();
 }""")
 snapshots=[];seen=[]
 for i,day in enumerate([0,2,4,7,9,11,14,16]):
  date(page,day)
  before=page.evaluate('JSON.stringify(d.history)')
  page.evaluate("show('home')")
  page.get_by_role('button',name='C’est parti',exact=False).first.click()
  page.wait_for_function("!!d.active||!!document.querySelector('[data-stride-ordinary-launch]')")
  if not page.evaluate('!!d.active'):page.locator('[data-stride-ordinary-launch]').first.click()
  page.wait_for_function('!!d.active')
  x=page.evaluate("""()=>{
   const a=d.active;
   return Object.entries(a.originalPrescription).filter(([,v])=>v.r269DoseBasis).map(([k,v])=>[k,v.sets,v.r269DoseBasis]);
 }""")
  assert len(x)<=1 and all(n==3 for k,n,tag in x),x
  assert before==page.evaluate('JSON.stringify(d.history)')
  if x:
   assert i>=2
   seen.extend([day,k,n,tag] for k,n,tag in x)
  s=batch(page)
  finish(page,'low')
  assert page.evaluate('d.history.length')==i+1
  assert page.evaluate('JSON.stringify(d.history.slice(0,-1))')==before
  snapshots.append([day,s['sets'],x,page.evaluate('d.program.completed')])
  if i==3:
   state=page.evaluate('JSON.stringify([d.program,d.history])')
   page.reload(wait_until='domcontentloaded')
   assert page.evaluate('JSON.stringify([d.program,d.history])')==state
 print('CLOSED CH14',json.dumps({'closures':snapshots,'dose':seen}),flush=True)
 assert seen, snapshots
 ctx.close();br.close()

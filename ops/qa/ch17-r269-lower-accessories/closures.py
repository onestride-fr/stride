"""Actual native lower plans, novel optional Guide text, and Journal replay."""
from pathlib import Path
import os,sys
os.environ['QA_LEVEL']='regular'
helper=Path(__file__).with_name('fixture.py').read_text()
helper=helper.replace("sets=0,before={};","sets=0,before={},guide=[];").replace("    const load=20;","""    if(!a.s&&['calf','adduct'].includes(k)&&a.originalPrescription[k]?.cycleTarget?.action==='reps'){
     const guideButton=document.querySelector('button[onclick="strideOpenMovementGuide()"]');
     click(guideButton);
     const guideBox=document.querySelector('#techdialog[open]');
     if(!guideBox)throw Error('Guide non ouvert');
     guide.push([k,guideBox.innerText.includes('vise '+a.originalPrescription[k].cycleTarget.target+' répétitions')]);
     guideBox.close();
    }
    const load=20;
 """).replace("(nums.length?Math.min(20,Math.max(...nums)):10)","(nums.length?Math.min(20,Math.min(...nums)+1):10)").replace("return {now,sets,before,finished};","return {now,sets,before,finished,guide};")
exec(helper.split('\ntry:\n with sync_playwright()',1)[0])
arm=sys.argv[3];output=Path(sys.argv[4]);freq=4;mins=75
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ['CHROME'],args=['--no-sandbox','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
 ctx=browser.new_context(viewport={'width':390,'height':844},timezone_id='UTC',service_workers='allow')
 page=ctx.new_page();page.set_default_timeout(9000);page.on('dialog',lambda box:box.accept());page.goto(origin,wait_until='domcontentloaded');date(page,0)
 page.evaluate("""([frequency,minutes])=>{
  d={gym:'QA',theme:'green',birthDate:'1994-07-01',strideGymConfirmed:true,strideGoalsConfirmed:true,lastDuration:minutes,focus:'balanced',secondary:[],
   level:'regular',strideResistanceExperience:'familiar',coachScreen:'none',history:[],health:[],photos:[],readiness:[],settings:{},active:null};
  profiles={current:'qa-native-lower',items:{'qa-native-lower':{name:'Témoin fictif',data:d}}};
  gyms={QA:{present:Object.keys(E).filter(k=>!k.startsWith('strideVid_')),absent:[]}};
  localStorage.setItem(gymKey,JSON.stringify(gyms));
  d.program=strideProgramDraft(8,frequency,undefined,Date.now(),'qa-r269-lower-cumulative');
  show('home');save();
 }""",[freq,mins])
 rows=[];negative=None;resumeOffline=0
 for slot in range(24):
  day=(slot//freq)*7+[0,1,3,5][slot%freq]
  if slot>=23:day+=24
  date(page,day)
  # Use the new Parcours, then the actual homepage action. The fixture only sets day/entry page.
  page.evaluate("show('journey')")
  page.locator('[data-par-week="'+str(slot//freq)+'"]').click()
  page.locator('button[data-par-slot="'+str(slot)+'"]').click()
  preview=page.locator('#strideUpcomingSession[open]');preview.wait_for()
  preview.get_by_role('button',name='Consignes',exact=True).click()
  repere=preview.locator('[data-stride-progression]')
  for _ in range(12) if repere.count() else []:
   if repere.is_visible():break
   nx=preview.locator('.ux266-preview-notes [data-ux-next]')
   if not nx.is_enabled():break
   nx.click()
  text_guide=repere.inner_text() if repere.count() and repere.is_visible() else ''
  preview.evaluate('e=>e.close()')
  snap=page.evaluate('JSON.stringify(d.history)')
  if arm=='candidate' and not negative and slot>=16:
   negative=page.evaluate("""()=>{
    const p=d.program,k=['calf','adduct'].find(k=>strideRecentAttemptDays(k,Date.now()).length===2);
    if(!k)return null;
    const anchor=strideRecentAttemptDays(k,Date.now()).at(-1)?.h.originalPrescription?.[k];
    if(!anchor)return null;
    const original=d.history,now=Date.now(),dose={...anchor,k};
    const signal=()=>strideCycleTargetForRow(p,dose,now)?.action||null;
    if(signal()!=='reps')return null;
    const cases={};
    for(const form of ['partial','bonus','machine','old-cycle','long-break']){
     d.history=structuredClone(original);
     const last=d.history.filter(h=>h.logs?.some(x=>x.k===k)).at(-1);
     if(form==='partial'){last.partial=true;last.logs.find(z=>z.k===k).status='partial';}
     if(form==='bonus')last.logs.push({...last.logs.find(z=>z.k===k),setNumber:dose.sets+1});
     if(form==='machine')last.logs.filter(z=>z.k===k).forEach(z=>z.k=k==='calf'?'seatedcalf':'abduct');
     if(form==='old-cycle')d.history.forEach(h=>h.programId='qa-previous-cycle');
     if(form==='long-break')d.history.forEach(h=>{h.start-=25*86400000;h.end-=25*86400000;h.logs.forEach(z=>z.date-=25*86400000);});
     cases[form]=signal();
    }
    d.history=original;return {k,cases};
   }""")
   if negative:assert not any(v in ('reps','load') for v in negative['cases'].values()),negative
  assert page.evaluate('JSON.stringify(d.history)')==snap
  page.evaluate("show('home')")
  page.get_by_role('button',name='C’est parti',exact=False).first.click()
  page.wait_for_function("!!d.active||!!document.querySelector('[data-stride-ordinary-launch]')")
  if not page.evaluate('!!d.active'):page.locator('[data-stride-ordinary-launch]').first.click()
  page.wait_for_function('!!d.active')
  current=page.evaluate("""()=>{
   const {originalPlan:plan,originalPrescription:dose}=d.active;
   return {plan,dose,offered:Object.entries(dose).filter(([,x])=>['reps','load'].includes(x.cycleTarget?.action)).map(([k,x])=>[k,x.cycleTarget.action,x.cycleTarget.target||0])};
 }""")
  if slot==17:
   page.wait_for_function('!!navigator.serviceWorker.controller',timeout=25000)
   live=page.evaluate('JSON.stringify([d.program,d.active,d.history])')
   ctx.set_offline(True);page.reload(wait_until='domcontentloaded')
   assert page.evaluate("!navigator.onLine&&!!navigator.serviceWorker.controller")
   assert page.evaluate('JSON.stringify([d.program,d.active,d.history])')==live
   page.evaluate("show('train')")
   resumeOffline+=1;ctx.set_offline(False)
  result=batch(page);finish(page,'low')
  assert page.evaluate('d.history.length')==slot+1 and page.evaluate('d.program.completed')==slot+1
  assert page.evaluate('JSON.stringify(d.history.slice(0,-1))')==snap
  actual=page.evaluate("d.history.at(-1).logs")
  optional=current.pop('offered')
  for v in current['dose'].values():
   v.pop('cycleTarget',None);v.pop('cycleIntent',None)
  rows.append({'slot':slot,'day':day,**current,'logs':actual,'advice':optional,'guide':result['guide'],'parcours':text_guide,'sets':result['sets']})
  print('NATIVE LOWER',arm,slot,optional,result['guide'],flush=True)
 assert resumeOffline==1
 assert all(not (k in ['calf','adduct'] and a in ['reps','load']) for k,a,t in rows[-1]['advice']),rows[-1]
 if arm=='candidate':assert negative, 'No qualified accessory for negative controls'
 output.write_text(json.dumps({'arm':arm,'rows':rows,'negative':negative,'offline':resumeOffline},ensure_ascii=False))
 browser.close()

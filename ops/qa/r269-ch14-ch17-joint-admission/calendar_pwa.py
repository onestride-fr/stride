"""Composed calendar admission via native Home, preview, Rest and Bilan.
A start on a different day is not a per-occurrence agenda edit."""
from pathlib import Path
from datetime import timedelta
import sys
exec(Path(__file__).with_name('pwa.py').read_text().split('\nwith sync_playwright()',1)[0])
candkey=stockkey+'-qa-ch13ch14ch15ch17'
SETUP="""({freq,days,minutes,level,focus,sports})=>{
  const gym='QA';
  localStorage.setItem('onestride-goal-pilot:synthetic','on');
  d={gym,theme:'green',birthDate:'1994-07-01',strideGymConfirmed:true,strideGoalsConfirmed:true,
   lastDuration:minutes,focus,secondary:[],level,strideResistanceExperience:'familiar',
   sports,sportFrequency:sports?1:0,preferredFrequency:freq,stridePreferredWeekdays:days,
   coachScreen:'none',history:[],health:[],photos:[],readiness:[],settings:{},active:null};
  profiles={current:'synthetic',items:{synthetic:{name:'Fictif',data:d}}};
  gyms={QA:{present:Object.keys(E).filter(k=>!k.startsWith('strideVid_')),absent:[]}};
  localStorage.setItem(gymKey,JSON.stringify(gyms));show('home');save();programDialog();programSetup();
}"""
def guide(page):
 page.evaluate("programDialog();programSetup()")
 label=page.locator('#methodname').inner_text()
 page.evaluate("document.getElementById('programdialog').remove()")
 return [label,page.evaluate("trainingMethods[methodFor(d.program)]")]
def native(b,case,move,use_worker,control=False):
 freq,days,minutes,level,focus,sports=case
 c=b.new_context(viewport={'width':390,'height':844},timezone_id='UTC',
                 service_workers='allow' if use_worker else 'block')
 c.route('**/*',lambda r:r.continue_() if r.request.url.startswith(url) else r.abort())
 page=c.new_page();page.set_default_timeout(12000);page.on('dialog',lambda d:d.accept())
 srv.build=stock if control or use_worker else candidate
 page.goto(url,wait_until='domcontentloaded')
 if use_worker:
  sw(page,stockkey)
  srv.build=candidate;change_shell(page,candidate,candkey)
  page.reload(wait_until='domcontentloaded')
 page.clock.set_fixed_time(base)
 page.evaluate(SETUP,{k:v for k,v in zip(('freq','days','minutes','level','focus','sports'),case)})
 page.locator('#pfreq').select_option(str(freq))
 page.get_by_role('button',name='Accepter mon programme').click()
 pid=page.evaluate('d.program.id')
 stored_days=page.evaluate('d.program.strideWeekdays')
 roles=page.evaluate('weekKinds(d.program)')
 assert len(roles)==freq and set(stored_days)==set(days),(freq,roles,stored_days)
 g=guide(page)
 if not control:assert g[0]==g[1],g
 assert page.evaluate("!strideValidProgramLayout({...d.program,frequency:6},'ppl') && !strideValidProgramLayout({...d.program,frequency:5},'split') && !strideValidProgramLayout({...d.program,frequency:6},'split')")
 offsets=sorted((d+6)%7 for d in days)
 result=[];closures=0;recoveries=0
 for i in range(freq+3):
  ordinal=i%freq
  ideal=i//freq*7+offsets[ordinal]
  # Exercise the supported real path: launch the second planned occurrence a
  # day early once, from Home, not a fictional persisted agenda move.
  target=ideal-(move and i==1)
  if i==1 and move:assert target not in offsets and target>offsets[0]
  page.clock.set_fixed_time(base+timedelta(days=target))
  before=page.evaluate('JSON.stringify([d.program,d.history,d.active])')
  page.evaluate("show('journey');strideUpcomingSession()")
  dlg=page.locator('#strideUpcomingSession[open]');dlg.wait_for()
  assert before==page.evaluate('JSON.stringify([d.program,d.history,d.active])')
  if roles[ordinal]=='recovery':
   dlg.get_by_role('button',name='Passer cette récupération').click()
   page.wait_for_function('n=>d.program.completed===n',arg=i+1)
   assert page.evaluate('d.history.length')==closures and not page.evaluate('!!d.active')
   recoveries+=1
   result.append({'slot':i,'day':target,'kind':'recovery'})
   continue
  seen_preview=dlg.locator('.stride-route-preview-row .journey-step b').all_text_contents()
  dlg.evaluate('(x)=>x.close()')
  page.evaluate("show('home')")
  page.locator('#duration').select_option(str(minutes))
  page.get_by_role('button',name='C’est parti',exact=False).first.click()
  page.wait_for_function("!!d.active || !!document.querySelector('[data-stride-ordinary-launch]')")
  if not page.evaluate('!!d.active'):page.locator('[data-stride-ordinary-launch]').first.click()
  page.wait_for_function('!!d.active')
  seen=page.evaluate("""()=>{const a=d.active,s=a.originalPrescription;return {
   plan:a.plan, labels:a.plan.map(k=>strideGuidedTextStep(k)?E[k][0]:strideRouteExerciseName(k)),
   kind:a.sessionKind,budget:strideRouteTarget(),detail:Object.fromEntries(a.plan.map(k=>[k,[
   s[k]?.sets,s[k]?.reps,s[k]?.rest,s[k]?.r269DoseBasis||null,s[k]?.cycleTarget||null]]))}}""")
  assert seen['kind']==roles[ordinal] and seen['budget']==minutes,(i,seen,roles)
  assert seen['labels']==seen_preview,(i,seen['labels'],seen_preview)
  if use_worker and i==1:
   batch(page,stop_after_set=True)
   state=page.evaluate('JSON.stringify([d.program,d.history,d.active])')
   srv.cut=True;reload_offline(page,candidate)
   assert page.evaluate('JSON.stringify([d.program,d.history,d.active])')==state
   srv.cut=False;srv.build=stock;change_shell(page,stock,stockkey)
   srv.cut=True;reload_offline(page,stock)
   assert page.evaluate('JSON.stringify([d.program,d.history,d.active])')==state
   page.evaluate("show('train')")
  old=page.evaluate('JSON.stringify(d.history)')
  batch(page)
  finish(page,'low')
  closures+=1
  assert page.evaluate("h=>JSON.stringify(d.history.slice(0,-1))===h",old)
  assert page.evaluate("x=>d.program.id===x.pid&&d.program.completed===x.i&&d.history.length===x.n&&d.history.at(-1).programId===x.pid",{'pid':pid,'i':i+1,'n':closures})
  assert page.evaluate('d.program.strideWeekdays')==stored_days and page.evaluate('weekKinds(d.program)')==roles
  if use_worker and i==1:
   saved=page.evaluate('JSON.stringify([d.program,d.history])')
   reload_offline(page,stock)
   assert page.evaluate('JSON.stringify([d.program,d.history])')==saved
   srv.cut=False;srv.build=candidate;change_shell(page,candidate,candkey)
   srv.cut=True;reload_offline(page,candidate)
   assert page.evaluate('JSON.stringify([d.program,d.history])')==saved
   srv.cut=False
  result.append({'slot':i,'day':target,'kind':seen['kind'],'plan':seen['plan'],'dose':seen['detail']})
 assert len(result)==freq+3 and any(x['slot']==freq and x['day']==7+offsets[0] for x in result)
 summary={'control':control,'early':move,'worker':use_worker,'frequency':freq,'minutes':minutes,'guide':g,'days':stored_days,'roles':roles,'closures':closures,'recoveries':recoveries,'slots':result}
 print(json.dumps(summary,ensure_ascii=False),flush=True)
 c.close();return summary

with sync_playwright() as w:
 b=w.chromium.launch(channel='chrome',args=['--no-sandbox','--disable-dev-shm-usage'])
 for case in [(4,[1,3,5,0],45,'regular','balanced',''),(5,[1,3,4,5,6],60,'advanced','muscle','Padel'),
              (6,[1,3,4,5,6,0],75,'advanced','balanced','')]:
  freq=case[0]
  base_run=native(b,case,False,False)
  early=native(b,case,True,freq==4)
  assert base_run['roles']==early['roles'] and base_run['days']==early['days']
  assert [{k:v for k,v in s.items() if k!='day'} for s in base_run['slots']]==[{k:v for k,v in s.items() if k!='day'} for s in early['slots']], ('calendar changed repere/dose',freq)
  if freq==5:
   stock_run=native(b,case,True,False,True)
   assert stock_run['roles']==early['roles'] and stock_run['days']==early['days']
 b.close()
srv.shutdown()

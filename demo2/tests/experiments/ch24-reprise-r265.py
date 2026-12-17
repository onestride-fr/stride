from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from datetime import datetime, timezone
import json, os, sys, threading
root=Path(sys.argv[1]).resolve()
class Handler(SimpleHTTPRequestHandler):
 def __init__(self,*a,**kw): super().__init__(*a,directory=str(root),**kw)
 def log_message(self,*a):pass
srv=ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=srv.serve_forever,daemon=True).start()
origin=f'http://127.0.0.1:{srv.server_port}/'
with sync_playwright() as p:
 b=p.chromium.launch(args=['--no-sandbox','--no-proxy-server'])
 for mins, rest_mode in [(45,'continued'),(45,'journal'),(45,'bonus')]:
  if rest_mode!=os.environ.get('CH24_SCENARIO',rest_mode):continue
  ctx=b.new_context(timezone_id='Europe/Paris',viewport={'width':390,'height':844},service_workers='block')
  ctx.route('**/*',lambda r:r.continue_() if r.request.url.startswith(origin) else r.abort())
  page=ctx.new_page(); page.set_default_timeout(8000)
  page.on('dialog',lambda dialog:dialog.accept())
  page.goto(origin,wait_until='domcontentloaded')
  page.clock.set_fixed_time(datetime(2026,1,5,18,tzinfo=timezone.utc))
  page.evaluate("""mins=>{
   const gym='Salle fictive';d={gym,birthDate:'1984-07-01',strideGymConfirmed:true,strideGoalsConfirmed:true,focus:'chest',secondary:[],preferredFrequency:3,lastDuration:mins,level:'regular',strideResistanceExperience:'familiar',coachScreen:'none',history:[{start:Date.now()-1728000000,end:Date.now()-1726500000,gym,logs:[],marker:'journal préexistant'}],health:[],photos:[],readiness:[],settings:{}};
   profiles={current:'synthetic',items:{synthetic:{name:'Témoin fictif',data:d}}};
   gyms={[gym]:{present:['bike','press','incline','pec','row','lat','leg','ham','hip','shoulder','tri','curl','pal','dead','calf','cablefly','dbpress','seatedcalf','overheadtri','abduct','kick','highrow','lowrow','legext','lyingham'],absent:[]}};
   show('home');save();programDialog();programSetup();
  }""",mins)
  page.evaluate('manualProgram()'); page.locator('#pweeks').select_option('4'); page.locator('#pfreq').select_option('3'); page.get_by_role('button',name='Valider',exact=True).click()
  old=page.evaluate('JSON.stringify(d.history[0])')
  page.evaluate("show('journey')")
  page.locator('button[onclick="strideUpcomingSession()"]').click()
  dlg=page.locator('#strideUpcomingSession[open]')
  preview=dlg.inner_text()
  dlg.evaluate('(x)=>x.close()')
  page.evaluate("show('home')")
  choice=page.locator('#duration');choice.select_option(str(mins))
  home=page.locator('.stride-duration-preview').first.inner_text()
  assert '≈' in home and 'repos inclus' in home,home
  page.get_by_role('button',name='C’est parti',exact=False).first.click()
  if page.locator('[data-stride-ordinary-launch]').count():page.locator('[data-stride-ordinary-launch]').click()
  page.wait_for_function('!!d.active')
  workout=page.evaluate("()=>({target:d.active.mins, planned:d.active.plannedMinutes, plan:d.active.plan, start:d.active.start})")
  parts=[]; witness=None; bonus=None; same=change=0
  def shift(ms):page.clock.set_fixed_time(datetime.fromtimestamp(ms/1000,timezone.utc))
  for n in range(160):
   st=page.evaluate("""()=>({now:Date.now(),i:d.active.i,n:d.active.plan.length,s:d.active.s,rest:d.active.rest,k:d.active.plan[d.active.i],last:d.active.logs?.at(-1)?.k, timed:!!document.querySelector('#strideCardioAction')})""")
   if st['i']>=st['n']:
    if rest_mode!='bonus' or bonus:break
    button=page.get_by_role('button',name='Compléments pour cette séance',exact=True)
    button.click()
    box=page.locator('[data-end-bonus-choice]').first
    if not box.count():
     page.locator('[data-end-bonus-other]').click()
     page.locator('[data-end-bonus-group="legs"]').first.click()
    page.locator('[data-end-bonus-choice]').first.check()
    page.locator('[data-end-bonus-keep]').click()
    page.get_by_role('button',name='Continuer la séance',exact=False).click()
    bonus=page.evaluate("()=>({plan:d.active.plan,planned:d.active.plannedMinutes,remaining:strideRemainingSeconds(d.active),estimate:document.querySelector('#strideRemainingEstimate')?.textContent||''})")
    assert len(bonus['plan'])==len(workout['plan'])+1 and bonus['planned']==workout['planned'] and bonus['remaining']>0,bonus
    continue
   if witness is None and rest_mode!='bonus' and st['s']>0 and not st['rest'] and st['last']==st['k']:
    previous=page.evaluate("()=>({start:d.active.start,logs:JSON.stringify(d.active.logs),remaining:strideRemainingSeconds(d.active),before:Date.now()})")
    if rest_mode=='continued':
     page.locator('.routeworkhead button[onclick="show(\'home\')"]').first.click()
     shift(st['now']+10800000)
     page.locator('.routelaunch button[onclick="show(\'train\')"]').first.click()
    else:
     page.get_by_role('button',name='Options de la séance',exact=True).click()
     page.locator('#optionsdialog button[onclick*="stopSession()"]').click()
     page.get_by_role('button',name='Enregistrer mon bilan').click()
     page.wait_for_function('!d.active')
     shift(st['now']+10800000)
     page.evaluate("show('history');sessionDetail(d.history.length-1)")
     page.locator('#sessionpage button[onclick^="reopenSession("]').first.click()
     page.wait_for_function('!!d.active')
    now=page.evaluate("()=>({start:d.active.start,logs:JSON.stringify(d.active.logs),remaining:strideRemainingSeconds(d.active),paused:d.active.pausedMs||0})")
    witness={**now,'beforeRemaining':previous['remaining']}
    assert now['start']==previous['start'] and now['logs']==previous['logs'],witness
    assert now['remaining']==previous['remaining'],witness
    assert (now['paused']==10800000 if rest_mode=='journal' else now['paused']==0),witness
    st['now']+=10800000
   if st['rest']:
    remain=max(0,st['rest']-st['now'])
    if st.get('last')==st.get('k'):same+=1
    else:change+=1
    spent=remain+1000 if rest_mode=='no-scenario-here' else min(20000,remain) if rest_mode=='cut' else 0
    parts.append(['rest',st.get('last'),st.get('k'),remain,spent]);shift(st['now']+spent)
    page.locator('button[onclick="strideFinishExerciseRest(d.active)"]').first.click()
    continue
   if st['timed']:
    page.locator('#strideCardioAction').click()
    end=page.evaluate('d.active.cardioTimer.end')
    shift(end+1000); page.evaluate('strideUpdateCardioAction()')
    page.locator('#strideCardioAction').click();continue
   # Deliberate elapsed fixture, not human set time; different-post setup is extra.
   secs=45+(90 if st['s']==0 else 0)
   shift(st['now']+secs*1000)
   page.locator('#kg').fill('20')
   page.locator('#reps').fill(str(page.evaluate("()=>Number(String(d.active.prescription[d.active.plan[d.active.i]].reps).match(/^\\d+/)?.[0]||10)")))
   page.locator('#strideWorkSetAction').click()
  assert same>0 and change>0 and page.evaluate('d.active.i>=d.active.plan.length'), (same,change,workout)
  assert witness is not None if rest_mode!='bonus' else bonus is not None
  page.locator('button[onclick="finish()"]').click()
  page.get_by_role('button',name='Enregistrer mon bilan').click()
  page.wait_for_function('!d.active')
  assert page.evaluate('JSON.stringify(d.history.find(h=>h.marker))')==old
  h=page.evaluate('d.history.at(-1)'); assert h['start']==workout['start']
  elapsed=round((h['end']-h['start']-(h.get('pausedMs') or 0))/60000)
  page.evaluate("show('history');sessionDetail(d.history.length-1)")
  metrics=page.locator('.sessionmetrics').inner_text()
  candidate=os.environ.get('CH24_VARIANT')=='candidate'
  assert str(elapsed)+'\n'+('Temps écoulé (min)' if candidate else 'Durée (min)') in metrics,(elapsed,metrics)
  assert page.get_by_text('Le repos est compris. Seules les interruptions enregistrées sont déduites de ce temps.',exact=True).count()==int(candidate)
  if rest_mode=='continued':assert elapsed>=180
  if rest_mode=='journal':assert elapsed<180
  print(json.dumps({'target':mins,'home':home,'route_excerpt':preview[:400],'prescription':workout,'duration_fixture':elapsed,'same_post':same,'different_post':change,'rest_mode':rest_mode,'rest_parts':parts,'reprise':witness,'bonus':bonus,'raw_elapsed':round((h['end']-h['start'])/60000),'history_intact':True},ensure_ascii=False),flush=True)
  ctx.close()
 b.close()
srv.shutdown()

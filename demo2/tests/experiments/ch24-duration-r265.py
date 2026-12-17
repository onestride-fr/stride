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
 for mins, rest_mode in [(25,'cut'),(45,'all'),(75,'skip')]:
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
  before_heading=page.locator('.journey-summary h2').first.inner_text()
  target_label=f'Prochaine séance · {mins} min'+(' choisies' if os.environ.get('CH24_VARIANT')=='candidate' else '')
  assert before_heading==target_label,(before_heading,target_label)
  assert f'{mins} min choisies' in preview and 'min prévues' in preview,preview
  dlg.evaluate('(x)=>x.close()')
  page.evaluate("show('home')")
  choice=page.locator('#duration');choice.select_option(str(mins))
  home=page.locator('.stride-duration-preview').first.inner_text()
  assert '≈' in home and 'repos inclus' in home,home
  page.get_by_role('button',name='C’est parti',exact=False).first.click()
  if page.locator('[data-stride-ordinary-launch]').count():page.locator('[data-stride-ordinary-launch]').click()
  page.wait_for_function('!!d.active')
  workout=page.evaluate("()=>({target:d.active.mins, planned:d.active.plannedMinutes, plan:d.active.plan, start:d.active.start})")
  parts=[]; add=False; same=change=0
  def shift(ms):page.clock.set_fixed_time(datetime.fromtimestamp(ms/1000,timezone.utc))
  for n in range(160):
   st=page.evaluate("""()=>({now:Date.now(),i:d.active.i,n:d.active.plan.length,s:d.active.s,rest:d.active.rest,k:d.active.plan[d.active.i],last:d.active.logs?.at(-1)?.k, timed:!!document.querySelector('#strideCardioAction')})""")
   if st['i']>=st['n']:break
   if st['rest']:
    remain=max(0,st['rest']-st['now'])
    if st.get('last')==st.get('k'):same+=1
    else:change+=1
    if mins==25 and same and not add:
     tile=page.locator('button[onclick="strideAddSetFromRest()"]').first
     if tile.count() and tile.is_enabled():
      logs=page.evaluate('d.active.logs.length'); tile.click()
      add=page.evaluate('!!d.active.restSetChoice')
    spent=remain+1000 if rest_mode=='all' else min(20000,remain) if rest_mode=='cut' else 0
    parts.append(['rest',st.get('last'),st.get('k'),remain,spent]);shift(st['now']+spent)
    page.locator('button[onclick="strideFinishExerciseRest(d.active)"]').first.click()
    if add and mins==25 and 'logs' in locals():assert page.evaluate('d.active.logs.length')==logs;del logs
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
  if mins==25:assert add,'Ajout de série volontaire non établi'
  page.locator('button[onclick="finish()"]').click()
  page.get_by_role('button',name='Enregistrer mon bilan').click()
  page.wait_for_function('!d.active')
  assert page.evaluate('JSON.stringify(d.history.find(h=>h.marker))')==old
  h=page.evaluate('d.history.at(-1)'); assert h['start']==workout['start']
  elapsed=round((h['end']-h['start']-(h.get('pausedMs') or 0))/60000)
  page.evaluate("show('history');sessionDetail(d.history.length-1)")
  metrics=page.locator('.sessionmetrics').inner_text()
  assert str(elapsed)+'\nDurée (min)' in metrics,(elapsed,metrics)
  print(json.dumps({'target':mins,'heading':before_heading,'home':home,'route_excerpt':preview[:400],'prescription':workout,'duration_fixture':elapsed,'same_post':same,'different_post':change,'rest_mode':rest_mode,'rest_parts':parts,'extra_set_selected':add,'history_intact':True},ensure_ascii=False),flush=True)
  ctx.close()
 b.close()
srv.shutdown()

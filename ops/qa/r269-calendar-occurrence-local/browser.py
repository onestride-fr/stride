from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from functools import partial
from pathlib import Path
from threading import Thread
from datetime import datetime,timezone
from playwright.sync_api import sync_playwright
import json
s=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(Path('demo2').resolve())))
Thread(target=s.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{s.server_port}/'
with sync_playwright() as w:
 b=w.chromium.launch(channel='chrome');c=b.new_context(service_workers='block',timezone_id='Europe/Paris',viewport={'width':390,'height':844})
 c.route('**/*',lambda r:r.continue_() if r.request.url.startswith(url) else r.abort())
 page=c.new_page();page.clock.set_fixed_time(datetime(2026,1,5,18,tzinfo=timezone.utc));page.goto(url,wait_until='domcontentloaded')
 page.evaluate("""()=>{
  const gym='QA';d={gym,birthDate:'1984-07-12',focus:'upper',secondary:['glutes'],level:'regular',strideResistanceExperience:'familiar',
    stridePreferredWeekdays:[1,4,0],strideGymConfirmed:true,strideGoalsConfirmed:true,
    lastDuration:60,coachScreen:'none',history:[],settings:{},active:null};
  profiles={current:'qa',items:{qa:{name:'Fictif',data:d}}};gyms={QA:{present:['bike','leg','ham','hip','row','press','lat'],absent:[]}};
  localStorage.setItem(gymKey,JSON.stringify(gyms));createProgram(8,3);save();show('journey');
 }""")
 frozen=page.evaluate("JSON.stringify([d.program,d.history,d.active,localStorage.getItem(profileKey)])")
 def day(i):return page.locator(f'[data-par-slot="{i}"]').evaluate("n=>Number(n.closest('[data-par-day]').dataset.parDay)")
 def edit():page.get_by_role('button',name='Déplacer dans cette semaine',exact=True).click()
 def plan():return page.evaluate("d.program.strideWeekdays")
 assert day(1)==4
 edit()
 page.get_by_label('Nouveau jour').select_option('1:5')
 page.get_by_role('button',name='Annuler',exact=True).click()
 assert day(1)==4 and page.evaluate("localStorage.getItem(strideOccurrenceStore)") is None
 edit();page.get_by_label('Nouveau jour').select_option('1:5')
 page.get_by_role('button',name='Enregistrer ce déplacement',exact=True).click()
 page.wait_for_function("document.querySelector('[data-par-slot=\"1\"]')?.closest('[data-par-day]')?.dataset.parDay==='5'")
 assert plan()==[1,4,0]
 assert page.evaluate("JSON.stringify([d.program,d.history,d.active,localStorage.getItem(profileKey)])")==frozen
 page.locator('[data-par-week="1"]').click()
 assert day(4)==4
 page.locator('[data-par-week="0"]').click()
 assert day(1)==5
 page.reload(wait_until='domcontentloaded');page.evaluate("show('journey')")
 assert day(1)==5
 page.add_script_tag(path=str(Path('demo2/backup-core.js').resolve()))
 assert page.evaluate("""()=>{
  const override=JSON.parse(localStorage.getItem(strideOccurrenceStore)).rows[0];
  const saved=StrideBackupCore.snapshot(profiles.items[profiles.current],Date.now());
  const restored=StrideBackupCore.restore(saved);
  return !!override&&override.from===4&&override.to===5&&!!restored.data.program&&
    !JSON.stringify(saved).includes(override.shape)&&!Object.hasOwn(restored.data.program,'strideOccurrenceExceptions');
 }""")
 # The old agenda can read the original training and keeps its recurring day.
 old=c.new_page();old.clock.set_fixed_time(datetime(2026,1,5,18,tzinfo=timezone.utc));old.goto(url+'qa-old-agenda.html',wait_until='domcontentloaded');old.evaluate("show('journey')")
 assert old.locator('[data-par-slot="1"]').evaluate("n=>Number(n.closest('[data-par-day]').dataset.parDay)")==4
 assert old.evaluate("JSON.stringify([d.program,d.history,d.active,localStorage.getItem(profileKey)])")==frozen
 old.close()
 # Another candidate tab restores the ordinary day while this review is open.
 edit()
 other=c.new_page();other.clock.set_fixed_time(datetime(2026,1,5,18,tzinfo=timezone.utc));other.goto(url,wait_until='domcontentloaded');other.evaluate("show('journey')")
 other.get_by_role('button',name='Déplacer dans cette semaine',exact=True).click()
 other.get_by_role('button',name='Rétablir le jour habituel',exact=True).click()
 other.wait_for_function("document.querySelector('[data-par-slot=\"1\"]')?.closest('[data-par-day]')?.dataset.parDay==='4'")
 page.get_by_role('button',name='Enregistrer ce déplacement',exact=True).click()
 page.get_by_text('La semaine a changé. Rien n’a été enregistré.',exact=True).wait_for()
 page.get_by_role('button',name='Annuler',exact=True).click()
 page.reload(wait_until='domcontentloaded');page.evaluate("show('journey')")
 other.close()
 page.wait_for_function("document.querySelector('[data-par-slot=\"1\"]')?.closest('[data-par-day]')?.dataset.parDay==='4'")
 assert page.evaluate("JSON.stringify([d.program,d.history,d.active,localStorage.getItem(profileKey)])")==frozen
 print(json.dumps({'move':'Thursday to Friday same week','nextWeek':'Thursday','restore':'Thursday','recurrence':plan(),'coreUnchanged':True,'oldReaderKeepsRecurringDay':True,'rejectedStaleTab':True,'backupDoesNotPromiseOverlay':True}))
 b.close()
s.shutdown()

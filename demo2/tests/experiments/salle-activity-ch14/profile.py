"""Fictitious r265 profile and true Profile → Parcours → séance → Journal pathways."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from datetime import datetime,timezone,timedelta
import threading,sys,json,os
root=Path(sys.argv[1]);variant=sys.argv[2];orientation=sys.argv[3]
t0=datetime(2026,1,5,18,tzinfo=timezone.utc)
class Handler(SimpleHTTPRequestHandler):
 def __init__(self,*a,**kw):super().__init__(*a,directory=str(root),**kw)
 def log_message(self,*a):pass
srv=ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=srv.serve_forever,daemon=True).start()
origin=f'http://127.0.0.1:{srv.server_port}/'
def clock(page,ms):page.clock.set_fixed_time(datetime.fromtimestamp(ms/1000,timezone.utc))
def profile(page):
 page.get_by_role('button',name='Menu',exact=True).click()
 page.get_by_role('button',name='Gestion des profils',exact=True).click()
 page.get_by_role('button',name='Modifier mon profil',exact=True).click()
 return page.locator('#profilepicker[open]')
def close_profile(page):
 page.keyboard.press('Escape');page.locator('#profilepicker[open]').wait_for(state='hidden')
def preview(page):
 page.locator('nav button[onclick="show(\'journey\')"]').click()
 page.locator('button[onclick="strideUpcomingSession()"]').click()
 dlg=page.locator('#strideUpcomingSession[open]');dlg.wait_for()
 rows=dlg.locator('.stride-route-preview-row').all_inner_texts()
 notice=dlg.locator('[data-stride-daily-advice]').all_inner_texts()
 dlg.get_by_role('button',name='Fermer',exact=True).click()
 return rows,notice
def canonical(page):
 return page.evaluate("JSON.stringify([d.program,d.history,d.active,d.level,d.strideResistanceExperience,d.strideSeriesPreference,profiles.items.other.data])")
try:
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path=os.environ['STRIDE_CHROMIUM'],args=['--no-sandbox','--no-proxy-server','--disable-dev-shm-usage'])
  vp={'width':390,'height':844} if orientation=='portrait' else {'width':844,'height':390}
  ctx=b.new_context(timezone_id='Europe/Paris',viewport=vp,service_workers='block')
  ctx.route('**/*',lambda route:route.continue_() if route.request.url.startswith(origin) else route.abort())
  page=ctx.new_page();page.set_default_timeout(12000);dialogs=[];page.on('dialog',lambda d:(dialogs.append(d.message),d.accept()))
  page.goto(origin,wait_until='domcontentloaded');page.clock.set_fixed_time(t0)
  page.evaluate("""()=>{
   const venue='Salle fictive';
   d={gym:venue,birthDate:'1984-07-01',strideGymConfirmed:true,strideGoalsConfirmed:true,focus:'legs',secondary:['upper'],preferredFrequency:3,stridePreferredWeekdays:[1,3,5],lastDuration:45,level:'regular',strideResistanceExperience:'new',strideSeriesPreference:'two',sports:'Vélo et padel',sportFrequency:2,coachScreen:'none',history:[],health:[],photos:[],readiness:[],settings:{}};
   profiles={current:'synthetic',items:{synthetic:{name:'Témoin fictif',data:d},other:{name:'Autre profil fictif',data:{history:[],marker:'intact'}}}};
   gyms={[venue]:{present:['bike','leg','ham','hip','abduct','press','row','lowrow','lat','shoulder','calf','dbrow','dbpress','eq_handle','eq_latbar','eq_singlepulley','eq_highpulley','eq_dumbbells','eq_bench'],absent:[]}};
   document.querySelector('nav').style.visibility='';show('home');save();programDialog();programSetup();
  }""")
  page.locator('#pfreq').select_option('3')
  page.get_by_role('button',name='Accepter mon programme').click()
  before=canonical(page); base_rows,base_advice=preview(page)
  assert base_rows and not base_advice
  page.evaluate("show('home')")
  dlg=profile(page); assert dlg.locator('#strideResistanceExperience').input_value()=='new'
  assert dlg.locator('#strideSeriesPreference').input_value()=='two'
  button=dlg.get_by_role('button',name='Mon activité quotidienne',exact=True)
  if variant=='stock':
   assert not button.count()
  else:
   button.click();daily=page.locator('#strideDailyActivityDialog[open]')
   assert canonical(page)==before and page.evaluate("!Object.hasOwn(d,'strideDailyActivity')")
   daily.locator('[data-context="work"]').select_option('work-seated')
   daily.locator('[data-context="walk"]').check();daily.locator('[data-mins="walk"]').fill('20')
   daily.locator('[data-context="bike"]').check();daily.locator('[data-days="bike"]').fill('2')
   daily.locator('[data-context="ebike"]').check();daily.locator('[data-assistance="ebike"]').select_option('high')
   daily.locator('[data-days="ebike"]').fill('5');daily.locator('[data-mins="ebike"]').fill('35')
   daily.locator('[data-effort="ebike"]').select_option('easy')
   page.evaluate("""()=>{window.qaStore=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k===profileKey)throw new DOMException('Full','QuotaExceededError');return window.qaStore.call(this,k,v)}}""")
   daily.get_by_role('button',name='Enregistrer mon activité').click()
   assert 'aucun réglage' in daily.locator('[data-activity-status]').inner_text()
   assert canonical(page)==before and page.evaluate("!Object.hasOwn(d,'strideDailyActivity')")
   page.evaluate('()=>{Storage.prototype.setItem=window.qaStore;delete window.qaStore}')
   daily.get_by_role('button',name='Enregistrer mon activité').click();daily.wait_for(state='hidden')
   assert page.evaluate("Object.keys(d.strideDailyActivity.habits).join(',')==='work,walk,bike,ebike'")
   assert page.evaluate("d.strideDailyActivity.habits.ebike.assistance==='high' && d.strideDailyActivity.habits.walk.minutes===20")
   assert canonical(page)==before
   close_profile(page); page.reload(wait_until='domcontentloaded')
   assert page.evaluate("d.strideDailyActivity.habits.ebike.daysPerWeek===5 && profiles.items.other.data.marker==='intact'")
   rows,signal=preview(page);assert rows==base_rows and not signal
   page.evaluate("show('home')")
   dlg=profile(page);dlg.get_by_role('button',name='Mon activité quotidienne',exact=True).click()
   daily=page.locator('#strideDailyActivityDialog[open]')
   assert daily.locator('[data-context="work"]').input_value()=='work-seated'
   daily.locator('[data-context="work"]').select_option('work-standing')
   daily.get_by_role('button',name='Annuler',exact=True).click();daily.wait_for(state='hidden')
   assert page.evaluate("d.strideDailyActivity.habits.work.context==='work-seated'")
   dlg.get_by_role('button',name='Mon activité quotidienne',exact=True).click()
   daily.locator('[data-context="work"]').select_option('work-physical')
   daily.get_by_text('Effort exceptionnel aujourd’hui',exact=True).click()
   daily.locator('[data-activity-new]').check();daily.locator('[data-activity-event-type]').select_option('ebike')
   daily.locator('[data-activity-event-region]').select_option('legs')
   daily.get_by_role('button',name='Enregistrer mon activité').click();daily.wait_for(state='hidden')
   assert page.evaluate("d.strideDailyActivity.habits.work.context==='work-physical'")
   assert canonical(page)==before
   close_profile(page)
   rows,signal=preview(page);assert rows==base_rows and len(signal)==1 and 'vélo électrique' in signal[0],(rows,signal)
   assert page.evaluate("!window.StrideSalleDailyContext.advice(d.strideDailyActivity,['chest'])")
   assert page.evaluate("strideDailyActivityPreviewNote({valid:true, plan:['leg']},true)===''")
  if variant=='stock':close_profile(page)
  page.evaluate("show('home')")
  page.get_by_role('button',name='C’est parti',exact=False).first.click()
  page.wait_for_function('!!d.active')
  launched=page.evaluate("({plan:d.active.plan, details:d.active.prescription})")
  active_before=page.evaluate('JSON.stringify(d.active)')
  assert page.evaluate("d.program.completed===0 && !d.history.length")
  assert page.evaluate("!Object.hasOwn(d.active,'strideDailyActivity')")
  for step in range(120):
   st=page.evaluate("""()=>({i:d.active.i,n:d.active.plan.length,rest:d.active.rest,now:Date.now(),timed:!!document.querySelector('#strideCardioAction')})""")
   if st['i']>=st['n']:break
   if st['rest']:
    clock(page,max(st['rest'],st['now'])+1000)
    if page.evaluate('!!d.active.rest'):page.locator('button[onclick="strideFinishExerciseRest(d.active)"]').click()
    continue
   if st['timed']:
    btn=page.locator('#strideCardioAction');btn.click();end=page.evaluate('d.active.cardioTimer.end')
    clock(page,end+1000);page.evaluate('strideUpdateCardioAction()');btn.click();continue
   page.locator('#kg').fill('18');page.locator('#reps').fill('9');page.locator('#strideWorkSetAction').click()
  assert page.evaluate('d.active.i===d.active.plan.length')
  page.locator('button[onclick="finish()"]').click()
  page.get_by_role('button',name='Enregistrer mon bilan').click();page.wait_for_function('!d.active')
  page.locator('nav [data-route="history"]').click()
  assert page.locator('#sessionpage .journalstatus').first.inner_text()=='Terminée'
  recorded=page.evaluate("""()=>{const h=d.history.at(-1);return {done:d.program.completed,sets:h.logs.filter(x=>x.kg>0).map(x=>[x.k,x.kg,x.reps]),plan:h.originalPlan,activity:Object.hasOwn(h,'strideDailyActivity')};}""")
  assert recorded['done']==1 and recorded['sets'] and not recorded['activity']
  if variant=='candidate':
   page.clock.set_fixed_time(t0+timedelta(days=2))
   page.evaluate("show('home')")
   originalJournal=canonical(page)
   dlg=profile(page);dlg.get_by_role('button',name='Mon activité quotidienne',exact=True).click()
   daily=page.locator('#strideDailyActivityDialog[open]')
   daily.get_by_text('Effort exceptionnel aujourd’hui',exact=True).click()
   assert 'plus affiché' in daily.locator('[data-activity-event-current]').inner_text()
   daily.locator('[data-activity-clear]').check()
   daily.get_by_role('button',name='Enregistrer mon activité').click();daily.wait_for(state='hidden')
   assert page.evaluate("!d.strideDailyActivity.event && d.strideDailyActivity.habits.ebike.assistance==='high'")
   assert canonical(page)==originalJournal
  print('EVIDENCE '+json.dumps({'variant':variant,'orientation':orientation,'profileIsolation':True,'rows':base_rows,'launch':launched,'journal':recorded},ensure_ascii=False),flush=True)
  ctx.close();b.close()
finally:srv.shutdown()

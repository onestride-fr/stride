import json,sys,os
from pathlib import Path
from threading import Thread
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright
root=Path(sys.argv[1]).resolve()
class Local(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
srv=ThreadingHTTPServer(('127.0.0.1',0),partial(Local,directory=str(root)))
Thread(target=srv.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{srv.server_port}/'
with sync_playwright() as w:
 b=w.chromium.launch(channel='chrome')
 p=b.new_page(service_workers='block',viewport={'width':390,'height':844},timezone_id='Europe/Paris')
 p.route('**/*',lambda r:r.continue_() if r.request.url.startswith(url) else r.abort())
 p.goto(url,wait_until='domcontentloaded')
 p.on('dialog',lambda d:d.accept())
 from datetime import datetime,timezone,timedelta
 base=datetime(2026,1,5,18,tzinfo=timezone.utc)
 for focus,mixed in [('upper',True),('glutes',False)]:
  p.clock.set_fixed_time(base)
  p.evaluate("""({focus,mixed})=>{
 const machines=['bike','walkmill','ergellip','ergrow','press','row','lat','leg','ham','pec','shoulder','curl','tri','hip','kick','abduct','legext','calf','highrow','lowrow'];
 const polyvalent=['cablelatbar','cablefly','cableflylow','cableflyhigh','hammercurl','cablecurl','cablebartri','dblateral','dbpress','dbrow','barbench','kbgoblet','kbdead','stepup','pushup','pushupknee','plank','pal','dead','eq_highpulley','eq_lowpulley','eq_singlepulley','eq_handle','eq_latbar','eq_barbell','eq_bench','eq_dumbbells','eq_kettlebell','eq_box'];
 const gear=k=>k==='bike'||isTimed(k)?'aerobic':(/^db|^kb/.test(k)?'free':/^bar/.test(k)?'bar':/^cable|^pal$/.test(k)?'pulley':/pushup|plank|dead|bird/.test(k)?'body':'machine');

   const gym='Salle fictive',present=[...machines,...(mixed?polyvalent:[])];
   const secondary=focus==='upper'?['chest','core']:['upper'];
   d={gym,birthDate:'1984-04-07',strideGymConfirmed:true,strideGoalsConfirmed:true,focus,secondary,lastDuration:60,preferredFrequency:3,level:'regular',strideResistanceExperience:mixed?'familiar':'new',sports:'Padel',sportFrequency:1,coachScreen:'none',history:[],health:[],photos:[],readiness:[],settings:{}};
   profiles={current:'synthetic',items:{synthetic:{name:'Fixture QA',data:d}}};
   gyms={[gym]:{present,absent:mixed?[]:Object.keys(E).filter(k=>/^db|^kb|^bar|^cable|^pushup|^plank/.test(k))}};
   createProgram(8,3);show('home');save();
  }""",{'focus':focus,'mixed':mixed})
  baseline=0
  for i in range(3):
   p.clock.set_fixed_time(base+timedelta(days=i*2))
   p.evaluate("show('home')")
   p.locator('#duration').select_option('60')
   p.get_by_role('button',name='C’est parti',exact=False).first.click()
   if p.locator('[data-stride-ordinary-launch]').count():p.locator('[data-stride-ordinary-launch]').click()
   p.wait_for_function('!!d.active',timeout=5000)
   if i==0:
    before=p.evaluate("JSON.stringify({p:d.program,h:d.history})")
    p.evaluate("show('home')")
    p.get_by_role('button',name='Annuler le démarrage de la séance',exact=True).click()
    p.wait_for_function('!d.active')
    assert p.evaluate("want=>JSON.stringify({p:d.program,h:d.history})===want", before),'RESET-001'
    p.clock.set_fixed_time(base+timedelta(seconds=5))
    p.locator('#duration').select_option('60')
    p.get_by_role('button',name='C’est parti',exact=False).first.click()
    if p.locator('[data-stride-ordinary-launch]').count():p.locator('[data-stride-ordinary-launch]').click()
    p.wait_for_function('!!d.active')
   first_rest=True
   initial=p.evaluate("()=>({plan:d.active.plan,doses:d.active.prescription,kind:d.active.sessionKind})")

   # A same-version reload must not replace an already open plan.
   keep=p.evaluate("JSON.stringify({p:d.active.plan,s:d.active.prescription})")
   p.reload(wait_until='domcontentloaded')
   assert p.evaluate("want=>JSON.stringify({p:d.active.plan,s:d.active.prescription})===want",keep)
   p.evaluate("show('train')")
   for step in range(100):
    x=p.evaluate("""()=>({now:Date.now(),i:d.active.i,n:d.active.plan.length,rest:d.active.rest,k:d.active.plan[d.active.i],timed:!!document.querySelector('#strideCardioAction')})""")
    if x['i']>=x['n']:break
    def shift(t):p.clock.set_fixed_time(datetime.fromtimestamp(t/1000,timezone.utc))
    if x['rest']:
     if not first_rest:shift(max(x['now'],x['rest'])+1000)
     p.get_by_role('button',name='Reprendre maintenant',exact=True).click()
     assert p.evaluate('!d.active.rest'), 'REC-001'
     first_rest=False
    elif x['timed']:
     p.locator('#strideCardioAction').click();shift(p.evaluate('d.active.cardioTimer.end')+1000)
     p.evaluate('strideUpdateCardioAction()');p.locator('#strideCardioAction').click()
    else:
     if p.locator('#kg').count():p.locator('#kg').fill('10')
     p.locator('#reps').fill('10');p.locator('#strideWorkSetAction,button[onclick="log()"]').first.click()
   assert p.evaluate('d.active.i>=d.active.plan.length')

   assert p.evaluate('typeof strideBonusEligible==="function" && strideBonusEligible(d.active)'), 'BONUS-001: voluntary extension remains eligible after main work'
   old=p.evaluate('JSON.stringify(d.history)')
   p.locator('button[onclick="finish()"]').click()
   p.get_by_role('button',name='Enregistrer mon bilan').click()
   p.wait_for_function('!d.active')
   baseline+=1
   assert p.evaluate("h=>JSON.stringify(d.history.slice(0,-1))===h",old)
   assert p.evaluate("i=>d.program.completed===i&&d.history.length===i",baseline)
   print(json.dumps({'focus':focus,'mixed':mixed,'slot':i+1,'actual':initial,'journal':p.evaluate('d.history.at(-1)')},ensure_ascii=False),flush=True)
 b.close()
srv.shutdown()

import os,sys
from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from functools import partial
from threading import Thread
from playwright.sync_api import sync_playwright
folder=Path(sys.argv[1]).resolve(); baseline=len(sys.argv)>2
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*_): pass
srv=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=folder))
Thread(target=srv.serve_forever,daemon=True).start(); url=f'http://127.0.0.1:{srv.server_port}/'
with sync_playwright() as pw:
 br=pw.chromium.launch(executable_path=os.getenv('CHROME','/usr/bin/chromium'),args=['--no-sandbox'])
 for size in ([390,844],) if baseline else ([320,568],[390,844],[667,375]):
  c=br.new_context(viewport=dict(zip(('width','height'),size)),is_mobile=True,has_touch=True,service_workers='block',reduced_motion='reduce')
  c.route('**/*',lambda r:r.continue_() if r.request.url.startswith(url) else r.abort())
  p=c.new_page();p.goto(url,wait_until='domcontentloaded')
  for case,done,hist in [('7 partielles avancées',7,['p']*7),('mixte et prochain créneau partiel',4,['c','p','r','c','p']),('sans séance avancée',0,['p']),('ancien journal incomplet',7,[]),('cycle arrivé au bout',24,['c']*23+['p'])]:
   if baseline and not hist:continue
   if baseline and done!=7:continue
   p.on('pageerror',lambda e: print('PAGE ERROR',e,flush=True)); p.set_default_timeout(4500)
   p.evaluate('''([done,history])=>{
    d={gym:'QA',focus:'legs',secondary:[],level:'regular',birthDate:'1984-07-12',strideGymConfirmed:true,strideGoalsConfirmed:true,
     lastDuration:60,history:[],settings:{},coachScreen:'none',health:[],theme:'green'};
    profiles={current:'qa',items:{qa:{name:'QA fictif',data:d}}};gyms={QA:{present:['bike','leg','ham','hip','row','press'],absent:[]}};
    createProgram(8,3);d.program.strideWeekdays=[1,3,5];d.program.completed=done;
    d.history=history.map((kind,i)=>({programId:d.program.id,sessionNumber:i+1,sessionName:'Séance historique',sessionKind:kind==='r'?'recovery':'strength',
      partial:kind==='p',progressionAdvanced:i<done,start:Date.now()-4000-i,end:Date.now()-1000-i,logs:[{k:'press',kg:20,reps:9,feel:'normal'}],plan:['press']}));
    d.history.push({...(d.history[0]||{start:Date.now()-4000,end:Date.now()-1000,sessionNumber:1,sessionKind:'strength',plan:['press']}),programId:'un-autre-programme',once:{focus:'legs'},logs:[{k:'press',kg:20,reps:9}]});
    save();bootProfile();show('home')
   }''',[done,hist])
   state=lambda:p.evaluate('JSON.stringify([d.program,d.history,d.active])')
   before=state()
   home=p.locator('#stridepower div.powerpct').inner_text(); sub=p.locator('#stridepower .powersub').inner_text()
   p.locator('body > nav button[data-route=journey]').tap()
   if not p.locator('.os-par-tally b').count():
    p.evaluate("show('journey')")
   bar=p.locator('.os-par-tally strong');journey=bar.inner_text().replace(' ','') if bar.count() else None
   label=p.locator('.os-par-tally b').inner_text()
   if baseline:
    if hist:assert (home,journey)==('29%','0%')
   else:
    pct=f'{int(done/24*100+0.5)}%'
    assert home==journey==pct,(home,journey)
    assert sub==label==f'{done} / 24 étapes du programme'
    if hist and hist[0]=='p':
     p.locator('[data-par-week="0"]').tap()
     assert 'Interrompue' in p.locator('[data-stride-journey-week-rows]').inner_text() or 'Partielle' in p.locator('[data-stride-journey-week-rows]').inner_text() or 'partiellement' in p.locator('[data-stride-journey-week-rows]').inner_text()
    assert before==state()
   print(size,case,home,journey,label,flush=True)
  c.close()
 br.close()

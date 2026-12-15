from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from datetime import datetime,timezone
import threading,sys,json,hashlib
root=Path(sys.argv[1]).resolve(); data=json.loads(Path(sys.argv[3]).read_text())['3']
class Handler(SimpleHTTPRequestHandler):
 def __init__(self,*a,**kw):super().__init__(*a,directory=str(root),**kw)
 def log_message(self,*a):pass
srv=ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=srv.serve_forever,daemon=True).start()
origin=f'http://127.0.0.1:{srv.server_port}/'
with sync_playwright() as pw:
 br=pw.chromium.launch(executable_path=sys.argv[2],args=['--no-sandbox','--disable-dev-shm-usage'])
 for name in ['valid','old','venue','station','hard','pain']:
  ctx=br.new_context(service_workers='block',viewport={'width':390,'height':844})
  ctx.route('**/*',lambda r:r.continue_() if r.request.url.startswith(origin) else r.abort())
  pg=ctx.new_page();pg.goto(origin,wait_until='domcontentloaded')
  pg.clock.set_fixed_time(datetime.fromtimestamp(data['at']/1000,timezone.utc))
  expected=pg.evaluate("""({data:{d:x,g},name})=>{
    d=x;d.history=[];d.strideGoalsConfirmed=true;gyms={[x.gym]:g};
    profiles={current:'qa-double-progression',items:{'qa-double-progression':{name:'Profil fictif',data:d}}};
    const p=d.program, venue=gymName(),at=Date.now(), k='row';
    p.focus='balanced';d.level='regular';p.secondary=[];
    const preview=strideRouteProgramAt(p,p.completed,45),dose=preview.details[k];
    if(!dose||!/^\\d+[–-]\\d+$/.test(dose.reps))throw Error(JSON.stringify(preview));
    const [lo,hi]=dose.reps.split(/[–-]/).map(Number);
    const proofs={};
    for(let i=3;i>=1;i--){
     const end=at-i*7*86400000,start=end-40*60000,where=name==='venue'&&i===1?'Other':venue;
     d.history.push({programId:p.id,gym:where,sessionNumber:Math.max(1,p.completed-i+1),start,end,
      closureKind:'finished',originalPrescription:{[k]:dose},feedback:{difficulty:name==='hard'&&i<3?'hard':'normal',stopReason:name==='pain'&&i===1?'pain':null},
      logs:Array.from({length:dose.sets},(_,j)=>({k,gym:where,loadKind:'external',date:start+(j+1)*60000,status:'complete',setNumber:j+1,kg:35,reps:lo}))});
     if(name!=='old'||i>1)proofs[end]={station:name==='station'&&i===1?'B':'A',knownRest:dose.rest,techniqueOk:true};
    }
    window.strideQaOnlyComparable={exercise:k,venue,currentStation:'A',experience:'regular',proofs};
    show('journey');
    return {history:JSON.stringify(d.history),dose};
  }""",{'data':data,'name':name})
  pg.locator('button[onclick="strideUpcomingSession()"]').click()
  pg.locator('#strideUpcomingSession[open]').wait_for()
  pg.locator('#strideUpcomingSession[open]').evaluate('(x)=>x.close()')
  pg.evaluate("show('home')")
  pg.get_by_role('button',name='C’est parti',exact=False).first.click()
  if not pg.evaluate('!!d.active') and name=='pain':
   assert pg.evaluate('JSON.stringify(d.history)')==expected['history']
   print(name,'stock health guard blocks start');ctx.close();continue
  pg.wait_for_function('!!d.active',timeout=8000)
  pg.evaluate("()=>{d.active.i=d.active.plan.indexOf('row');if(d.active.i<0)throw Error('row absent');show('train')}")
  active=pg.evaluate('JSON.stringify(d.active)')
  pg.locator('button[onclick="strideOpenMovementGuide()"]').click()
  seen=pg.locator('[data-qa-double]').get_attribute('data-qa-double',timeout=1000) if pg.locator('[data-qa-double]').count() else None
  wanted={'valid':'one_more_rep_same_load','hard':'recover_review'}.get(name)
  assert seen==wanted,(name,seen,pg.locator('#techdialog').inner_text()[-800:])
  assert pg.evaluate('JSON.stringify(d.active)')==active
  assert pg.evaluate('JSON.stringify(d.history)')==expected['history']
  a=pg.evaluate('d.active.prescription.row')
  assert all(a[k]==expected['dose'][k] for k in ['sets','reps','rest']), (a,expected)
  print(name,seen,'classic history unchanged, same sets/reps/rest')
  ctx.close()
 br.close()
srv.shutdown()

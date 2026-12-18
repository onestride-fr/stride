from pathlib import Path
import os,json,sys
# The r265 fixture serves no page here; reuse its native controls with the
# already proven r269 service-worker origin and exact offline assertions.
exec(Path(__file__).with_name('fixture.py').read_text())
saved_batch,saved_finish,saved_mode=batch,finish,mode
srv.shutdown()
exec(Path(__file__).with_name('pwa.py').read_text())
batch,finish,mode=saved_batch,saved_finish,saved_mode
# Bind the saved r265 fixture to the same loopback origin.
origin=url
with sync_playwright() as pw:
 br=pw.chromium.launch(channel='chrome',args=['--no-sandbox','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
 for candidate_arm in ([False] if os.environ.get("CH20_STOCK_ONLY")=="1" else [False,True]):
  use_worker=candidate_arm or mode=='light'
  context=br.new_context(timezone_id='Europe/Paris',viewport={'width':390,'height':844},
      service_workers='allow' if use_worker else 'block')
  context.route('**/*',lambda r:r.continue_() if r.request.url.startswith(url) else r.abort())
  page=context.new_page();page.set_default_timeout(12000);page.on('dialog',lambda a:a.accept())
  srv.build=stock
  page.goto(url,wait_until='domcontentloaded')
  if use_worker:sw(page,stockkey)
  if candidate_arm:
   srv.build=candidate;change_shell(page,candidate,candkey);page.reload(wait_until='domcontentloaded')
  if use_worker and not candidate_arm:page.reload(wait_until='domcontentloaded')
  prep(page,first=False)
  declared=page.evaluate("strideGetHomeGear().items")
  assert (('bench' in declared and 'dumbbells' in declared) if mode=='light' else (declared==['mat','bands'])),declared
  programme=identity(page)
  rolls=[]
  candidate_entered=page.evaluate("typeof strideHomeUseAthleteEvidence==='function'")
  assert candidate_entered==candidate_arm
  for i,day in enumerate([i for i in range(21) if i%7+1 in weekdays]):
   date(page,day)
   assert page.evaluate('d.program.completed')==i
   previous=history(page)
   seen=planned(page,i)
   assert seen['preview']['exact']
   assert 0<seen['estimate']<=lt
   assert not page.evaluate("d.active.plan.some(k=>!isTimed(k)&&(strideHomeDeps[k]||[]).some(t=>!strideGear(t)))")
   plan=seen['plan']
   assert not any(k in plan for k in ('trxrow','ergrow')) 
   if mode=='band':assert 'dbrow' not in plan
   if i==4 and use_worker:
    batch(page,True)
    state=snapshot(page)
    srv.cut=True;reload_offline(page,candidate if candidate_arm else stock)
    assert snapshot(page)==state
    srv.cut=False;page.evaluate("show('train')")
   batch(page)
   finish(page)
   assert identity(page)==programme
   assert page.evaluate('d.history.length')==i+1
   assert previous==page.evaluate('JSON.stringify(d.history.slice(0,-1))')
   assert page.evaluate("d.history.at(-1).programId===d.program.id&&d.history.at(-1).closureKind==='finished'")
   rolls.append({'plan':plan,'estimate':seen['estimate'],'gap':seen['gap'],'warnings':seen['warnings'],
     'doses':{k:[seen['details'][k].get(v) for v in ['sets','reps','rest']] for k in plan if k in seen['details']}})
  if candidate_arm:
   assert any(any(k in x['plan'] for k in ('strideSquat','glutebridge','kbdead','strideLunge')) for x in rolls)
   if mode=='light':assert any('dbrow' in x['plan'] for x in rolls),rolls
   else:assert any(x['gap'] or any('tirage' in p.lower() for p in x['warnings']) for x in rolls),rolls
  print(json.dumps({'scenario':scenario,'duration':lt,'candidate':candidate_arm,
   'closures':len(rolls),'days':weekdays,'observations':rolls},ensure_ascii=False),flush=True)
  context.close()
 br.close()
srv.shutdown()

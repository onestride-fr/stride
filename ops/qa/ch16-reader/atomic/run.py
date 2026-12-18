from pathlib import Path
import shutil
base_dir=Path(__file__).resolve().parent
parent=base_dir.parent/'reconcile'
# Reuse the pinned GPT staging and controls. Do not run the old loss witness.
source=(parent/'run.py').read_text().split('audit=(here')[0]
exec(source.replace('reload_offline(fresh,candidate)','offline(fresh)').replace(" and fresh.evaluate('strideBuildVersion()')=='1.0.223'","").replace('here=Path(__file__).resolve().parent','here=parent'))
def patch(html):
 def sub(needle,value,n=1):
  nonlocal html
  assert html.count(needle)==n,(needle,html.count(needle))
  html=html.replace(needle,value)
 sub('<head>','<head><script>Object.defineProperty(window,"localStorage",{configurable:true,get(){throw Error("BRIDGE_REQUIRED")}})</script><script src="./bridge.js"></script>')
 sub("bootProfile();syncGyms();if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});","bootProfile();")
 sub('function commitFeedback(advancePartial=false)','async function commitFeedback(advancePartial=false)')
 sub('localStorage.setItem(profileKey,JSON.stringify(next));profiles=next;d=data;', 'localStorage.reset(profileKey,JSON.stringify(next));profiles=next;d=data;')
 sub("save();document.getElementById('feedbackdialog').remove();","if(!await localStorage.close(JSON.stringify(profiles)))return;document.getElementById('feedbackdialog').remove();",2)
 return html
html=patch((candidate/'index.html').read_text())
(candidate/'frame.html').write_text(html)
for file in ['index.html','bridge.js','app.js','store.js']:
 shutil.copyfile(base_dir/file,candidate/file)
worker=candidate/'sw.js'
key=candkey+'-c1-'+digest(''.join((candidate/f).read_text() for f in ['index.html','bridge.js','app.js','store.js','frame.html']).encode())[:12]
worker.write_text(worker.read_text().replace(candkey,key).replace('const core=[',"const core=['./frame.html','./bridge.js','./store.js','./app.js',"))
candkey=key
def out(**args):print(json.dumps(args,ensure_ascii=False),flush=True)
out(cache=key,frame=digest(html.encode()),worker=digest(worker.read_bytes()))
def offline(p):
 refused=srv.rejected
 response=p.reload(wait_until='domcontentloaded')
 assert response.from_service_worker and srv.rejected>refused
 assert response.body()==(candidate/'index.html').read_bytes()
def reader(p):
 p.wait_for_selector('iframe',timeout=4000)
 f=p.frames[1]
 f.wait_for_function('typeof show==="function" && !!d.program')
 assert f.evaluate('strideBuildVersion()')=='1.0.223'
 return f
def wait(p):
 p.evaluate('()=>pending')
 if not p.locator('iframe').count():raise RuntimeError(p.inner_text('#state'))
 return p.evaluate('Journal.read()')
def data(h):return h['doc']['items']['qa-actual']['data']
def setup(b):
 c,old,p,tab=start(b)
 p.set_default_timeout(5000)
 p.locator('#seed').click()
 f=reader(p)
 return c,old,p,f,tab
def launch(p,f,once):
 if once:
  f.evaluate("goalEditor()")
  f.locator('[onclick="strideOnceDialog()"]').first.click()
  f.select_option('#onceFocus','upper')
  f.locator('[onclick="strideSaveOnce()"]').first.click()
  wait(p)
 launch60(f)
 h=wait(p)
 assert bool(data(h)['active'].get('once'))==once
 return h
def work(p,f,partial,extra=False):
 if extra:
  js=helpers.split('def batch(')[1].split('page.evaluate("""')[1].split('"""')[0]
  js=js.replace('if(recover){',"""if(recover){
   const add=document.querySelector('.stride-rest-extra-set');
   if(add&&!add.disabled&&window.extras<9){
    click(add);if(a.restSetChoice)window.extras++;
   }""")
  f.evaluate('window.extras=0')
  result=f.evaluate(js,dict(mode='stock',stop=False,style='normal'))
  advance(p,result['now'])
 else:
  # Frame actions run under the top-level Playwright clock.
  js=helpers.split('def batch(')[1].split('page.evaluate("""')[1].split('"""')[0]
  result=f.evaluate(js,dict(mode='stock',stop=partial,style='normal'))
  advance(p,result['now'])
 h=wait(p)
 if partial:
  f.evaluate('stopSession()')
  h=wait(p)
 else:f.locator('button[onclick="finish()"]').click(force=True)
 assert bool(data(h)['active'].get('partial'))==partial
 return h
def confirm(f):
 f.locator('#fd').select_option('easy')
 f.locator('#ff').select_option('low')
 f.get_by_role('button',name='Enregistrer mon bilan').click(force=True)
def scenario(b,name):
 c,old,p,f,tab=setup(b)
 once=name.startswith('once');partial=name.endswith('partial')
 baseline=wait(p)
 launch(p,f,once)
 before=work(p,f,partial,name=='extra')
 confirm(f)
 after=wait(p)
 out(case=name,rev=after['rev'],event=after['event'],logs=len(data(before)['active']['logs']))
 assert not data(after)['active']
 c.close()
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for name in ['program','once','once-partial','extra']:scenario(b,name)
 b.close()
srv.shutdown()

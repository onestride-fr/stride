"""Local-only replay of the GPT witness with both pinned production shells."""
import hashlib,json,subprocess,sys,tempfile,textwrap
from pathlib import Path
here=Path(__file__).resolve().parent
repo=here.parents[3]
def git(*args):
 return subprocess.check_output(['git',*args],cwd=repo)
def show(ref,file):
 return git('show',ref+':'+file).decode()
def digest(data):
 return hashlib.sha256(data).hexdigest()
oldref='505f87d13554fc15b4183d6463b7041cde8e47b0'
newref='38c84b6c4e43c64630a71598d5ab84562d2daf62'
workflow=show('641b9903a1b7e160520e18d22b8195fe831bb9e9','.github/workflows/qa-gpt-r276-journal-old-writer-review.yml')
native=textwrap.dedent(workflow.split("gpt_native.py <<'PY'\n")[1].split('\n          PY')[0])
helpers=show('cc1c6e9d29f407e89f418abf07dfd1a8c9a72998','ops/qa/r269-ch14-ch17-joint-admission/pwa.py')
workspace=tempfile.TemporaryDirectory()
root=Path(workspace.name)
for ref,name,html,worker in [
 (oldref,'stock','cd3b61e07227a169e007e4592bca775829ccb35994c4d4883c6546b30cf5092d','18446b4fc615d6647180e859ab53b60729c015763654c7f7f39a4a4fa1dffd4f'),
 (newref,'candidate','98ec547f921c1c67de04295e55ce24d2fc4f003a9c75261b7c0a66ed4cf3b9bc','ad06b6620687400fd00c1d90af4aadd33aa71069ce3b5abe0201f35065ea9558')]:
 folder=root/name
 folder.mkdir()
 subprocess.run(['tar','-xf','-','-C',folder],input=git('archive',ref,'demo2',':(exclude)demo2/tests'),check=True)
 for file in ['build-stride-demo-catalogue.py','stride_catalogue_build.py','stride-official-catalogue.js']:
  (folder/file).write_text(show(newref,'ops/'+file))
 src=folder/'demo2'
 subprocess.run([sys.executable,folder/'build-stride-demo-catalogue.py',src],check=True,stdout=subprocess.PIPE)
 sw_file=src/'sw.js'
 sw_file.write_text(sw_file.read_text().replace('coach-demo2-','stride-demo-current-'))
 assert digest(sw_file.read_bytes())==worker and digest((src/'index.html').read_bytes())==html
 print(json.dumps(dict(ref=ref,html=html,worker=worker)),flush=True)
sys.argv[1:]=[str(root/name/'demo2') for name in ['stock','candidate']]
exec(helpers.split('\nwith sync_playwright()',1)[0])
import re
exec('def cache_key'+native.split('def cache_key')[1].split('stockkey=')[0])
stockkey,candkey=cache_key(stock),cache_key(candidate)
exec(textwrap.dedent(' def launch60'+native.split(' def launch60')[1].split(' launch60(old);')[0]))
seed=native.split('old.evaluate("""')[1].split('""")')[0]
def start(browser):
 srv.cut=False
 srv.build=stock
 c=browser.new_context(viewport={'width':390,'height':844},timezone_id='UTC')
 c.route('**/*',lambda r:r.continue_() if r.request.url.startswith(url) else r.abort())
 def tab():
  p=c.new_page();p.on('dialog',lambda d:d.accept());p.goto(url,wait_until='domcontentloaded')
  return p
 old=tab();sw(old,stockkey);old.clock.set_fixed_time(base);old.evaluate(seed)
 launch60(old);batch(old);finish(old,'low');old.evaluate("show('home')")
 baseline=snapshot(old)
 assert baseline['count']==baseline['completed']==1
 srv.build=candidate;change_shell(old,candidate,candkey)
 fresh=tab();sw(fresh,candkey);fresh.clock.set_fixed_time(base+timedelta(days=2))
 srv.cut=True;reload_offline(fresh,candidate)
 assert old.evaluate('strideBuildVersion()')=='1.0.219' and fresh.evaluate('strideBuildVersion()')=='1.0.223'
 return c,old,fresh,tab

audit=(here/'receipt.js').read_text()
def install(p):
 p.evaluate(audit)
def exercise(browser,total):
 c,old,fresh,tab=start(browser)
 install(fresh)
 baseline=fresh.evaluate('audit.source()')
 first=fresh.evaluate('audit.observe(0)')
 launch60(fresh)
 if total==24:
  # Nine voluntary extra sets via the real rest button, leaving the plan untouched.
  js=helpers.split('def batch(')[1].split('page.evaluate("""')[1].split('"""')[0]
  js=js.replace('if(recover){',"""if(recover){
   const add=document.querySelector('.stride-rest-extra-set');
   if(add&&!add.disabled&&window.extras<9){
    click(add);if(a.restSetChoice)window.extras++;
   }""")
  fresh.evaluate('window.extras=0')
  res=fresh.evaluate(js,dict(mode='stock',stop=False,style='normal'))
  advance(fresh,res['now'])
  assert fresh.evaluate('window.extras')==9
 else:batch(fresh)
 active=fresh.evaluate('d.active')
 assert len(active['logs'])==total,len(active['logs'])
 finish(fresh,'low')
 new=snapshot(fresh)
 assert new['count']==new['completed']==2
 print(json.dumps(dict(native=total,extra=total-15)),flush=True)
 return c,old,fresh,tab,baseline,first,active

def test(browser,total):
 c,old,p,tab,baseline,first,active=exercise(browser,total)
 before=p.evaluate('audit.source()')
 assert old.evaluate('d.history.length')==1 and snapshot(old)['count']==2
 guards=p.evaluate("""async a=>{
  const code=f=>f().then(()=>null,e=>e.message);
  const stale=await code(()=>audit.observe(0,a));
  const wrong=await code(()=>audit.observe(1,{...a,strideAttemptEpoch:a.start+1}));
  const loss=await code(()=>audit.observe(1,{...a,logs:a.logs.slice(1)}));
  const both=await Promise.all([audit.observe(1,a),audit.observe(1,a)]);
  const raw=audit.source();
  const check=edit=>{const doc=JSON.parse(raw);edit(doc,doc.items['qa-actual'].data);return code(()=>audit.review(JSON.stringify(doc)))};
  const other=await check(doc=>doc.current='neighbor');
  const neighbor=await check(doc=>doc.items.neighbor.data.weight++);
  const active=await check((_,d)=>d.active={...a,start:a.start+1});
  const resurrect=await check((_,d)=>d.active=a);
  const changed=await check((_,d)=>d.history.at(-1).logs[1].kg++);
  const advanced=await check((_,d)=>d.history.at(-1).logs[1].afterIndex=0);
  const duplicate=await check((_,d)=>d.history.push(d.history.at(-1)));
  return {both,codes:[stale,wrong,loss,other,neighbor,active,resurrect,changed,advanced,duplicate]};
 }""",active)
 assert guards['codes']==['REVISION','ATTEMPT','SERIES','OWNER','NEIGHBOR','ACTIVE_CONFLICT','RESURRECTION','CONTENT_CONFLICT','ADVANCED_REVIEW','DUPLICATE'],guards
 receipt,same=guards['both']
 assert receipt==same and receipt['parent']==first['digest'] and receipt['revision']==2
 assert receipt['digest']==digest(before.encode())
 witness=tab()
 install(witness)
 assert witness.evaluate('a=>audit.observe(1,a)',active)==receipt
 assert witness.evaluate('audit.review()')['revision']==2
 witness.close()
 assert p.evaluate('s=>audit.review(s)',before)['id']==receipt['id']
 assert p.evaluate('s=>audit.review(s).catch(e=>e.message)',baseline)=='DIVERGED'
 assert p.evaluate('audit.source()')==before
 old.locator('#duration').select_option('45')
 old.wait_for_function('d.lastDuration===45')
 original=snapshot(p)
 reload_offline(p,candidate)
 assert snapshot(p)==original
 assert original['count']==original['completed']==1
 def verify(page):
  install(page)
  assert page.evaluate('audit.review().catch(e=>e.message)')=='DIVERGED'
  assert page.evaluate('s=>audit.review(s).catch(e=>e.message)',before)=='STALE_RESTORE'
  h=page.evaluate('audit.read()')
  assert h['receipt']==receipt and h['raw']==before and h['revision']==2
  assert len(h['d']['history'][-1]['logs'])==total
  assert h['d']['history'][-1]['logs']==active['logs']
  assert page.evaluate('d.history.length')==1
  return page.evaluate('audit.source()')
 lost=verify(p)
 assert p.evaluate('audit.observe(2).catch(e=>e.message)')=='STALE_REPLAY'
 assert original['neighbor']==json.loads(before)['items']['neighbor']
 assert json.loads(lost)['items']['qa-actual']['data']['history']==json.loads(baseline)['items']['qa-actual']['data']['history']
 p.close()
 reopened=tab()
 reload_offline(reopened,candidate)
 assert verify(reopened)==lost
 for folder,key,expected in [(stock,stockkey,'1.0.219'),(candidate,candkey,'1.0.223')]:
  srv.cut=False;srv.build=folder
  change_shell(reopened,folder,key)
  srv.cut=True;reload_offline(reopened,folder)
  assert reopened.evaluate('strideBuildVersion()')==expected
  assert verify(reopened)==lost
 print(json.dumps(dict(series=total,receipt=receipt,guards=guards['codes'],product=[2,1],revisionAfterReplay=2,
  after=digest(lost.encode()),reader='DIVERGED',restore='STALE_RESTORE',nativeHistoryUnchangedAfterLoss=True,
  cycle=[272,276,272,276],neighborExact=True,admission='HOLD')),flush=True)
 c.close()
 return receipt

def gap(browser):
 c,old,p,tab,baseline,first,active=exercise(browser,15)
 failure=p.evaluate("""async a=>{
  const proto=IDBObjectStore.prototype,put=proto.put;
  proto.put=function(v,k){proto.put=put;return this.add(v,k)};
  return audit.observe(1,a).then(()=>null,e=>e.name)
 }""",active)
 assert failure=='ConstraintError'
 assert p.evaluate('audit.read()')['receipt']==first
 assert p.evaluate('audit.review().catch(e=>e.message)')=='DIVERGED'
 old.locator('#duration').select_option('45')
 old.wait_for_function('d.lastDuration===45')
 reload_offline(p,candidate)
 install(p)
 assert snapshot(p)['count']==1
 assert p.evaluate('audit.read()')['receipt']==first
 assert p.evaluate("""async()=>new Promise(resolve=>{
  const q=indexedDB.open('qa-ch16-receipt-review');
  q.onsuccess=()=>{const db=q.result,r=db.transaction('audit').objectStore('audit').getAllKeys();
   r.onsuccess=()=>{db.close();resolve(r.result.sort())}};
 })""")==sorted(['head','receipt:'+first['id'],'revision:1'])
 print(json.dumps(dict(gap=failure,seriesLostBeforeReceipt=15,lastConfirmed=1,complete=False,admission='HOLD')),flush=True)
 c.close()

with sync_playwright() as w:
 browser=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 print(json.dumps(dict(chromium=browser.version)),flush=True)
 a,b=[test(browser,total) for total in [15,24]]
 assert a['id']==b['id'] and a['content']!=b['content']
 print(json.dumps(dict(sameLogicalAttempt=True,conflictingContent=True,merge=False)),flush=True)
 gap(browser)
 browser.close()
srv.shutdown()

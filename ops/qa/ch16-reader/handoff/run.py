"""Adversarial ordering tests against the unmodified e71721e QA candidate."""
from pathlib import Path
here=Path(__file__).resolve().parent
atomic=here.parent/'atomic'
driver=(atomic/'run.py').read_text().split('with sync_playwright() as w:')[0]
exec(driver.replace('base_dir=Path(__file__).resolve().parent','base_dir=atomic'))
import os
frozen=json.loads((atomic/'candidate.jsonl').read_text().splitlines()[2])
assert frozen['cache']==candkey and frozen['worker']==digest(worker.read_bytes())
assert frozen['frame']==digest(html.encode())
def raw(p):return p.evaluate("localStorage.getItem('stride-demo-web-v1-profiles')")
def old_write(old,minutes):
 assert old.evaluate("strideBuildVersion()")=='1.0.219'
 old.locator('#duration').select_option(str(minutes))
 old.wait_for_function('n=>d.lastDuration===n',arg=minutes)
 assert snapshot(old)['duration']==minutes
def lock(p):
 p.evaluate("""()=>{navigator.locks.request('qa-authority',{mode:'exclusive'},()=>new Promise(done=>{
 window.releaseLock=done;
 }))}""")
 p.wait_for_function('!!window.releaseLock')
def held(old):
 assert old.evaluate("async()=> (await navigator.locks.query()).held.some(x=>x.name==='qa-authority')")
def begin(b,second=False):
 if second:
  # Instantiate a second real r272 document before the worker upgrade.
  code=source.split('def start(browser):')[1].split(' return c,old,fresh,tab')[0]
  code=code.replace(' srv.build=candidate;',""" peer=tab();sw(peer,stockkey);peer.clock.set_fixed_time(base+timedelta(days=2))
 peer.evaluate("show('home')")
 srv.build=candidate;""").replace('reload_offline(fresh,candidate)','offline(fresh)').replace(" and fresh.evaluate('strideBuildVersion()')=='1.0.223'",'')
  scope=globals().copy()
  exec('def pair(browser):'+code+' return c,old,fresh,tab,peer',scope)
  c,old,p,tab,peer=scope['pair'](b)
 else:
  c,old,p,tab=start(b);peer=None
 p.set_default_timeout(8000)
 p.wait_for_selector('#seed')
 assert inspect(p) is None
 lock(p);held(old)
 return c,old,p,tab,peer
def before(b):
 c,old,p,tab,peer=begin(b,True)
 # Pending changes to the fictional neighbor are sent by native save(), not by the harness.
 peer.evaluate("profiles.items.neighbor.data.history.push({id:'neighbor-before'})")
 launch60(peer);batch(peer);finish(peer,'low')
 complete=raw(peer)
 assert snapshot(peer)['count']==2 and 'neighbor-before' in complete
 with p.expect_event('pageerror') as error:p.click('#seed')
 assert error.value.message=='BASE' and 'BASE' not in p.inner_text('#state')
 assert inspect(p) is None and keys(p)==[]
 held(old);old_write(old,45)
 lost=raw(old)
 assert snapshot(old)['count']==1 and 'neighbor-before' not in lost
 assert inspect(p) is None
 offline(p);p.click('#seed');reader(p)
 h=wait(p)
 assert h['raw'][0]==lost and p.evaluate('Journal.coherent(lease.h)')
 assert len(data(h)['history'])==1 and h['doc']['items']['neighbor']['data']['history']==[]
 out(case='before',webLock=True,firstRefusal='BASE',visible=False,firstHash=digest(complete.encode()),
     acceptedHash=digest(lost.encode()),events=[2,1],neighborLost=True,blindAcceptance=True,
     missingLogs=len(json.loads(complete)['items']['qa-actual']['data']['history'][-1]['logs']))
 c.close()
def during(b):
 c,old,p,tab,_=begin(b)
 initial=raw(old)
 # Keep the actual IndexedDB transaction open after its last add succeeds.
 p.evaluate("""()=>{
 window.events=[];
 const proto=IDBObjectStore.prototype,add=proto.add;
 proto.add=function(v,k){
  const r=add.call(this,v,k);
  if(k==='v1'){
   proto.add=add;
   this.transaction.addEventListener('complete',()=>events.push('complete'));
   const hold=()=>{if(!window.resumeSeed)this.get('head').onsuccess=hold};
   r.onsuccess=()=>{events.push('v1-written');hold()};
  }
  return r;
 };
 }""")
 p.click('#seed');p.wait_for_function("events.length===1")
 held(old);old_write(old,45)
 changed=raw(old);assert changed!=initial
 assert p.evaluate("events.slice()")==['v1-written']
 p.evaluate("events.push('r272-written');window.resumeSeed=true")
 refuse(p,'LEGACY_DIVERGED')
 h=inspect(p)
 assert h['raw'][0]==initial and h['doc']==json.loads(initial)
 order=p.evaluate('events.slice()')
 assert order==['v1-written','r272-written','complete']
 offline(p);refuse(p,'LEGACY_DIVERGED')
 assert inspect(p)==h and raw(p)==changed
 out(case='during',order=order,webLock=True,keys=keys(p),source=digest(changed.encode()),
     captured=digest(initial.encode()),status=p.inner_text('#state'),preserved=True)
 c.close()
def after(b):
 c,old,p,tab,_=begin(b)
 old.evaluate('window.documentId=crypto.randomUUID()')
 identity=old.evaluate('window.documentId')
 dev=c.new_cdp_session(old)
 p.bring_to_front()
 dev.send('Page.setWebLifecycleState',{'state':'frozen'})
 p.click('#seed');f=reader(p)
 baseline=wait(p)
 launch(p,f,True)
 prior=work(p,f,True)
 confirm(f);closed=wait(p)
 check_closed(p,baseline,prior,closed,True,True)
 replay(p,prior,closed)
 assert len(keys(p))==closed['rev']+2
 archived=keys(p)
 p.close()
 assert c.pages==[old]
 dev.send('Page.setWebLifecycleState',{'state':'active'})
 old.bring_to_front()
 assert old.evaluate('window.documentId')==identity
 old_write(old,45)
 lost=raw(old)
 assert snapshot(old)['count']==1
 q=tab();offline(q);refuse(q,'LEGACY_DIVERGED')
 assert inspect(q)==closed and keys(q)==archived and raw(q)==lost
 assert len(data(closed)['history'])==2
 out(case='after',oldDocumentSurvived=True,compatibleTabsDuringWrite=0,
     receipt=closed['lastReceipt'],collision='CONTENT_CONFLICT',closureCount=2,
     legacyCount=1,coexisting=True,status=q.inner_text('#state'),keys=archived)
 c.close()
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 out(chromium=b.version)
 for case in os.getenv('CASES','before during after').split():globals()[case](b)
 b.close()
srv.shutdown()

"""Interrupt a pending transaction after its requests have been issued."""
from pathlib import Path
exec(Path(__file__).with_name('run.py').read_text().split('with sync_playwright() as w:')[0])
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 c,old,p,f,tab=setup(b)
 baseline=wait(p)
 launch(p,f,True)
 before=work(p,f,True)
 original=keys(p)
 p.evaluate("""()=>{
  const proto=IDBObjectStore.prototype,put=proto.put;
  proto.put=function(value,key){
   const request=put.call(this,value,key);
   if(key==='head'){
    proto.put=put;
    const hold=()=>{window.qaHeld=true;this.get('head').onsuccess=hold};
    request.onsuccess=hold;
   }
   return request;
  };
 }""")
 confirm(f)
 p.wait_for_function('window.qaHeld===true')
 assert p.locator('iframe').get_attribute('inert') is not None
 assert f.evaluate("!!document.getElementById('feedbackdialog')")
 target=c.new_cdp_session(p).send('Target.getTargetInfo')['targetInfo']['targetId']
 dev=b.new_browser_cdp_session()
 session=dev.send('Target.attachToTarget',dict(targetId=target))['sessionId']
 with p.expect_event('crash',timeout=10000):
  dev.send('Target.sendMessageToTarget',dict(sessionId=session,message=json.dumps(dict(id=1,method='Page.crash'))))
 page=tab();offline(page)
 frame=reader(page)
 assert wait(page)==before and keys(page)==original
 frame.evaluate("show('train');finish()")
 confirm(frame)
 after=wait(page)
 check_closed(page,baseline,before,after,True,True)
 replay(page,before,after)
 out(interrupt='pending IDB after put success before oncomplete',restoredRevision=before['rev'],
     retryRevision=after['rev'],receiptCount=1,logs=len(data(before)['active']['logs']))
 b.close()
srv.shutdown()

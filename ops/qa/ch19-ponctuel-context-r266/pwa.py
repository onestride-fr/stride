"""Observe each worker via CDP and read its lexical cache key from that target."""
import hashlib
import json
import os
from pathlib import Path
from datetime import datetime, timezone, timedelta
from uuid import uuid4
from urllib.request import urlopen
from http.client import RemoteDisconnected
import re
import sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from playwright.sync_api import sync_playwright

stock, candidate = map(lambda s: Path(s).resolve(), sys.argv[1:3])
current = stock
offline = False

class Handler(SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs):
        super().__init__(*args,directory=str(current),**kwargs)
    def do_GET(self):
        if offline:
            self.connection.close()
            return
        if 'If-Modified-Since' in self.headers:
            del self.headers['If-Modified-Since']
        super().do_GET()
    def end_headers(self):
        self.send_header('Cache-Control','no-store')
        super().end_headers()
    def log_message(self,*args):
        pass

server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
Thread(target=server.serve_forever,daemon=True).start()
origin=f'http://127.0.0.1:{server.server_port}/'
from playwright.sync_api import expect
# Reuse Objectifs/profile and proven native activity/one-off helpers without starting a second HTTP server.
fixture=open('fixture.py').read()
exec(fixture[fixture.index('def date('):fixture.index('def add_fatigue(page):')])
t0=datetime(2026,1,5,18,tzinfo=timezone.utc)
weeks=4; level='regular'; freq=2; lt=90; experience='familiar'; mode='gym'; focus='strength'; secondary=[]; sportfreq=0; weekdays=[1,4]; name={1:'lundi',4:'jeudi'}
prior=open('prior19.py').read()
exec('def complete('+prior.split('def complete(',1)[1].split('\n\ncases=',1)[0])
route=open('ops/qa/ch19-ponctuel-context-r266/native.py').read()
exec(route[route.index('def nav('):route.index('with sync_playwright() as w:')])
A='QA'; B='Autre salle fictive'; rest='button[onclick="strideFinishExerciseRest(d.active)"]'
candidate_hash='e38d9fde2295daa7df43c4df97c83cb49c1f0cb122bad5ca0c637c36b768198b'
stock_hash='092a96e18a066bb298e43ff0b1de112f686288bcbe2393f57f3f3f963e491943'
def snapshot(page):
    return page.evaluate('JSON.stringify([d.program,d.active,d.history,d.externalSports,d.strideOnce,localStorage.getItem(profileKey)])')
def view_once(page,effective):
    before=snapshot(page)
    page.locator('.stride-once-program').click()
    dlg=page.locator('#strideUpcomingSession[open]')
    p=dlg.locator(':scope > p').first.inner_text()
    expect(dlg.locator('[data-stride-once-effort-context]')).to_have_count(1 if effective else 0)
    assert ('Habituelle' in p) if effective else 'Très soutenue +++' in p,p
    # Both ways of leaving the panel are read-only.
    dlg.get_by_role('button',name='Fermer',exact=True).click()
    assert snapshot(page)==before
    page.locator('.stride-once-program').click();page.keyboard.press('Escape')
    expect(dlg).to_have_count(0)
    assert snapshot(page)==before
    print('PREVIEW_READ_ONLY',p,flush=True)
def one_native_set(page):
    btn=page.locator('#strideCardioAction')
    btn.click()
    advance(page,page.evaluate('d.active.cardioTimer.end')+1000)
    page.evaluate('strideUpdateCardioAction()');btn.click()
    if page.evaluate('!!d.active.rest'):
        advance(page,page.evaluate('d.active.rest')+1000)
        if page.locator(rest).is_visible():page.locator(rest).click()
    page.locator('#kg').fill('19')
    page.locator('#reps').fill('9'); page.locator('#strideWorkSetAction').click()
    assert page.evaluate('d.active.logs.some(z=>z.kg===19&&z.reps===9)')
try:
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.environ['STRIDE_CHROMIUM'],
            args=['--no-sandbox','--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
        page=browser.new_page(viewport={'width':390,'height':844},timezone_id='UTC',service_workers='allow')
        cdp=page.context.new_cdp_session(page)
        versions={}
        def update(event):
            for v in event['versions']:versions[v['versionId']]=v
        cdp.on('ServiceWorker.workerVersionUpdated',update)
        cdp.send('ServiceWorker.enable')
        prep(page)
        previous=None; saved=None
        for index,current in enumerate([stock,candidate,stock]):
            offline=False
            page.context.set_offline(False)
            page.evaluate("""async()=>{const r=await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'});await r.update()}""")
            for _ in range(200):
                active=[v for v in versions.values() if v['status']=='activated' and v['runningStatus']=='running' and v['scriptURL']==origin+'sw.js']
                if len(active)==1 and (previous is None or versions[previous]['status']=='redundant') and active[0].get('targetId'):break
                page.wait_for_timeout(100)
            else: raise AssertionError(versions)
            v=active[0]
            target=v['targetId']
            bcdp=browser.new_browser_cdp_session()
            sid=bcdp.send('Target.attachToTarget',{'targetId':target,'flatten':False})['sessionId']
            replies=[]
            def received(event):
                if event['sessionId']==sid:replies.append(json.loads(event['message']))
            bcdp.on('Target.receivedMessageFromTarget',received)
            bcdp.send('Target.sendMessageToTarget',{'sessionId':sid,'message':json.dumps({'id':1,'method':'Runtime.evaluate','params':{'expression':'C','returnByValue':True}})})
            for _ in range(100):
                if any(m.get('id')==1 for m in replies):break
                page.wait_for_timeout(50)
            key=next(m for m in replies if m.get('id')==1)['result']['result']['value']
            assert key==re.search("const C='([^']+)'",(current/'sw.js').read_text())[1]
            bcdp.detach()
            required=('onestride-local-sharing.js?v=r176-safety','stride-coach-safety.js?v=12')
            expected=[stock_hash,candidate_hash,stock_hash][index]
            assert hashlib.sha256((current/'index.html').read_bytes()).hexdigest()==expected
            cache=page.evaluate("""async({key,required})=>{
                const c=await caches.open(key);
                const files=await Promise.all(required.map(async f=>{
                    const r=await c.match(new URL(f,location.href).href);
                    return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await r.arrayBuffer()))).map(x=>x.toString(16).padStart(2,'0')).join('');
                }));
                return {files,keys:await caches.keys()};
            }""",{"key":key,"required":required})
            assert all(not x.startswith('coach-demo2-') or x==key for x in cache['keys']),cache
            assert cache['files']==[hashlib.sha256((current/f.split('?')[0]).read_bytes()).hexdigest() for f in required]
            offline=True
            page.context.set_offline(True)
            response=page.goto(origin+f'?offline-proof={index}',wait_until='domcontentloaded')
            assert response.from_service_worker
            assert hashlib.sha256(response.body()).hexdigest()==expected
            assert page.evaluate("!!navigator.serviceWorker.controller")
            if saved is not None:assert snapshot(page)==saved
            print('WORKER',json.dumps({'version':v['versionId'],'previous':previous,'previousRedundant':not previous or versions[previous]['status']=='redundant',
              'cache':key,'html':expected,'fromSW':response.from_service_worker,'safetyAndShareModuleHashes':cache['files']}),flush=True)
            probe=origin+'uncached-offline-probe-'+uuid4().hex
            try:urlopen(probe,timeout=5)
            except (OSError,RemoteDisconnected):pass
            else:raise AssertionError('origin responded offline')
            assert page.evaluate("""async url=>{try{await fetch(url,{cache:'no-store'});return false}catch(e){return true}}""",probe)
            print('BOTH_TRANSPORT_PROBES_REJECTED',index,flush=True)
            if index==0:
                before=page.evaluate('JSON.stringify([d.program,d.history])')
                activity(page)
                assert before==page.evaluate('JSON.stringify([d.program,d.history])')
                assert page.evaluate("externalSportEvents().length===1 && externalExposure().hard")
                form(page,'upper','strong')
                view_once(page,False)
            if index==1:
                view_once(page,True)
                launch(page)
                assert page.evaluate("d.active.once.effortApplied==='normal' && !d.active.programId && d.program.completed===0")
                one_native_set(page)
                # Verify the old document can reopen this real, not seeded, active workout.
                print('ACTIVE_ON_CANDIDATE',page.evaluate("JSON.stringify([d.active.sessionName,d.active.i,d.active.logs.length,d.active.once.effortApplied])"),flush=True)
            if index==2:
                assert page.evaluate("d.active.logs.some(z=>z.kg===19&&z.reps===9)")
                page.get_by_role('button',name='Reprendre →',exact=True).click()
                complete(page,0,A)
                assert page.evaluate("d.history.length===1 && d.history[0].once && !d.history[0].programId && d.program.completed===0 && d.history[0].logs.filter(z=>z.kg===19&&z.reps===9).length===1")
                before=snapshot(page)
                nav(page,'history')
                page.locator('[data-stride-once-remove]').click()
                expect(page.locator('#sessionpage')).to_contain_text('19 kg')
                page.get_by_role('button',name='Toutes les séances',exact=False).click()
                assert snapshot(page)==before
                nav(page,'home');page.get_by_role('button',name='Revenir à mon programme',exact=True).click()
                assert page.evaluate("!d.strideOnce && !d.active && d.program.completed===0 && d.history.length===1")
                before=snapshot(page)
                q=form(page,'upper','normal','Pas de sport')
                expect(q.locator('#onceStatus')).to_contain_text('Ne commence pas une séance')
                assert snapshot(page)==before
                page.keyboard.press('Escape')
                page.reload(wait_until='domcontentloaded')
                nav(page,'history')
                page.locator('[data-stride-once-remove]').click()
                expect(page.locator('#sessionpage')).to_contain_text('19 kg')
                assert snapshot(page)==before
                print('JOURNAL_AFTER_OFFLINE_ROLLBACK',page.evaluate("JSON.stringify([d.history.length,d.program.completed,d.history[0].sessionName,externalSportEvents().length])"),flush=True)
            previous=v['versionId'];saved=snapshot(page)
        browser.close()
finally:server.shutdown()

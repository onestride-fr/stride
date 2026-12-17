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
fixture=Path('fixture.py').read_text()
exec(fixture[fixture.index('def date('):fixture.index('def add_fatigue(page):')])
exec(fixture[fixture.index('def batch('):fixture.index('\ntry:\n with sync_playwright()')])
t0=datetime(2026,1,5,18,tzinfo=timezone.utc)
weeks=4; level='regular'; freq=2; lt=90; experience='familiar'; mode='gym'; focus='strength'; secondary=[]; sportfreq=0; weekdays=[1,4]; name={1:'lundi',4:'jeudi'}
rest='button[onclick="strideFinishExerciseRest(d.active)"]'
stock_hash='68151aed80184dda0b4d06efb4dc3683bf4635eb51b7fe0d20b4b107bb0de83e'
candidate_hash=hashlib.sha256((candidate/'index.html').read_bytes()).hexdigest()
def snapshot(page):
    return page.evaluate('JSON.stringify([d.program,d.active,d.history,d.strideSessionOrders,localStorage.getItem(profileKey)])')
def nav(p,n):p.locator('nav button[data-route="'+n+'"]').click()
def edit_order(p):
    nav(p,'journey')
    p.get_by_role('button',name='Voir l’itinéraire de la séance').click()
    dlg=p.locator('#strideUpcomingSession[open]')
    expect(dlg).to_be_visible()
    list=dlg.locator('[data-stride-route-list]')
    p.get_by_role('button',name='Organiser',exact=True).tap()
    before=list.locator('.stride-route-preview-row').all_text_contents()
    first=list.locator('[data-route-row]:visible').last
    expect(first).to_be_visible()
    src=int(first.get_attribute('data-route-row')); target=src+1
    updated=list.locator(f'[data-route-row="{target}"]')
    expect(updated).to_have_count(1);expect(updated).not_to_be_visible()
    marker=first.locator('.stride-exercise-row b').inner_text()
    first.get_by_role('button',name='Descendre cet exercice').tap()
    expect(updated).to_be_visible()
    expect(updated.locator('.stride-exercise-row b')).to_have_text(marker)
    assert int(list.get_attribute('data-ux-page'))>=1
    after=list.locator('.stride-route-preview-row').all_text_contents()
    assert before!=after
    assert p.evaluate('Object.keys(d.strideSessionOrders||{}).length')==1
    dlg.get_by_role('button',name='Retour au parcours').tap()
    p.get_by_role('button',name='Voir l’itinéraire de la séance').tap()
    p.get_by_role('button',name='Organiser',exact=True).tap()
    for _ in range(10):
        if updated.is_visible():break
        dlg.locator('[data-ux-next]').first.tap()
    expect(updated.locator('.stride-exercise-row b')).to_have_text(marker)
    dlg.get_by_role('button',name='Retour au parcours').tap()
    print('NATIVE_TOUCH_REORDER_ACROSS_ADAPTIVE_PAGES',marker,src,target,flush=True)
    return p.evaluate('Object.values(d.strideSessionOrders)[0]')
try:
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.environ['STRIDE_CHROMIUM'],
            args=['--no-sandbox','--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
        page=browser.new_page(viewport={'width':320,'height':568},has_touch=True,timezone_id='UTC',service_workers='allow')
        cdp=page.context.new_cdp_session(page)
        versions={}
        def update(event):
            for v in event['versions']:versions[v['versionId']]=v
        cdp.on('ServiceWorker.workerVersionUpdated',update)
        cdp.send('ServiceWorker.enable')
        page.set_default_timeout(12000)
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
            assert all(not x.startswith('stride-demo-current-') or x==key for x in cache['keys']),cache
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
                assert page.evaluate("typeof strideJourneySetTab==='function' && !d.active && d.history.length===0")
            if index==1:
                assert page.evaluate("typeof strideJourneySetTab==='function'")
                decided=edit_order(page)
                nav(page,'journey')
                page.get_by_role('button',name='Semaine 2 · à venir',exact=True).tap()
                week=page.locator('.os-par-week')
                same=snapshot(page)
                for w,h in [(667,375),(430,932),(320,568)]:
                    page.set_viewport_size({'width':w,'height':h})
                    expect(week).to_have_attribute('data-par-selected','1')
                    page.wait_for_function("!document.querySelector('[data-stride-journey-week-rows][data-ux-density-overflow]')")
                    assert snapshot(page)==same
                nav(page,'home')
                page.get_by_role('button',name='C’est parti',exact=False).first.tap()
                page.wait_for_function('!!d.active')
                actual=page.evaluate("d.active.plan.filter(k=>!strideRouteFixed(k))")
                assert actual==decided,(actual,decided)
                batch(page,stop_after_set=True)
                assert page.evaluate("d.active.logs.filter(z=>z.kg===20).length===1 && d.history.length===0")
                page.evaluate("show('journey')")
                assert page.get_by_role('button',name='Reprendre ma séance').is_visible()
            if index==2:
                assert page.evaluate("typeof strideJourneySetTab==='function' && d.active.logs.filter(z=>z.kg===20).length===1 && d.history.length===0")
                page.get_by_role('button',name='Reprendre →',exact=True).tap()
                batch(page); finish(page)
                assert page.evaluate("d.history.length===1 && d.program.completed===1 && !d.active && !!d.history[0].logs.find(z=>z.kg===20)")
                settled=snapshot(page)
                page.reload(wait_until='domcontentloaded')
                assert snapshot(page)==settled
                print('OFFLINE_ROLLBACK_COMPLETION',page.evaluate("JSON.stringify([d.history.length,d.program.completed,d.history[0].logs.length])"),flush=True)
            previous=v['versionId'];saved=snapshot(page)
        browser.close()
finally:server.shutdown()

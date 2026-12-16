"""Observe each worker via CDP and read its lexical cache key from that target."""
import hashlib
import json
import os
from pathlib import Path
import re
import sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from playwright.sync_api import sync_playwright

stock, candidate = map(lambda s: Path(s).resolve(), sys.argv[1:])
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
try:
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.environ['STRIDE_CHROMIUM'],
            args=['--no-sandbox','--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
        page=browser.new_page()
        cdp=page.context.new_cdp_session(page)
        versions={}
        def update(event):
            for v in event['versions']:
                versions[v['versionId']]=v
        cdp.on('ServiceWorker.workerVersionUpdated',update)
        cdp.send('ServiceWorker.enable')
        page.goto(origin,wait_until='domcontentloaded')
        previous=None
        snapshot=None
        read_profile="()=>JSON.stringify([d.program,d.active,d.history])"
        for index,current in enumerate([stock,candidate,stock]):
            offline=False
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
            if index==0:
                page.evaluate("""()=>{
                  const gym='Salle fictive';
                  d={gym,birthDate:'1984-07-01',strideGymConfirmed:true,strideGoalsConfirmed:true,
                    focus:'muscle',secondary:[],preferredFrequency:3,lastDuration:60,level:'regular',
                    strideResistanceExperience:'familiar',coachScreen:'none',history:[],health:[],photos:[],settings:{}};
                  profiles={current:'synthetic',items:{synthetic:{name:'Fictif',data:d}}};
                  gyms={[gym]:{present:['bike','press','row','leg','ham','lat','hip','curl','pec'],absent:[]}};
                  show('home');save();programDialog();programSetup();
                }""")
                page.get_by_role('button',name='Accepter mon programme').click()
                page.evaluate("show('home')")
                page.get_by_role('button',name='C’est parti',exact=False).first.click()
                page.wait_for_function('!!d.active')
                snapshot=page.evaluate(read_profile)
            offline=True
            response=page.goto(origin+f'?offline-proof={index}',wait_until='domcontentloaded')
            digest=hashlib.sha256(response.body()).hexdigest()
            assert response.from_service_worker and digest==hashlib.sha256((current/'index.html').read_bytes()).hexdigest()
            assert page.evaluate(read_profile)==snapshot
            print(json.dumps(dict(version=v['versionId'],target=target,status=v['status'],running=v['runningStatus'],previous=previous,
                activeProfileUnchanged=True,previousStatus=versions[previous]['status'] if previous else None,key=key,sha256=digest,url=response.url,fromServiceWorker=response.from_service_worker)),flush=True)
            previous=v['versionId']
        browser.close()
finally:
    server.shutdown()

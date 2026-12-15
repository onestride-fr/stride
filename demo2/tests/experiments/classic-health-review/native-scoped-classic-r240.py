#!/usr/bin/env python3
"""Real Chromium QA; serve exact stock + scoped classic candidate, no biset module."""
from argparse import ArgumentParser
from datetime import datetime, timezone, timedelta
from hashlib import sha256
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
import importlib.util
import json
from pathlib import Path
import re
import threading
import time
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright
STOCK=('908b65cbb98e1f0e25ae6f5455ee28c57cd3d4b4dcbd549191204d68f21edbed','73a31963e5fc43f2dd2352c3ca089c118aeacb030617f38d81fc4ba77c9cfe6f')
OLD='stride-demo-current-v1.0.187-r240-catalogue-5'
NEW='stride-demo-current-r240-scoped-classic-local-only'
MARK='health_review_required_v1'
def digest(path): return sha256(path.read_bytes()).hexdigest()
def fingerprints(root): return tuple(digest(root/f) for f in ('index.html','sw.js'))
def load_reader(reader):
    s=importlib.util.spec_from_file_location('scoped',reader)
    m=importlib.util.module_from_spec(s);s.loader.exec_module(m);return m
def stage(root, candidate, reader):
    assert fingerprints(root)==STOCK,'Expected exact public r240 HTML/SW'
    for f in root.iterdir():
        if f.name not in {'index.html','sw.js'}:(candidate/f.name).symlink_to(f)
    html=reader.compatible_source((root/'index.html').read_text())
    assert 'strideHasSessionBoundReview' in html and 'stride-pair-native-fixture.js' not in html
    sw=(root/'sw.js').read_text()
    assert sw.count(OLD)==1
    (candidate/'index.html').write_text(html)
    (candidate/'sw.js').write_text(sw.replace(OLD,NEW))
def run(stock, candidate, chromium):
    use={'root':stock,'offline':False}
    class Handler(SimpleHTTPRequestHandler):
        def __init__(self,*a,**kw):super().__init__(*a,directory=str(use['root']),**kw)
        def log_message(self,*a):pass
        def do_GET(self):
            if use['offline']:
                self.close_connection=True
                self.connection.shutdown(2)
                return
            return super().do_GET()
        def end_headers(self):
            self.send_header('Cache-Control','no-store');super().end_headers()
    srv=ThreadingHTTPServer(('127.0.0.1',0),Handler)
    threading.Thread(target=srv.serve_forever,daemon=True).start()
    origin=f'http://127.0.0.1:{srv.server_port}/'
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=str(chromium),args=['--no-sandbox','--no-proxy-server','--disable-dev-shm-usage'])
        ctx=browser.new_context(timezone_id='Europe/Paris',viewport={'width':390,'height':844},service_workers='allow')
        ctx.route(re.compile('^(?!'+re.escape(origin)+')'),lambda r:r.abort())
        p=ctx.new_page()
        dialogs=[];p.on('dialog',lambda x:(dialogs.append(x.message),x.accept()))
        cdp=ctx.new_cdp_session(p)
        target=cdp.send('Target.getTargetInfo')['targetInfo']['targetId']
        versions={};docs=[]
        cdp.send('Network.enable')
        cdp.send('Network.setCacheDisabled',{'cacheDisabled':True})
        cdp.on('ServiceWorker.workerVersionUpdated',lambda x:versions.update({a['versionId']:a for a in x['versions']}))
        cdp.on('Network.responseReceived',lambda x:docs.append(x['response']) if x['type']=='Document' else None)
        cdp.send('ServiceWorker.enable')
        tick=datetime(2026,1,7,18,tzinfo=timezone.utc)
        p.clock.set_fixed_time(tick)
        p.goto(origin,wait_until='load')
        p.wait_for_function("navigator.serviceWorker.controller?.state==='activated'")
        p.evaluate("""()=>{
          const gym='Salle fictive',now=Date.now();
          gyms={[gym]:{present:['bike','walkmill','pal','dead','leg','ham','hip','dbshoulder','dblateral','hammercurl','triext','dbpress','dbrow'],absent:['press','row','lowrow','cablepress']}};
          d={name:'Profil fictif',history:[],programHistory:[],health:[],photos:[],settings:{},active:null,focus:'muscle',secondary:[],level:'advanced',preferredFrequency:2,birthDate:'1988-01-01',gym,coachScreen:'none',lastDuration:60,readiness:[],strideGymConfirmed:true,strideGoalsConfirmed:true};
          d.program=strideProgramDraft(8,2,null,now-7*86400000,'native-cycle');
          profiles={current:'scope-fictif',items:{'scope-fictif':{id:'scope-fictif',name:d.name,data:d}}};
          show('home');document.querySelector('#duration').value='60';save();
        }""")
        p.locator('button[onclick="start()"]').click()
        p.wait_for_function('!!d.active')
        p.evaluate("""()=>{const a=d.active,i=a.plan.indexOf('dbpress');if(i<0)throw Error('Référence haltères absente');a.i=i;a.s=0;a.rest=0;save();show('train')}""")
        p.locator('#kg').fill('22')
        p.locator('#reps').fill('10')
        p.locator('#strideWorkSetAction').click()
        p.wait_for_function("d.active.logs.some(z=>z.k==='dbpress'&&z.kg===22&&z.reps===10)")
        # Fixture only: same neutral payload and stoppedAt as the future producer.
        p.clock.set_fixed_time(tick+timedelta(minutes=1))
        p.evaluate("""token=>{const a=d.active;a.partial=true;a.stoppedAt=Date.now();a.rest=0;
           a.skipEvents=[...(a.skipEvents||[]),{reason:'restriction',healthReview:token,date:a.stoppedAt}];save();show('train')}""",MARK)
        assert not p.evaluate("typeof pairNativeFixture !== 'undefined'")
        before=p.evaluate("localStorage.getItem(profileKey)")
        p.evaluate("window.qaChanges=0;navigator.serviceWorker.addEventListener('controllerchange',()=>window.qaChanges++)")
        use['root']=candidate
        p.evaluate("async()=>{const r=await navigator.serviceWorker.ready;await r.update()}")
        p.wait_for_function("async()=>window.qaChanges>0&&(await navigator.serviceWorker.ready).active===navigator.serviceWorker.controller")
        deadline=time.monotonic()+15
        while time.monotonic()<deadline:
            settled=[v for v in versions.values() if v['status']=='activated' and v['runningStatus']=='running' and target in v.get('controlledClients',[])]
            keys=[]
            for w in ctx.service_workers:
                try: keys.append(w.evaluate('C'))
                except Exception: pass
            if len(settled)==1 and keys==[NEW] and all(v['status']=='redundant' for v in versions.values() if v!=settled[0]):break
            p.wait_for_timeout(100)
        else: raise AssertionError(('Worker candidate not settled',versions,keys))
        assert p.evaluate("async k=>(await caches.keys()).filter(x=>x.startsWith('stride-demo-current-')).join()===k",NEW)
        use['offline']=True
        url=origin+'?scoped-offline=1'
        response=p.goto(url,wait_until='load')
        html_hash=sha256(response.body()).hexdigest()
        assert html_hash==digest(candidate/'index.html') and response.from_service_worker
        assert any(a['url']==url and a.get('fromServiceWorker') and a.get('serviceWorkerResponseSource')=='cache-storage' for a in docs)
        assert before==p.evaluate("localStorage.getItem(profileKey)")
        assert p.evaluate("typeof pairNativeFixture==='undefined' && strideHasSessionBoundReview(d.active)")
        p.evaluate("show('train')")
        assert p.locator('button[onclick="resumeStopped()"]').count()==0
        p.evaluate("resumeStopped()")
        assert 'réévaluation' in dialogs[-1]
        assert before==p.evaluate("localStorage.getItem(profileKey)")
        p.locator('button[onclick="finish()"]').click()
        assert p.get_by_role('button',name='Continuer ma séance',exact=True).count()==0
        p.get_by_role('button',name='Enregistrer mon bilan',exact=True).click()
        p.wait_for_function("!d.active && d.history.length===1")
        assert p.evaluate("""()=>d.program.completed===0&&d.history[0].partial===true&&
         d.history[0].logs.length===1&&d.history[0].logs[0].kg===22&&d.history[0].logs[0].reps===10&&
         strideHasSessionBoundReview(d.history[0])&&strideRecentHealthSignal(Date.now())""")
        archived=p.evaluate("localStorage.getItem(profileKey)")
        p.clock.set_fixed_time(tick+timedelta(days=2,milliseconds=120000))
        p.reload(wait_until='load')
        assert archived==p.evaluate("localStorage.getItem(profileKey)")
        assert p.evaluate("!d.active&&!strideCanResume(d.history[0])&&!strideRecentHealthSignal(Date.now())")
        p.locator('nav button[data-route="history"]').click()
        p.locator('#sessionpage button[onclick="sessionDetail(0)"]').click()
        assert '22' in p.locator('#sessionpage').inner_text() and MARK not in p.locator('#sessionpage').inner_text()
        assert p.locator('button[onclick="reopenSession(0)"]').count()==0
        p.evaluate('reopenSession(0)')
        assert 'réévaluation' in dialogs[-1]
        assert archived==p.evaluate("localStorage.getItem(profileKey)")
        # Second synthetic profile: an independent completed archive with a detached marker.
        # This is deliberately not produced by the biset writer.
        p.evaluate("""token=>{const record=structuredClone(d.history[0]),gym=d.gym,now=Date.now();
           const separate={...record,programId:'independent-history',partial:false,closureKind:'finished',
             start:now-600000,end:now-300000,stoppedAt:undefined,feedback:{difficulty:'normal',fatigue:'normal'},
             skipEvents:[{reason:'restriction',healthReview:token,date:now+60000}]};
           const opened={...separate,programId:d.program.id,sessionNumber:1,i:separate.plan.length,
             feedback:null,partial:false,gym};
           d={...d,history:[separate],active:opened,readiness:[],painExcluded:[]};
           profiles.items['scope-independent']={name:'Témoin indépendant fictif',data:d};profiles.current='scope-independent';
           save();show('train');
        }""",MARK)
        closed=p.evaluate("localStorage.getItem(profileKey)")
        assert p.evaluate("""()=>strideHasDurableReview(d.history[0])&&!strideHasSessionBoundReview(d.history[0])&&
         !strideHistoryHealthSignal(d.history[0])&&!strideRecentHealthSignal()&&strideCanChooseTraining(d.program)""")
        p.locator('button[onclick="finish()"]').click()
        p.get_by_role('button',name='Retour',exact=True).click()
        assert p.locator('#feedbackdialog').count()==0 and closed==p.evaluate("localStorage.getItem(profileKey)")
        assert fingerprints(stock)==STOCK
        print(json.dumps({'chromium':browser.version,'stock':list(STOCK),'candidate':list(fingerprints(candidate)),
         'offlineHtml':html_hash,'fromServiceWorker':True,'cdpVersion':settled[0]['versionId'],'cache':NEW,
         'markedPartialInherited':True,'archiveAgedBlocked':True,'programCredit':0,'loggedSetCredit':1,
         'journalVisibleWithoutMarker':True,'detachedRecommendationUnaffected':True,'completedBilanRetour':True,
         'fixtureOnly':True,'bisetNeverLoaded':True}))
        browser.close()
    srv.server_close()
def main():
    p=ArgumentParser(description=__doc__)
    for key in ('stock','chromium','reader'):p.add_argument(key,type=Path)
    a=p.parse_args()
    with TemporaryDirectory(prefix='scope-classic-browser-') as name:
        stock=a.stock.resolve(strict=True)
        candidate=Path(name)
        stage(stock,candidate,load_reader(a.reader.resolve(strict=True)))
        run(stock,candidate,a.chromium.resolve(strict=True))
if __name__=='__main__':main()

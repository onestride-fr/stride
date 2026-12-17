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
legacy_four=False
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
        page=browser.new_page(viewport={'width':390,'height':844},timezone_id='Europe/Paris',service_workers='allow')
        cdp=page.context.new_cdp_session(page)
        versions={}
        def update(event):
            for v in event['versions']:
                versions[v['versionId']]=v
        cdp.on('ServiceWorker.workerVersionUpdated',update)
        cdp.send('ServiceWorker.enable')
        page.goto(origin,wait_until='domcontentloaded')
        page.clock.set_fixed_time(datetime(2026,1,5,18,tzinfo=timezone.utc))
        def now_shift(ms):
            page.clock.set_fixed_time(datetime.fromtimestamp(ms/1000,timezone.utc))
        previous=None
        snapshot=None
        read_profile="()=>JSON.stringify([d.program,d.active,d.history])"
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
            if index==0 and legacy_four:
                page.evaluate("""()=>{
                  localStorage.setItem('onestride-goal-pilot:synthetic','on');
                  const gym='Salle fictive';
                  d={gym,birthDate:'1984-07-01',strideGymConfirmed:true,strideGoalsConfirmed:true,
                    focus:'glutes',secondary:['upper'],preferredFrequency:4,stridePreferredWeekdays:[1,2,3,0],lastDuration:45,level:'regular',
                    strideResistanceExperience:'returning',coachScreen:'none',history:[],health:[],photos:[],readiness:[],settings:{}};
                  profiles={current:'synthetic',items:{synthetic:{name:'Fictif',data:d}}};
                  gyms={[gym]:{present:['bike','press','incline','pec','row','lat','leg','ham','hip','shoulder','tri','curl','pal','dead','calf','cablefly','dbpress','pushup','pushupknee'],absent:[]}};
                  show('home');save();programDialog();programSetup();
                }""")
                page.locator('#pfreq').select_option('4')
                page.get_by_role('button',name='Accepter mon programme').click()
                # Model a genuinely persisted v1 snapshot. Current r265 creates
                # v2 calendars, so native creation alone cannot be a v1 witness.
                page.evaluate("""()=>{
                  const p=d.program,stock=weekKinds({...p,stridePriorityCalendarV1:null});
                  const order=stridePriorityCalendarOrder(stock,p.strideWeekdays,new Date(p.started).getDay(),priorityRegion(p.focus,[]),1);
                  if(!order)throw Error('fixture: valid v1 calendar could not be reconstructed');
                  p.stridePriorityCalendarV1={key:stridePriorityCalendarKey(p),stock,order};
                  save();
                }""")
                assert page.evaluate("weekKinds(d.program)")==['recovery','upperA','lowerA','lowerB']
                assert page.evaluate("d.program.stridePriorityCalendarV1.scheduleVersion===undefined")
                page.evaluate("show('journey')")
                page.locator('button[onclick="strideUpcomingSession()"]').click()
                page.locator('#strideUpcomingSession[open]').get_by_role('button',name='Passer cette récupération').click()
                page.wait_for_function('d.program.completed===1')
                assert page.evaluate('d.history.length===0')
                now_shift(page.evaluate("Date.now()")+86400000)
                page.evaluate("show('home')")
                page.get_by_role('button',name='C’est parti',exact=False).first.click()
                if page.locator('[data-stride-ordinary-launch]').count():page.locator('[data-stride-ordinary-launch]').click()
                page.wait_for_function('!!d.active')
                snapshot=page.evaluate(read_profile)
            elif index==0:
                page.evaluate("""()=>{
                  const gym=strideHome;
                  d={gym,birthDate:'1984-07-01',strideGymConfirmed:true,strideGoalsConfirmed:true,
                    focus:'balanced',secondary:[],preferredFrequency:4,lastDuration:45,level:'regular',
                    strideResistanceExperience:'familiar',coachScreen:'none',history:[],health:[],photos:[],readiness:[],settings:{},
                    homeMode:'classic',strideHomeGear:{items:['mat'],custom:[]}};
                  profiles={current:'synthetic',items:{synthetic:{name:'Fictif maison',data:d}}};
                  gyms={[gym]:{present:[],absent:[]}};
                  show('home');save();programDialog();programSetup();
                }""")
                page.locator('#pfreq').select_option('4')
                page.get_by_role('button',name='Accepter mon programme').click()
                assert page.evaluate("d.program.frequency===4 && !d.active && !d.history.length && strideGear('mat')")
                snapshot=page.evaluate(read_profile)
            elif False:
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
                now_shift(page.evaluate("Date.now()")+2*86400000)
                page.evaluate("show('home')")
                page.get_by_role('button',name='C’est parti',exact=False).first.click()
                page.wait_for_function('!!d.active')
                snapshot=page.evaluate(read_profile)
            # Verify cache contains the exact required JS, not just the shell.
            html=(current/'index.html').read_text()
            required=re.findall(r'src="\./((?:stride-coach-resistance-experience|coach-salle-exercise-variation)\.js\?v=\d+)"',html)
            assert any(x.startswith('stride-coach-resistance-experience') for x in required)
            assert len(required)==(2 if (current/'coach-salle-exercise-variation.js').is_file() else 1),required
            cache=page.evaluate("""async ({key,required})=>{
              const c=await caches.open(key);
              const items=await Promise.all(required.map(async f=>{
                const r=await c.match(new URL(f,location.href).href);
                if(!r)return null;
                const bytes=await r.arrayBuffer();
                return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))).map(x=>x.toString(16).padStart(2,'0')).join('');
              }));
              return {keys:await caches.keys(),items};
            }""",{'key':key,'required':required})
            for file,digest in zip(required,cache['items']):
                assert digest==hashlib.sha256((current/file.split('?')[0]).read_bytes()).hexdigest(),(file,digest)
            assert all(not k.startswith('stride-demo-current-') or k==key for k in cache['keys']),cache
            offline=True
            page.context.set_offline(True)
            response=page.goto(origin+f'?offline-proof={index}',wait_until='domcontentloaded')
            digest=hashlib.sha256(response.body()).hexdigest()
            assert response.from_service_worker and digest==hashlib.sha256((current/'index.html').read_bytes()).hexdigest()
            assert page.evaluate(read_profile)==snapshot
            print(json.dumps(dict(version=v['versionId'],target=target,status=v['status'],running=v['runningStatus'],previous=previous,
                activeProfileUnchanged=True,previousStatus=versions[previous]['status'] if previous else None,key=key,sha256=digest,url=response.url,fromServiceWorker=response.from_service_worker)),flush=True)
            assert page.evaluate("!!window.OneStrideCoachResistanceExperience && typeof window.OneStrideCoachResistanceExperience.needsTechnique==='function'")
            assert page.evaluate("!!window.OneStrideSalleExerciseVariation")== any(x.startswith('coach-salle-exercise-variation') for x in required)
            # Network loss is established by independent transport probes. Chromium's
            # navigator.onLine may remain true after SW navigation despite transport loss.
            probe=origin+'uncached-offline-probe-'+uuid4().hex
            try:
                urlopen(probe,timeout=5)
            except (OSError,RemoteDisconnected) as exc:
                print('SERVER_OFFLINE:',type(exc).__name__,flush=True)
            else: raise AssertionError('The origin still responds')
            assert page.evaluate("""async url=>{try{await fetch(url,{cache:'no-store'});return false}catch(e){return true}}""",probe)
            print('BROWSER_OFFLINE: uncached fetch rejected; navigator.onLine=',page.evaluate('navigator.onLine'),flush=True)
            if legacy_four:
                assert page.evaluate("weekKinds(d.program)")==['recovery','upperA','lowerA','lowerB']
                assert page.evaluate("d.program.stridePriorityCalendarV1.scheduleVersion===undefined")
                print('LEGACY_V1: calendar and persisted active session intact',flush=True)
            if index==1:
                page.evaluate("show('home')")
                page.locator('#duration').select_option('45')
                page.get_by_role('button',name='C’est parti',exact=False).first.click()
                if page.locator('[data-stride-ordinary-launch]').count():page.locator('[data-stride-ordinary-launch]').click()
                page.wait_for_function('!!d.active')
                launched=page.evaluate('JSON.stringify(d.active)')
                assert page.evaluate("d.active.plan.includes('plank') && d.active.prescription.plank.holdSeconds===25 && d.active.prescription.plank.sets===2")
                page.reload(wait_until='domcontentloaded')
                assert page.evaluate('JSON.stringify(d.active)')==launched
                page.get_by_role('button',name='Reprendre →',exact=True).click()
                for _ in range(120):
                    state=page.evaluate("()=>({i:d.active.i,n:d.active.plan.length,rest:d.active.rest,now:Date.now(),timed:!!document.querySelector('#strideCardioAction')})")
                    if state['i']>=state['n']:break
                    if state['rest']:
                        now_shift(max(state['rest'],state['now'])+1000)
                        # Finish the pause through its native button.
                        page.locator('button[onclick="strideFinishExerciseRest(d.active)"]').click()
                        continue
                    if state['timed']:
                        page.locator('#strideCardioAction').click()
                        now_shift(page.evaluate("d.active.cardioTimer.end")+1000)
                        page.evaluate("strideUpdateCardioAction()")
                        page.locator('#strideCardioAction').click()
                        continue
                    page.locator('#kg').fill('10')
                    page.locator('#reps').fill('10')
                    page.locator('#strideWorkSetAction').click()
                assert page.evaluate('d.active.i>=d.active.plan.length')
                page.locator('button[onclick="finish()"]').click()
                page.get_by_role('button',name='Enregistrer mon bilan').click()
                page.wait_for_function('!d.active')
                assert page.evaluate("d.program.completed===" + ("2" if legacy_four else "1") + " && d.history.length===1 && d.history[0].closureKind==='finished'")
                assert page.evaluate("d.history[0].logs.filter(z=>z.k==='plank'&&z.durationSeconds>=25).length===2")
                print('OFFLINE_TRUNK: two timed plank sets recorded',flush=True)
                snapshot=page.evaluate(read_profile)
                page.reload(wait_until='domcontentloaded')
                assert page.evaluate(read_profile)==snapshot
                page.evaluate("show('home')")
                page.get_by_role('button',name='C’est parti',exact=False).first.click()
                if page.locator('[data-stride-ordinary-launch]').count():page.locator('[data-stride-ordinary-launch]').click()
                page.wait_for_function('!!d.active')
                snapshot=page.evaluate(read_profile)
                page.reload(wait_until='domcontentloaded')
                assert page.evaluate(read_profile)==snapshot
                print('OFFLINE_NATIVE: resume, closure, journal, next start and reload passed',flush=True)
            if index==2:
                page.get_by_role('button',name='Reprendre →',exact=True).click()
                assert page.evaluate(read_profile)==snapshot
                assert page.evaluate("d.program.completed===" + ("2" if legacy_four else "1") + " && d.history.length===1")
                assert page.evaluate("d.history[0].logs.filter(z=>z.k==='plank'&&z.durationSeconds>=25).length===2")
                print('ROLLBACK: active session and closed journal preserved, native resume passed',flush=True)
            previous=v['versionId']
        browser.close()
finally:
    server.shutdown()

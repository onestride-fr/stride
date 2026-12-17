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
        read_profile="()=>JSON.stringify([d.program,d.active,d.history,gyms,d.gym,d.externalSports])"
        case=sys.argv[3]
        stocksnap=None
        def start(require_maintain=False):
            page.evaluate("show('home')")
            page.locator('#duration').select_option('60')
            if require_maintain:
                rs=page.evaluate("""()=>{const p=d.program,s=strideRouteProgramAt(p,p.completed,60),o=strideQaOrdinaryChoice(s,60,p);return {reasons:o?.strideRecoveryReasons,need:o?.strideRecoveryNeedsChoice,hard:externalExposure().hard,completed:p.completed,counts:strideGymTargetWeeklyCounts(p,Date.now())}}""")
                print('PWA REC CHECK',json.dumps(rs),flush=True)
            page.get_by_role('button',name='C’est parti',exact=False).first.click()
            if require_maintain:
                dlg=page.locator('#launchadvice[open]')
                assert 'activité sportive exigeante' in dlg.inner_text().lower()
                button=dlg.locator('[data-stride-ordinary-launch]')
                if not button.count():button=dlg.get_by_role('button').filter(has_text=re.compile(r'Maintenir|séance prévue'))
                assert button.count()==1,dlg.get_by_role('button').all_inner_texts()
                label=button.inner_text()
                assert 'Maintenir' in label or 'séance prévue' in label,label
                print('PWA KEEP BUTTON',label,flush=True)
                button.click()
                print('PWA EXPLICIT MAINTAIN',page.evaluate('d.program.completed+1'),flush=True)
            elif page.locator('[data-stride-ordinary-launch]').count():page.locator('[data-stride-ordinary-launch]').click()
            page.wait_for_function('!!d.active')
        def close_session(value='20',single=False):
            for _ in range(120):
                state=page.evaluate("()=>({i:d.active.i,n:d.active.plan.length,rest:d.active.rest,now:Date.now(),timed:!!document.querySelector('#strideCardioAction')})")
                if state['i']>=state['n']:break
                if state['rest']:
                    now_shift(max(state['rest'],state['now'])+1000)
                    page.locator('button[onclick="strideFinishExerciseRest(d.active)"]').click()
                    continue
                if state['timed']:
                    page.locator('#strideCardioAction').click()
                    now_shift(page.evaluate("d.active.cardioTimer.end")+1000)
                    page.evaluate("strideUpdateCardioAction()")
                    page.locator('#strideCardioAction').click()
                    continue
                page.locator('#kg').fill(value)
                page.locator('#reps').fill('9' if single else '10')
                page.locator('#strideWorkSetAction').click()
                if single:return
            assert page.evaluate('d.active.i>=d.active.plan.length')
            page.locator('button[onclick="finish()"]').click()
            page.get_by_role('button',name='Enregistrer mon bilan').click()
            page.wait_for_function('!d.active')
        def day_shift(days):
            current=datetime.fromtimestamp(page.evaluate("Date.now()")/1000,timezone.utc)
            page.clock.set_fixed_time(current.replace(hour=18,minute=0,second=0,microsecond=0)+timedelta(days=days))
        def resume():
            page.get_by_role('button',name='Reprendre →',exact=True).click()
        def external():
            checkpoint=page.evaluate("JSON.stringify([d.program,d.active,d.history,gyms,d.gym])")
            page.evaluate("show('journey')")
            page.get_by_role('button',name='Consulter le programme',exact=True).click()
            page.get_by_role('button',name='Sport hors OneStride').click()
            dlg=page.locator('#activitydialog[open]')
            dlg.locator('#exttype').select_option('cycling');dlg.locator('#extminutes').fill('55')
            dlg.locator('#extdate').fill(page.evaluate("()=>{const x=new Date(Date.now()-17*3600000);return new Date(x-x.getTimezoneOffset()*60000).toISOString().slice(0,16)}"))
            dlg.locator('#exteffort').select_option('hard')
            dlg.get_by_role('button',name='Enregistrer',exact=True).click()
            dlg.get_by_role('button',name='Fermer',exact=True).click()
            page.locator('#programdialog').get_by_role('button',name='Retour',exact=True).click()
            assert page.evaluate("externalSportEvents().some(e=>e.type==='cycling'&&e.minutes===55&&e.effort==='hard')")
            assert checkpoint==page.evaluate("JSON.stringify([d.program,d.active,d.history,gyms,d.gym])")
        def venue(name):
            persisted=page.evaluate("JSON.stringify([d.program,d.active,d.history,gyms])")
            page.evaluate("show('home')")
            page.get_by_role('button',name=re.compile('Lieu')).first.click()
            page.locator('#dashsettings select[onchange^="selectGym"]').select_option(name)
            page.wait_for_function("s=>d.gym===s",arg=name)
            page.get_by_role('button',name='Retour',exact=True).click()
            assert persisted==page.evaluate("JSON.stringify([d.program,d.active,d.history,gyms])")
        def preview(orient,future=False):
            page.set_viewport_size({'width':390,'height':844} if orient=='portrait' else {'width':844,'height':390})
            saved=page.evaluate(read_profile)
            page.evaluate("show('journey')")
            i=page.evaluate('d.program.completed+1')
            page.locator(f'button[onclick="strideUpcomingSession({i})"]' if future else 'button[onclick="strideUpcomingSession()"]').click()
            dlg=page.locator('#strideUpcomingSession[open]');dlg.wait_for()
            q=dlg.locator('[data-stride-equipment-note]')
            if q.count() and not q.evaluate('(x)=>x.open'):q.locator('summary').click()
            rows=dlg.locator('[data-stride-venue-equipment]').evaluate_all("(es)=>es.map(e=>[e.dataset.strideVenueEquipment,e.dataset.equipmentKey,e.textContent])")
            spec=page.evaluate("""future=>{
              const p=d.program,t=strideRouteTarget(),a=strideRouteProgramAt(p,p.completed+(future?1:0),t),n=!future&&strideQaOrdinaryChoice(a,t,p);
              const r=n?strideRouteOrdered(n,strideRouteProgramKey(p,t),strideRouteFull(n)):a;
              return {plan:r.plan,dose:r.details,t,gym:gymName()};
            }""",future)
            assert spec['t']==60
            labels=page.evaluate("ks=>ks.map(k=>strideGuidedTextStep(k)?E[k][0]:strideRouteExerciseName(k))",spec['plan'])
            assert labels==dlg.locator('.stride-route-preview-row .journey-step b').all_text_contents()
            bb=dlg.bounding_box(); assert bb['x']>=0 and bb['x']+bb['width']<=page.viewport_size['width']+1
            notice=dlg.locator('[data-stride-material-chest-coverage]').evaluate_all('(es)=>es.map(e=>[e.dataset.strideMaterialChestCoverage,e.textContent])')
            recovery=dlg.locator('[data-stride-parcours-recovery-context]').all_text_contents()
            current_effect=dlg.locator('[data-stride-external-region]').all_text_contents()
            assert saved==page.evaluate(read_profile)
            dlg.get_by_role('button',name='Retour au parcours').click()
            assert not dlg.count() or not dlg.is_visible()
            print(json.dumps({'preview':orient,'case':case,'gym':spec['gym'],'plan':spec['plan'],'rows':rows,'notice':notice,'future':future,'recovery':recovery,'currentEffect':current_effect},ensure_ascii=False),flush=True)
            return spec,rows,notice,recovery,current_effect
        def two_orientations(future=False):
            portrait=preview('portrait',future); landscape=preview('landscape',future);
            assert portrait==landscape
            return portrait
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
            if index==0:
                page.evaluate("""test=>{
                  localStorage.setItem('onestride-goal-pilot:synthetic','on');
                  const gym='Salle fictive',focus='chest';
                  d={gym,birthDate:'1984-07-01',strideGymConfirmed:true,strideGoalsConfirmed:true,
                    focus,secondary:['legs'],preferredFrequency:0,lastDuration:60,level:'advanced',
                    strideResistanceExperience:'familiar',coachScreen:'none',history:[],health:[],photos:[],readiness:[],settings:{}};
                  profiles={current:'synthetic',items:{synthetic:{name:'Fictif matériel',data:d}}};
                  const present=[...['bike','press','incline','pec','row','lat','leg','ham','hip','shoulder','tri','curl','pal','dead','calf','cablefly','dbpress','abduct','kick','kbdead','stepup','legext','eq_kettlebell','eq_box','eq_bench','eq_dumbbells','facepull','rear','lowrow','highrow','dbrow','pullover','straightpull','dblateral','rear','cablecurl','hammercurl','neutralpulldown'],'assisted','assistpull','assistdip','eq_box','box','stepup','standingham','seatedcalf','cablekick','wallpress','dbshoulder','eq_highpulley','eq_straightbar','overheadtri','facepull','trxpress','eq_trx','backext','kbgoblet','eq_doublepulley','eq_lowpulley','eq_handle'];
                  const absent=['press','barbench','decline','cablepress','trxpress','dbpress','strideWallPush','pushup','pushupknee','pushupincline'];
                  gyms={[gym]:{present:[...present],absent:[]},'Salle provisoire':{present:present.filter(k=>!absent.includes(k)),absent}};
                  show('home');save();goalEditor(true);
                }""",case)
                days='lundi, mercredi et vendredi'
                page.locator('#goaltext').fill("Je veux travailler tout le corps. Je peux m’entraîner uniquement le "+days+".")
                page.locator('#aibutton').click()
                page.locator('[data-stride-days-draft]').get_by_role('button').click()
                page.locator('#focus').select_option('chest')
                clear=page.get_by_role('button',name='Retirer cet objectif')
                while clear.count():clear.first.click()
                page.locator('#secondaryPicker').select_option('legs')
                page.locator('#strideIntakeDuration').select_option('60')
                page.get_by_role('button',name='Créer mon programme personnalisé').click()
                page.wait_for_function('!!d.program')
                for dday in [2,2]:
                    start();close_session();day_shift(dday)
                assert page.evaluate('d.history.length===2 && d.program.completed===2')
                start()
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
            if index==1:
                resume();close_session();day_shift(3)
                external()
                atA=two_orientations()
                assert 'press' in atA[0]['plan'] and not atA[2]
                venue('Salle provisoire')
                atB=two_orientations()
                assert 'press' not in atB[0]['plan'] and 'pec' in atB[0]['plan']
                assert atB[2] and atB[2][0][0]=='covered' and 'Pec Deck' in atB[2][0][1]
                assert any('activité extérieure exigeante a été enregistrée' in x for x in atB[3])
                fut=two_orientations(True)
                assert not fut[4] and not fut[2] and any('ne prédisent pas' in x for x in fut[3])
                venue('Salle fictive')
                assert two_orientations()==atA
                venue('Salle provisoire')
                start(True)
                assert page.evaluate('d.active.plan')==atB[0]['plan']
                assert page.evaluate('d.active.prescription')==atB[0]['dose']
                close_session('11')
                day_shift(2);start();close_session('11')
                day_shift(2);external()
                atB2=two_orientations()
                assert all(k not in atB2[0]['plan'] for k in ['press','dbpress','cablepress','pec','incline'])
                assert atB2[2] and atB2[2][0][0]=='not-covered'
                assert any('activité extérieure exigeante a été enregistrée' in x for x in atB2[3])
                fut=two_orientations(True)
                assert not fut[4] and not fut[2] and any('ne prédisent pas' in x for x in fut[3])
                start(True)
                assert page.evaluate('d.active.plan')==atB2[0]['plan']
                assert page.evaluate('d.active.prescription')==atB2[0]['dose']
                close_session('19',single=True)
                assert page.evaluate("d.program.completed===5&&d.history.length===5&&d.active.logs.some(x=>x.kg===19&&x.reps===9)")
                snapshot=page.evaluate(read_profile)
                print('ACTIVE retained with first 19kg × 9 reps before rollback',flush=True)
            if index==2:
                resume()
                assert page.evaluate(read_profile)==snapshot
                assert page.evaluate("d.history.length===5&&d.active.logs.some(z=>z.kg===19&&z.reps===9)")
                assert page.evaluate("d.history[3].logs.some(z=>z.k==='pec'&&z.kg===11&&z.gym==='Salle provisoire')")
                before=page.evaluate('JSON.stringify(d.history)')
                close_session()
                assert page.evaluate("n=>d.program.completed===6&&d.history.length===6&&JSON.stringify(d.history.slice(0,-1))===n",before)
                assert page.evaluate("d.history[5].logs.some(z=>z.kg===19&&z.reps===9)")
                after=page.evaluate(read_profile)
                page.reload(wait_until='domcontentloaded')
                assert page.evaluate(read_profile)==after
                print('ROLLBACK: same active finished through native stock with one appended journal row only',flush=True)
            previous=v['versionId']
        browser.close()
finally:
    server.shutdown()

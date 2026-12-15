#!/usr/bin/env python3
"""Native Chromium witness for a possible TRX pair, isolated and never published."""
import hashlib
import json
import sys
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright

root, chromium = map(Path, sys.argv[1:3])
assert hashlib.sha256((root / "index.html").read_bytes()).hexdigest() == "87300d44d52853863ae602f89bb4760333965ff3535f05f5bf07029ab40a003d"
assert hashlib.sha256((root / "sw.js").read_bytes()).hexdigest() == "a8817fb672983fc5095c65267fc1618c4c424c583e7b63678d183765fe15e2ef"

class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(root), **kwargs)
    def log_message(self, *_):
        pass
    def end_headers(self):
        self.send_header("Content-Security-Policy", "connect-src 'self'")
        super().end_headers()

server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
threading.Thread(target=server.serve_forever, daemon=True).start()
url = f"http://127.0.0.1:{server.server_port}/"
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=str(chromium), args=[
        "--no-sandbox", "--no-proxy-server",
        "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1",
    ])
    ctx = browser.new_context(viewport={"width": 390, "height": 844}, service_workers="block")
    ctx.route("**/*", lambda route: route.continue_() if route.request.url.startswith(url) else route.abort())
    ctx.add_init_script("window.offset=0; const realDateNow=Date.now.bind(Date); Date.now=()=>realDateNow()+window.offset")
    pg = ctx.new_page()
    pg.set_default_timeout(7000)
    pg.goto(url)
    pg.wait_for_function("typeof strideRouteProgramAt==='function'")
    seed = pg.evaluate("""() => {
      const now=Date.now(),gym='Salle fictive',base=['bike','walkmill','pal','dead','leg','ham','hip','dbshoulder','dblateral','hammercurl','triext',
            'eq_mat','eq_dumbbells','eq_treadmill','eq_bike','trxpress','trxrow','eq_trx'];
      gyms[gym]={present:base,absent:[...Object.keys(E),...equipmentCatalog.map(x=>'eq_'+x[0])].filter(x=>!base.includes(x))};
      d={name:'Profil fictif',history:[],programHistory:[],health:[],photos:[],settings:{},active:null,focus:'muscle',secondary:[],level:'advanced',
         preferredFrequency:2,birthDate:'1988-01-01',gym,coachScreen:'none',lastDuration:30,readiness:[],strideGymConfirmed:true,
         strideGoalsConfirmed:true,strideResistanceExperience:'familiar',avatar:'emerald-m'};
      profiles.current='pair-study';profiles.items={'pair-study':{name:d.name,data:d}};
      const p=strideProgramDraft(8,2,null,now-21*86400000,'pair-study');p.started=now-21*86400000;d.program=p;
      show('home');document.querySelector('#duration').value='30';persistProfiles();
      const spec=strideRouteProgramAt(p,p.completed,30);
      return {plan:spec.plan,dose:spec.details,gear:[equipmentDeps.trxpress,equipmentDeps.trxrow]};
    }""")
    assert seed["plan"] == ["bike", "trxpress", "trxrow", "leg"], seed
    assert seed["gear"] == [["trx"], ["trx"]]
    for k in ("trxpress","trxrow"):
        assert [seed["dose"][k][f] for f in ("sets","reps","rest","minutes")] == [3,"8–12",90,9]
    pg.locator('nav button[data-route="journey"]').evaluate("el=>el.click()")
    pg.locator('button[onclick="strideUpcomingSession()"]').first.click()
    guides = {}
    for k in ("trxpress","trxrow"):
        pg.locator(f'#strideUpcomingSession [onclick*="strideExerciseInfo(\'{k}\')"]').click()
        guide = pg.locator('#strideExerciseInfo')
        guide.wait_for()
        images=guide.locator('.stride-info-media [data-avatar-key]')
        assert images.count() > 0, guide.inner_text()
        assert guide.locator('.stride-info-media [data-stride-zone-inline]').count() > 0
        guides[k] = {"title":guide.locator("h2").inner_text(),"art":images.first.get_attribute("data-avatar-key")}
        guide.get_by_role('button',name="Retour à la liste").click()
    pg.locator('#strideUpcomingSession [aria-label="Retour au parcours"]').click()
    pg.evaluate("()=>gymInventory()")
    inv=pg.locator('#inventorydialog')
    inv.wait_for()
    assert inv.locator('select').count()>5
    assert inv.locator('select[onchange*="eq_trx"]').input_value() == "present"
    assert 'ancrage' not in inv.inner_text().lower()
    assert inv.locator('input,textarea').count() == 0
    inv.get_by_role('button',name='Terminé').click()
    pg.locator('nav button[data-route="home"]').evaluate("el=>el.click()")
    pg.locator('#duration').select_option('30')
    pg.locator('button[onclick="start()"]').first.click()
    pg.wait_for_function("!!d.active")
    assert pg.evaluate("d.active.plan") == seed["plan"]
    for _ in range(50):
        # Clock is accelerated against the real controls; no state positions or dose are rewritten.
        work=pg.evaluate("""() => {
          const a=d.active, k=a.plan[a.i];
          return {done:a.i===a.plan.length,k,rest:a.rest,cardio:!!document.querySelector('#strideCardioAction'),
                  strength:!!document.querySelector('#strideWorkSetAction'), timer:a.cardioTimer?.end};
        }""")
        if work["done"]:
            break
        if work["rest"]:
            pg.evaluate("t=>window.offset+=Math.max(0,t-Date.now())+200",work["rest"])
            pg.locator('button[onclick="strideFinishExerciseRest(d.active)"]').click()
        elif work["cardio"]:
            if not work.get("timer"):
                pg.locator('#strideCardioAction').click()
            pg.evaluate("()=>window.offset+=Math.max(0,d.active.cardioTimer.end-Date.now())+200")
            pg.wait_for_function("!!document.querySelector('#strideCardioAction:not(:disabled)')")
            pg.locator('#strideCardioAction').click()
        elif work["strength"]:
            pg.locator('#kg').fill('0' if work["k"].startswith("trx") else '25')
            pg.locator('#reps').fill('10')
            pg.locator('#strideWorkSetAction').click()
        else:
            raise AssertionError(work)
    else:
        raise AssertionError("Workout did not reach its report")
    pg.locator('button[onclick="finish()"]').click()
    pg.locator('#feedbackdialog button[onclick="commitFeedback()"]').click()
    pg.wait_for_function("!d.active && d.history.length===1 && d.program.completed===1")
    pg.reload()
    saved=pg.evaluate("""()=>({logs:d.history[0].logs.filter(x=>['trxpress','trxrow'].includes(x.k)),total:d.history.length,
         completed:d.program.completed,seatLabels:[settingLabels.trxpress||[],settingLabels.trxrow||[]]})""")
    assert saved["total"]==saved["completed"]==1
    assert saved["seatLabels"]==[[],[]]
    assert len(saved["logs"])==6
    fields=sorted({key for row in saved["logs"] for key in row})
    assert fields==["date","feel","gym","k","kg","reason","reps","setNumber","status"], fields
    assert all(r["kg"]==0 and r["status"]=="complete" for r in saved["logs"])
    for k in ("trxpress","trxrow"):
        assert [r["setNumber"] for r in saved["logs"] if r["k"]==k]==[1,2,3]
    print(json.dumps({"guides":guides,"stockPlan":seed["plan"],"logFields":fields,"zeroKgSets":6,
      "angleOrAnchorRecorded":False,"journalRows":saved["total"],"programCredits":saved["completed"]},ensure_ascii=False))
    browser.close()
server.shutdown()


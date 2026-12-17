from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from datetime import datetime, timezone, timedelta
import json, os, sys, threading

root=Path(sys.argv[1]).resolve()
weeks, mode, focus, level = int(sys.argv[2]), sys.argv[3], sys.argv[4], sys.argv[5]
assert weeks in (8,12) and mode in ('ordinary','light')
copy='--copy' in sys.argv
episode=(weeks-3)*3
class Handler(SimpleHTTPRequestHandler):
    def __init__(self,*args,**kw):super().__init__(*args,directory=str(root),**kw)
    def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=server.serve_forever,daemon=True).start()
origin=f'http://127.0.0.1:{server.server_port}/'
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ['STRIDE_CHROMIUM'],args=['--no-sandbox','--no-proxy-server','--disable-dev-shm-usage'])
    ctx=browser.new_context(timezone_id='Europe/Paris',viewport={'width':390,'height':844},service_workers='block')
    ctx.route('**/*',lambda route:route.continue_() if route.request.url.startswith(origin) else route.abort())
    page=ctx.new_page()
    dialogs=[]
    page.on('dialog',lambda a:(dialogs.append(a.message),a.accept()))
    page.goto(origin,wait_until='domcontentloaded')
    t0=datetime(2026,1,6,18,tzinfo=timezone.utc)
    page.clock.set_fixed_time(t0)
    page.evaluate("""([focus,level])=>{
      const gym='Salle fictive';
      d={gym,birthDate:'1988-01-01',strideGymConfirmed:true,strideGoalsConfirmed:true,
        focus,secondary:[],preferredFrequency:3,lastDuration:60,level,strideResistanceExperience:'familiar',
        coachScreen:'none',history:[],health:[],photos:[],readiness:[],settings:{}};
      profiles={current:'synthetic',items:{synthetic:{name:'Témoin fictif',data:d}}};
      gyms={[gym]:{present:['bike','press','incline','pec','row','lat','leg','ham','hip','shoulder','tri','curl','pal','dead','calf','cablefly','dbpress','seatedcalf','overheadtri','abduct','kick','highrow','lowrow','legext','lyingham','lateral','rear','triext','adduct','hack','crunch','hipglute','eq_kettlebell'],absent:[]}};
      show('home');save();programDialog();programSetup();
    }""",[focus,level])
    page.evaluate('manualProgram()')
    page.locator('#pweeks').select_option(str(weeks))
    page.locator('#pfreq').select_option('3')
    page.get_by_role('button',name='Valider',exact=True).click()
    assert page.evaluate("d.program.frequency===3&&d.program.completed===0&&!d.history.length")
    def shift(ms):
        page.clock.set_fixed_time(datetime.fromtimestamp(ms/1000,timezone.utc))
    prefs="()=>JSON.stringify([d.level,d.focus,d.secondary,d.gym,d.lastDuration,d.strideResistanceExperience,d.strideSeriesPreference,d.program.id,d.program.frequency,d.program.weeks,d.program.strideWeekdays])"
    initial=page.evaluate(prefs)
    def complete(high=False):
        for _ in range(130):
            st=page.evaluate("""()=>({at:Date.now(),i:d.active.i,n:d.active.plan.length,k:d.active.plan[d.active.i],rest:d.active.rest,timed:!!document.querySelector('#strideCardioAction')})""")
            if st['i']>=st['n']:break
            if st['rest']:
                shift(max(st['at'],st['rest'])+1000)
                page.locator('button[onclick="strideFinishExerciseRest(d.active)"]').click()
                continue
            if st['timed']:
                page.locator('#strideCardioAction').click()
                end=page.evaluate('d.active.cardioTimer.end')
                shift(end+1000)
                page.evaluate('strideUpdateCardioAction()')
                page.locator('#strideCardioAction').click()
                continue
            low=page.evaluate("""()=>Number(String(d.active.prescription[d.active.plan[d.active.i]].reps).match(/^\d+/)?.[0]||10)""")
            page.locator('#kg').fill('20')
            page.locator('#reps').fill(str(low))
            page.locator('#feel').select_option('normal')
            page.locator('#strideWorkSetAction').click()
        assert page.evaluate('d.active.i>=d.active.plan.length')
        page.locator('button[onclick="finish()"]').click()
        if high:
            page.locator('#ff').select_option('high')
            page.locator('#fd').select_option('hard')
        page.get_by_role('button',name='Enregistrer mon bilan').click()
        page.wait_for_function('!d.active')
        assert page.evaluate('d.history.at(-1).feedback.fatigue')==('high' if high else 'medium')
    def sets(x):
        return sum(d['sets'] for d in x['details'].values() if d['reps'])
    series=[]
    reduced=0
    choice_events=0
    initial_cut=None
    for i in range(weeks*3):
        offset=(i//3)*7+[0,2,4][i%3]
        # Consecutive sessions are a product fixture, not a training recommendation.
        if episode-2<=i<=episode+1:offset=(episode//3)*7+i-episode
        if i>=episode+2:offset+=18
        if i>=episode+3:offset+=18
        page.clock.set_fixed_time(t0+timedelta(days=offset))
        before=page.evaluate('JSON.stringify([d.program,d.history])')
        old_history=page.evaluate('JSON.stringify(d.history)')
        page.evaluate("show('journey')")
        page.locator('button[onclick="strideUpcomingSession()"]').click()
        modal=page.locator('#strideUpcomingSession[open]')
        modal.wait_for()
        assert before==page.evaluate('JSON.stringify([d.program,d.history])')
        witness=page.evaluate("""()=>{
          const p=d.program,now=Date.now(),mins=strideRouteTarget(),raw=coachPrescription(mins,p,now);
          const ordinary=strideQaOrdinaryChoice(raw,mins,p,now),light=strideCoachLightSpec(raw,p);
          const route=x=>x?strideRouteOrdered(x,strideRouteProgramKey(p,mins),strideRouteFull(x)):null;
          return {ordinary:route(ordinary),raw:route(raw),light:light!==raw?route(light):null,heavy:hardFatigue(now),
            reasons:ordinary?.strideRecoveryReasons||[],phase:cyclePhase(p).phase,week:cyclePhase(p).week,
            now,weekMode:!!p.strideCycleEasyWeek};
        }""")
        box=modal.locator('[data-stride-recovery-comparison]')
        comparison=None
        should_compare=bool(witness['ordinary'] and witness['ordinary']['strideRecoveryNeedsChoice'] and witness['raw']['valid'] and not witness['raw'].get('supplemental'))
        assert bool(box.count())==bool(copy and should_compare),(i,copy,should_compare,witness)
        if box.count():
            comparison=box.inner_text()
            assert f"version courte, {sets(witness['raw'])} séries" in comparison
            assert f"séance habituelle, {sets(witness['ordinary'])} séries" in comparison
            assert "conservé si tu maintiens" in comparison
        modal.evaluate('m=>m.close()')
        if should_compare and i+1<weeks*3:
            page.locator(f'button[onclick="strideUpcomingSession({i+1})"]').click()
            future=page.locator('#strideUpcomingSession[open]')
            assert future.count() and not future.locator('[data-stride-recovery-comparison]').count()
            future.evaluate('m=>m.close()')
        assert old_history==page.evaluate('JSON.stringify(d.history)')
        page.evaluate("show('home')")
        primary=page.get_by_role('button',name='C’est parti',exact=False).first
        light_button=page.get_by_role('button',name='Choisir une séance plus légère',exact=True)
        requested=episode<=i<=episode+1 and mode=='light'
        expected=witness['ordinary'] or witness['raw']
        chosen='habitual'
        if requested and light_button.count():
            light_button.first.click()
            expected=witness['light']
            chosen='light-button'
        else:
            primary.click()
        page.wait_for_function("!!d.active||!!document.querySelector('#launchadvice[open]')",timeout=10000)
        if page.locator('[data-stride-ordinary-launch]').count():
            choice_events+=int(episode-2<=i<=episode+1)
            assert witness['ordinary'],witness
            if requested and page.locator('[data-stride-ordinary-short]').count():
                page.locator('[data-stride-ordinary-short]').first.click()
                expected=witness['raw']
                chosen='short'
            else:
                page.locator('[data-stride-ordinary-launch]').first.click()
                expected=witness['ordinary']
                chosen='explicit-ordinary'
        page.wait_for_function('!!d.active',timeout=10000)
        actual=page.evaluate("()=>({plan:d.active.plan,details:d.active.prescription,sessionNumber:d.active.sessionNumber,kind:d.active.sessionKind,supplemental:!!d.active.supplemental})")
        assert expected and actual['plan']==expected['plan'] and actual['details']==expected['details'],(i,chosen,witness,actual)
        assert not actual['supplemental'] and actual['sessionNumber']==i+1
        assert old_history==page.evaluate('JSON.stringify(d.history)')
        assert initial==page.evaluate(prefs)
        if chosen in ('light-button','short') and sets(actual)<sets(witness['ordinary'] or witness['raw']):reduced+=1
        if i==episode+2:
            after_gap=page.evaluate("()=>Math.round((Date.now()-d.history.at(-1).end)/86400000)")
            assert after_gap>=18 and not witness['heavy'],(after_gap,witness)
            assert all(x.get('cycleTarget',{}).get('action') not in ('reps','reps_advisory','load') for x in actual['details'].values())
            saved=page.evaluate('JSON.stringify([d.program,d.active,d.history])')
            shift(page.evaluate('Date.now()')+18*86400000)
            page.reload(wait_until='domcontentloaded')
            page.wait_for_function('!!d.active')
            assert saved==page.evaluate('JSON.stringify([d.program,d.active,d.history])')
            assert initial==page.evaluate(prefs)
            page.get_by_role('button',name='Reprendre',exact=False).first.click()
            assert saved==page.evaluate('JSON.stringify([d.program,d.active,d.history])')
            initial_cut={'gapDays':after_gap,'openDays':18,'unchanged':True}
        high=episode-2<=i<=episode
        complete(high)
        assert page.evaluate('d.program.completed===d.history.length&&d.history.at(-1).closureKind===\'finished\'')
        assert old_history==page.evaluate('JSON.stringify(d.history.slice(0,-1))')
        note=None
        journal=None
        if high:
            before_note=page.evaluate('JSON.stringify([d.program,d.history])')
            page.evaluate("show('journey');programDialog()")
            note=page.locator('#programdialog .coachnote p').inner_text()
            if copy:
                assert 'si tu maintiens ta séance, ton programme est conservé' in note.lower()
            else:
                assert note=='Prochaine séance allégée : moins de séries.'
            page.locator('#programdialog').evaluate('m=>m.remove()')
            assert before_note==page.evaluate('JSON.stringify([d.program,d.history])')
        if high or chosen in ('light-button','short'):
            before_journal=page.evaluate('JSON.stringify([d.program,d.history])')
            page.evaluate("show('history');sessionDetail(d.history.length-1)")
            journal=page.locator('#sessionpage').inner_text()
            assert before_journal==page.evaluate('JSON.stringify([d.program,d.history])')
        actual_result={'note':note,'comparison':comparison,'journalScreen':journal,'planDose':actual,'session':i+1,'phase':witness['phase'],'week':witness['week'],'mode':chosen,'sets':sets(actual),'ordinarySets':sets(witness['ordinary'] or witness['raw']),'highDocumentedByUI':high,'recentHigh':witness['heavy'],'lastChange':page.evaluate('d.program.changes.at(-1)')}
        print(json.dumps(actual_result,ensure_ascii=False),flush=True)
        series.append(actual_result)
    assert reduced==0 if mode=='ordinary' else True
    assert initial_cut and page.evaluate('d.program.completed===d.program.total && d.history.length===d.program.total')
    print(json.dumps(dict(profile=[focus,level],weeks=weeks,mode=mode,closures=len(series),closedHistoryImmutable=True,voluntaryReduced=reduced,choicesObserved=choice_events,pause=initial_cut),ensure_ascii=False),flush=True)
    browser.close()
server.shutdown()

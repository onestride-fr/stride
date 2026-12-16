"""Install the staged app, disconnect Chromium and compare the next gym session twice."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import os
import sys

from playwright.sync_api import sync_playwright

class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

root = Path(sys.argv[1]).resolve()
def serve(*args, **kwargs):
    return QuietHandler(*args, directory=str(root), **kwargs)

server = ThreadingHTTPServer(('127.0.0.1', 0), serve)
Thread(target=server.serve_forever, daemon=True).start()
origin = f'http://127.0.0.1:{server.server_port}'
try:
    with sync_playwright() as driver:
        browser = driver.chromium.launch(executable_path=os.environ['STRIDE_CHROMIUM'],
            args=['--no-sandbox', '--disable-background-networking'])
        context = browser.new_context()
        context.route('**/*', lambda r: r.continue_() if r.request.url.startswith(origin+'/') else r.abort())
        page = context.new_page()
        page.goto(origin, wait_until='domcontentloaded')
        page.evaluate("navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>true)")
        page.wait_for_function('!!navigator.serviceWorker.controller')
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
        read = """()=>({id:d.program.id,completed:d.program.completed,prefs:d.program.availability,
          history:d.history,active:d.active, spec:strideRouteProgramAt(d.program,d.program.completed,60)})"""
        before = page.evaluate(read)
        assert before['spec']['valid'] and before['completed']==0
        if len(sys.argv)==2:
            context.set_offline(True)
        for _ in range(2 if len(sys.argv)==2 else 0):
            page.reload(wait_until='domcontentloaded')
            page.wait_for_function('typeof strideRouteProgramAt==="function" && !!d.program')
            after = page.evaluate(read)
            assert before == after, (before,after)
        if len(sys.argv)==2:
            print('Chromium offline: service worker controlled two reloads; programme ID, history, active session and next prescription equal.')
        if len(sys.argv)>2:
            stock = root
            candidate = Path(sys.argv[2]).resolve()
            context.set_offline(False)
            read_profile = "()=>JSON.stringify([d.program,d.history,d.active])"
            before = page.evaluate(read_profile)
            root = candidate
            page.goto(origin+'/?revision=candidate',wait_until='domcontentloaded')
            assert page.evaluate("typeof strideCycleWorkTarget==='function'"), page.evaluate("({url:location.href,online:navigator.onLine,marker:document.documentElement.outerHTML.includes('function strideCycleWorkTarget('),controller:navigator.serviceWorker.controller.scriptURL})")
            assert page.evaluate(read_profile)==before
            root = stock
            page.goto(origin+'/?revision=stock-before-start',wait_until='domcontentloaded')
            assert page.evaluate("typeof strideCycleWorkTarget==='undefined'")
            page.evaluate("show('home')")
            page.get_by_role('button',name='C’est parti',exact=False).first.click()
            page.wait_for_function('!!d.active')
            active = page.evaluate(read_profile)
            for version,folder,expected in [('candidate-active',candidate,True),('stock-rollback',stock,False),('candidate-return',candidate,True)]:
                root = folder
                page.goto(origin+'/?revision='+version,wait_until='domcontentloaded')
                assert page.evaluate("typeof strideCycleWorkTarget==='function'")==expected
                assert page.evaluate(read_profile)==active
            context.set_offline(True)
            page.reload(wait_until='domcontentloaded')
            assert page.evaluate(read_profile)==active
            cached = page.evaluate("typeof strideCycleWorkTarget==='function'")
            print('Same-origin online upgrade and rollback retained cold and active profiles. Candidate engine present on offline return:', cached)
        browser.close()
finally:
    server.shutdown()

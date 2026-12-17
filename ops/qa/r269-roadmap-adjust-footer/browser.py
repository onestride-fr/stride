from playwright.sync_api import sync_playwright
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
import sys,json
root=Path(sys.argv[1]).resolve()
srv=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(root)))
Thread(target=srv.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{srv.server_port}/'
with sync_playwright() as w:
 b=w.chromium.launch(channel='chrome')
 for theme in ['emerald','amethyst']:
  for width,height in [(320,568),(390,844),(430,932),(667,375)]:
   c=b.new_context(viewport={'width':width,'height':height},service_workers='block')
   c.route('**/*',lambda r:r.continue_() if r.request.url.startswith(url) else r.abort())
   a=c.new_page();a.goto(url,wait_until='domcontentloaded')
   a.evaluate("""theme=>{
    const gym='QA',focus='legs';
    d={gym,focus,secondary:[],level:'regular',birthDate:'1984-07-12',strideGymConfirmed:true,strideGoalsConfirmed:true,
       lastDuration:60,history:[],settings:{},coachScreen:'none',health:[]};
    profiles={current:'qa',items:{qa:{name:'QA fictif',data:d}}};gyms={[gym]:{present:['bike','leg','ham','hip','row','press'],absent:[]}};
    createProgram(8,3);show('home');document.documentElement.dataset.theme=theme;
    document.documentElement.style.setProperty('--accent',theme==='emerald'?'#83c9ac':'#bd9dde');
    strideProgramRoadmap();
   }""",theme)
   dlg=a.locator('#strideProgramRoadmap[open]')
   row=dlg.get_by_role('button',name='Ajuster mon programme',exact=True)
   row.wait_for()
   a.evaluate("new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))")
   fit=row.evaluate("""n=>{
    const r=n.getBoundingClientRect(),card=n.closest('.os-rm-hero'),c=card.getBoundingClientRect(),s=getComputedStyle(n);
    return {height:r.height,full:Math.abs(r.width-c.width),bottom:Math.abs(r.bottom-c.bottom),
      visible:r.top>=0&&r.bottom<=innerHeight+1,color:s.color,border:s.borderTopWidth,
      svg:!!n.querySelector('svg'),chevron:n.textContent.trim()!=='Ajuster mon programme',
      cardScroll:card.scrollHeight-card.clientHeight,cardHeight:c.height,
      overlaps:[...card.children].some(x=>x!==n&&!x.hidden&&x.getBoundingClientRect().bottom>r.top+1),
      scrollContainers:[card,card.parentElement,card.closest('dialog')].map(x=>getComputedStyle(x).overflowY),
      children:[...card.children].filter(x=>!x.hidden).map(x=>[x.className,x.offsetHeight,x.getBoundingClientRect().bottom])}
   }""")
   print(theme,width,height,fit,flush=True)
   assert fit['height']>=44 and fit['full']<=3 and fit['bottom']<=3 and fit['visible'] and fit['svg'] and fit['border']=='1px' and not fit['chevron'] and not fit['overlaps'] and not any(x in ('auto','scroll') for x in fit['scrollContainers'])
   before=a.evaluate("JSON.stringify([d.program,d.history,d.active,localStorage.getItem(profileKey)])")
   a.screenshot(path=f'evidence/{theme}-{width}x{height}.png')
   row.click()
   a.get_by_role('heading',name='Ajuster mon programme',exact=True).wait_for()
   assert a.get_by_text('Aucun changement n’a été appliqué.',exact=False).count()==1
   a.get_by_role('button',name='Retour au programme',exact=True).click()
   assert row.evaluate("n=>document.activeElement===n")
   assert a.evaluate("JSON.stringify([d.program,d.history,d.active,localStorage.getItem(profileKey)])")==before
   c.close()
 b.close()
srv.shutdown()

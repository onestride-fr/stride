"""Native lifecycle boundary: only warm-up fixture's endpoint is shortened; both clocks stay native."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
import threading,sys,json,os,re,time
root=Path(sys.argv[1]).resolve()
focus,gear,lt='chest','normal',45
class Handler(SimpleHTTPRequestHandler):
 def __init__(self,*a,**kw):super().__init__(*a,directory=str(root),**kw)
 def log_message(self,*a):pass
srv=ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=srv.serve_forever,daemon=True).start()
origin=f'http://127.0.0.1:{srv.server_port}/'
snapshot="JSON.stringify([d.program,d.history,d.active.plan,d.active.prescription])"
rest_button='button[onclick="strideFinishExerciseRest(d.active)"]'
def setup(page):
 page.on('dialog',lambda dialog:dialog.accept())
 page.goto(origin,wait_until='domcontentloaded')
 page.evaluate("""({focus,gear,lt})=>{
 const gym='Salle fictive';d={gym,birthDate:'1984-07-01',strideGymConfirmed:true,strideGoalsConfirmed:true,focus,secondary:focus==='glutes'?['balanced']:focus==='chest'?['fat']:[],preferredFrequency:3,stridePreferredWeekdays:[1,3,5],lastDuration:lt,level:'regular',strideResistanceExperience:focus==='glutes'?'returning':'new',coachScreen:'none',history:[],health:[],photos:[],readiness:[],settings:{}};
 profiles={current:'synthetic',items:{synthetic:{name:'Témoin fictif',data:d}}};
 gyms={[gym]:{present:['bike','press','incline','pec','row','lat','leg','ham','hip','shoulder','tri','curl','pal','dead','calf','cablefly','dbpress','pushup','pushupknee'],absent:[]}};
 if(focus==='glutes')gyms[gym].present=['bike','row','leg','abduct','tri','pal','rear','calf','incline'];
 if(gear==='confirmed-hip')gyms[gym].present.push('hip');
 if(gear==='absent-leg')gyms[gym].absent.push('leg');
 if(gear==='altback'){const g=gyms[gym];g.present=g.present.filter(x=>x!=='row');g.absent.push('row');g.present.push('lowrow')}
 if(gear==='presumedback'){const g=gyms[gym];g.present=g.present.filter(x=>!['row','lat'].includes(x));g.present.push('eq_lat_bar')}
 show('home');save();programDialog();programSetup();
 }""",{'focus':focus,'gear':gear,'lt':lt})
 page.locator('#pfreq').select_option('3')
 page.get_by_role('button',name='Accepter mon programme').click()
 assert page.evaluate("d.program.frequency===3 && d.program.completed===0 && !d.history.length && !Object.hasOwn(d.program,'gym')")

 # Preview and launch the same native prescription before measuring.
 before=page.evaluate('JSON.stringify([d.program,d.history,d.active])')
 page.evaluate("show('journey')")
 page.locator('button[onclick="strideUpcomingSession()"]').click()
 dlg=page.locator('#strideUpcomingSession[open]');dlg.wait_for()
 assert before==page.evaluate('JSON.stringify([d.program,d.history,d.active])')
 desired=page.evaluate('n=>strideRouteProgramAt(d.program,d.program.completed,n)',lt)
 dlg.evaluate('(x)=>x.close()')
 page.evaluate("show('home')")
 page.get_by_role('button',name='C’est parti',exact=False).first.click()
 assert desired['plan']==page.evaluate('d.active.plan')
 assert desired['details']==page.evaluate('d.active.prescription')
 # Native cardio actions; only shorten the warm-up fixture's endpoint, before measurement.
 for attempt in range(25):
  st=page.evaluate("""()=>({k:d.active.plan[d.active.i],rest:d.active.rest,timed:!!document.querySelector('#strideCardioAction')})""")
  if st['rest']:page.locator(rest_button).click()
  elif st['k']=='press':return
  elif st['timed']:
   assert st['k'] in ('bike','warmup','warmupbike','treadmill','ellip','ergellip','rower') or attempt==0,st
   cardio=page.locator('#strideCardioAction')
   cardio.click()
   page.evaluate('d.active.cardioTimer.end=Date.now()-1; strideUpdateCardioAction()')
   cardio.click()
  else:raise AssertionError(('expected first work press',st))
 raise AssertionError('press never mounted')
def validate(page,value):
 page.locator('#kg').fill(str(value))
 page.locator('#reps').fill('10')
 page.locator('#strideWorkSetAction').click()
def visible(page,state):
 page.wait_for_function('state=>document.visibilityState===state',arg=state,polling=100,timeout=5000)
def switch_tab_x11():
 # Real browser chrome shortcut, not a document event or visibility mock.
 import ctypes as c
 x=c.CDLL('libX11.so.6'); xt=c.CDLL('libXtst.so.6')
 win=c.c_ulong; ptr=c.c_void_p
 x.XOpenDisplay.argtypes=[c.c_char_p];x.XOpenDisplay.restype=ptr
 x.XDefaultRootWindow.argtypes=[ptr];x.XDefaultRootWindow.restype=win
 x.XQueryTree.argtypes=[ptr,win,c.POINTER(win),c.POINTER(win),c.POINTER(c.POINTER(win)),c.POINTER(c.c_uint)]
 x.XFetchName.argtypes=[ptr,win,c.POINTER(c.c_char_p)]
 x.XSetInputFocus.argtypes=[ptr,win,c.c_int,c.c_ulong]
 x.XRaiseWindow.argtypes=[ptr,win]
 x.XKeysymToKeycode.argtypes=[ptr,c.c_ulong];x.XKeysymToKeycode.restype=c.c_uint
 xt.XTestFakeKeyEvent.argtypes=[ptr,c.c_uint,c.c_int,c.c_ulong]
 x.XSync.argtypes=[ptr,c.c_int];x.XFree.argtypes=[ptr];x.XCloseDisplay.argtypes=[ptr]
 display=x.XOpenDisplay(None);assert display
 root=x.XDefaultRootWindow(display);returned=win();parent=win();children=c.POINTER(win)();count=c.c_uint()
 assert x.XQueryTree(display,root,c.byref(returned),c.byref(parent),c.byref(children),c.byref(count))
 candidates=[]
 for i in range(count.value):
  name=c.c_char_p()
  if x.XFetchName(display,children[i],c.byref(name)) and name.value:
   n=name.value.decode(errors='replace'); x.XFree(name)
   if 'Chrome' in n or 'Chromium' in n:candidates.append((children[i],n))
 x.XFree(children)
 print('X11 window candidates',candidates,flush=True)
 assert len(candidates)==1,candidates
 window=candidates[0][0]
 x.XRaiseWindow(display,window);x.XSetInputFocus(display,window,2,0);x.XSync(display,0)
 control=x.XKeysymToKeycode(display,0xffe3);tab=x.XKeysymToKeycode(display,0xff09)
 for code,down in [(control,1),(tab,1),(tab,0),(control,0)]:
  assert xt.XTestFakeKeyEvent(display,code,down,0)
 x.XSync(display,0);x.XCloseDisplay(display)
def native_clock_check(page):
 assert page.evaluate("""async()=>{const a=Date.now(),b=performance.now();await new Promise(r=>setTimeout(r,80));const w=Date.now()-a,m=performance.now()-b;return w>=65&&m>=65&&Math.abs(w-m)<20;}""")
try:
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path=os.environ['STRIDE_CHROMIUM'],headless=False,ignore_default_args=['--disable-backgrounding-occluded-windows','--disable-background-timer-throttling','--disable-renderer-backgrounding'],args=['--no-sandbox','--no-proxy-server','--disable-dev-shm-usage','--ozone-platform=x11'])
  print('Chromium',b.version,flush=True)
  for mode in ('visible','reload','hidden'):
   ctx=b.new_context(timezone_id='Europe/Paris',viewport={'width':390,'height':844},service_workers='block')
   ctx.route('**/*',lambda route:route.continue_() if route.request.url.startswith(origin) else route.abort())
   ctx.route(origin+'blank',lambda route:route.fulfill(body='<!doctype html><title>Tab témoin</title>',content_type='text/html'))
   ctx.add_init_script("window.qaRestTrace=[]; window.qaVisibility=[]; document.addEventListener('visibilitychange',()=>window.qaVisibility.push(document.visibilityState));")
   page=ctx.new_page()
   setup(page)
   page.bring_to_front();visible(page,'visible');native_clock_check(page)
   baseline=page.evaluate(snapshot)
   validate(page,20)
   first=page.evaluate("JSON.stringify(d.active.logs)")
   assert page.evaluate("d.active.logs.at(-1).k==='press' && d.active.logs.at(-1).setNumber===1")
   assert page.evaluate('d.active.rest>Date.now()')
   if mode=='hidden':
    cdp1=ctx.new_cdp_session(page)
    cdp1.send('Emulation.setFocusEmulationEnabled',{'enabled':False})
    with ctx.expect_page() as opened:
     page.evaluate("url=>{window.open(url,'_blank')}", origin+'blank')
    other=opened.value;other.wait_for_load_state('domcontentloaded')
    cdp2=ctx.new_cdp_session(other);cdp2.send('Emulation.setFocusEmulationEnabled',{'enabled':False})
    other.bring_to_front()
    wid1=cdp1.send('Browser.getWindowForTarget')['windowId'];wid2=cdp2.send('Browser.getWindowForTarget')['windowId']
    print('browser windows',wid1,wid2, 'visibility',page.evaluate('document.visibilityState'),other.evaluate('document.visibilityState'),flush=True)
    assert wid1==wid2,(wid1,wid2)
    # Browser automation may leave both documents visible; use the actual tab strip.
    if page.evaluate('document.visibilityState')=='visible':
     switch_tab_x11();time.sleep(.4)
    if page.evaluate('document.visibilityState')=='visible':
     switch_tab_x11();time.sleep(.4)
    visible(other,'visible');visible(page,'hidden')
    time.sleep(2.2)
    switch_tab_x11();visible(page,'visible')
    states=page.evaluate('qaVisibility')
    assert states[-2:]==['hidden','visible'],states
   elif mode=='reload':
    page.reload(wait_until='domcontentloaded')
    assert page.evaluate('JSON.stringify(d.active.logs)')==first
    assert page.evaluate('qaRestTrace.length===0')
    page.get_by_role('button',name=re.compile(r'^Reprendre\s*→$')).click()
    native_clock_check(page)
   else:time.sleep(2.2)
   page.locator(rest_button).click()
   assert page.evaluate('!d.active.rest && d.active.plan[d.active.i]==="press"')
   validate(page,21)
   samples=page.evaluate("strideQaRecoveryObserver.samples(d.active,'press')")
   trace=page.evaluate('qaRestTrace')
   if mode=='visible':
    assert len(samples)==1 and samples[0]['slot']==2 and 2<=samples[0]['elapsedUiSeconds']<=5,(samples,trace)
   else:
    assert not samples,(mode,samples,trace)
    if mode=='hidden':assert any(x[0]=='invalidate' for x in trace),trace
   assert baseline==page.evaluate(snapshot),(mode,baseline,page.evaluate(snapshot))
   saved=page.evaluate("JSON.stringify(d.active.logs)")
   assert page.evaluate("d.active.logs.filter(r=>r.k==='press'&&r.status==='complete').map(r=>r.setNumber).join(',')==='1,2'")
   assert page.evaluate("d.active.logs.filter(r=>r.k==='press'&&r.status==='complete').map(r=>Number(r.kg)).join(',')==='20,21'")
   assert page.evaluate("d.active.logs.every(r=>!('elapsedUiSeconds' in r)&&!('resumedAt' in r))")
   page.reload(wait_until='domcontentloaded')
   assert saved==page.evaluate("JSON.stringify(d.active.logs)")
   assert not page.evaluate("strideQaRecoveryObserver.samples(d.active,'press')")
   print(json.dumps({'mode':mode,'observer':samples,'nativeTrace':trace,'nativeSavedSets':2,'prescriptionUnchanged':True}),flush=True)
   ctx.close()
  b.close()
finally:srv.shutdown()

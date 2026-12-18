from pathlib import Path
from playwright.sync_api import sync_playwright,expect
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
import hashlib, functools, json, os, sys
p=Path(sys.argv[1]).resolve(); chrome=os.environ.get('CHROME','/usr/bin/chromium')
def sha(b):return hashlib.sha256(b).hexdigest()
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
 def do_GET(self):
  if self.server.cut:
   self.server.drops+=1
   self.connection.close()
   return
  try:super().do_GET()
  except (BrokenPipeError,ConnectionResetError):pass
 def end_headers(self):
  self.send_header('Cache-Control','no-store');super().end_headers()
server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=str(p/'candidate/demo2')))
server.cut=False;server.drops=0;Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/'
fixture="""()=>{
const gym='QA',k='test-only';
localStorage.setItem('onestride-goal-pilot:'+k,'on');
d={gym,theme:'green',birthDate:'1994-07-01',strideGymConfirmed:true,strideGoalsConfirmed:true,
 lastDuration:60,focus:'upper',secondary:[],level:'regular',strideResistanceExperience:'familiar',
 preferredFrequency:1,stridePreferredWeekdays:[1],coachScreen:'none',history:[],health:[],photos:[],readiness:[],settings:{},active:null};
profiles={current:k,items:{[k]:{name:'Fictif',data:d}}};
const present=Object.keys(E).filter(x=>!x.startsWith('strideVid_')&&x!=='calf');
gyms={QA:{present,absent:['calf']},QAB:{present:[],absent:[]}};
localStorage.setItem(gymKey,JSON.stringify(gyms));d.program=strideProgramDraft(8,1,undefined,Date.now()-1900,'native-plan');show('home');save();bootProfile();
}"""
def route(page,name):page.locator('body > nav button[data-route="'+name+'"]').tap()
def open_slot(page,slot):
 page.locator('[data-par-week="'+str(slot)+'"]').tap()
 b=page.locator(f'[data-par-slot="{slot}"]');expect(b).to_be_visible();b.tap()
 dlg=page.locator('#strideUpcomingSession[open]');expect(dlg).to_be_visible();return dlg
def names(dlg):return dlg.locator('.os-sheet-exercise b').all_inner_texts()
def open_picker(dlg,group):
 dlg.get_by_role('button',name='+ Ajouter un exercice',exact=True).tap()
 picker=dlg.page.locator('#stridePlannedExtraPicker[open]');expect(picker).to_be_visible()
 picker.locator(f'[data-planned-extra-group="{group}"]').tap()
 return picker
def state(page):return page.evaluate('JSON.stringify([d.program,d.history,d.active])')
def assert_row(picker):
 first=picker.locator('[data-planned-extra-info]').first
 expect(first).to_be_visible()
 name=first.locator('b').inner_text();expect(first.locator('.stride-muscle-label')).to_be_visible()
 first.tap()
 sheet=picker.page.locator('#strideExerciseInfo[open]');expect(sheet).to_be_visible()
 expect(sheet.locator('.stride-info-media')).to_be_visible()
 expect(sheet.locator('.stride-consult-guide')).to_be_visible()
 expect(sheet.locator('.stride-bike-pilot-front')).to_be_visible();expect(sheet.locator('.stride-bike-pilot-back')).to_be_visible()
 sheet.get_by_role('button',name='Retour à la liste').tap();expect(first).to_be_focused()
 row=first.locator('xpath=..')
 art=row.locator('[data-stride-picker-art]')
 expect(art).to_be_visible()
 art.tap();preview=picker.page.locator('#strideLargeViewer[open]');expect(preview).to_be_visible()
 expect(picker.locator('[data-planned-extra-choice]').first).not_to_be_checked()
 return name
evidence=[]
try:
 with sync_playwright() as pw:
  br=pw.chromium.launch(executable_path=chrome,args=['--no-sandbox','--no-proxy-server','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'],headless=True)
  for width,height in [(390,844),(667,375)]:
   server.cut=False
   c=br.new_context(viewport={'width':width,'height':height},timezone_id='UTC',has_touch=True,is_mobile=True)
   page=c.new_page();page.set_default_timeout(12000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
   page.clock.install(time=1790000000000)
   body=page.goto(url,wait_until='domcontentloaded').body()
   assert sha(body)==sha((p/'candidate/demo2/index.html').read_bytes())
   page.wait_for_function('navigator.serviceWorker.controller')
   page.evaluate(fixture);base=state(page)
   route(page,'journey');future=open_slot(page,1);prior_future=names(future);future.get_by_role('button',name='Retour au parcours').tap()
   dlg=open_slot(page,0);base_names=names(dlg)
   handle=dlg.locator('[data-route-handle]').first
   handle.focus();handle.press('ArrowDown');before_names=names(dlg)
   assert base_names!=before_names;assert state(page)==base
   footer=dlg.locator('.stride-planned-extras-button')
   before_bottom=footer.bounding_box()['y']
   target_height=footer.bounding_box()['height']; assert target_height>=44
   # Count stress is layout-only; keep the genuine plan untouched.
   style=page.add_style_tag(content='#strideUpcomingSession [data-stride-route-list] > :nth-child(n+3){display:none!important}')
   assert abs(footer.bounding_box()['y']-before_bottom)<=1
   style.evaluate('e=>e.remove()')
   no_row=open_picker(dlg,'legs'); assert all('calf' != a for a in no_row.locator('[data-stride-picker-art]').evaluate_all("els=>els.map(e=>e.dataset.stridePickerArt)"))
   no_row.locator('[data-planned-extra-back]').tap();no_row.locator('[data-planned-extra-back]').tap()
   if width==390:
    other=c.new_page();other.set_default_timeout(12000);other.clock.install(time=1790000000000)
    other.goto(url,wait_until='domcontentloaded');route(other,'journey');other_dlg=open_slot(other,0)
    other_picker=open_picker(other_dlg,'arms');other_picker.locator('[data-planned-extra-choice]').nth(1).check()
   picker=open_picker(dlg,'arms');total=picker.locator('[data-planned-extra-choice]').count()
   expected=page.evaluate("""()=>{const p=d.program,spec=strideRouteProgramAt(p,0,60); return stridePlannedExtraRows(p,spec,'arms').length}""")
   assert total==expected and total>5,(total,expected)
   assert set(picker.locator('[data-planned-extra-info] b').all_inner_texts()).isdisjoint(before_names)
   if width==390:
    chosen=assert_row(picker)
    page.keyboard.press('Escape');expect(page.locator('#strideLargeViewer[open]')).to_have_count(0)
   else: chosen=picker.locator('[data-planned-extra-info] b').first.inner_text()
   # Tapping imagery opens only the viewer. Ticking and saving are independent.
   choice=picker.locator('[data-planned-extra-choice]').first;choice.check()
   assert state(page)==base and not page.evaluate('Object.keys(localStorage).some(k=>k.startsWith(stridePlannedExtraPrefix))')
   picker.get_by_role('button',name='Valider (1)').tap();expect(picker).to_have_count(0);dlg=page.locator('#strideUpcomingSession[open]')
   expect(dlg.locator('.os-sheet-exercise b').get_by_text(chosen,exact=True)).to_be_visible()
   if width==390:
    other_picker.get_by_role('button',name='Valider (1)').tap()
    expect(other_picker.locator('[data-planned-extra-status]')).to_have_text('Cette séance a changé. Rouvre-la avant de valider.')
    other.close()
   after=names(dlg);assert abs(dlg.locator('.stride-planned-extras-button').bounding_box()['y']-before_bottom)<=1;assert [x for x in after if x!=chosen]==before_names,(before_names,after)
   assert state(page)==base;dlg.get_by_role('button',name='Retour au parcours').tap()
   future=open_slot(page,1);assert names(future)==prior_future
   if width==390:
    # Editing a later week must be stored under its own slot and support cancel/removal.
    fp=open_picker(future,'arms');fp.locator('[data-planned-extra-choice]').nth(1).check()
    fp.locator('[data-planned-extra-back]').tap();fp.locator('[data-planned-extra-back]').tap()
    assert names(future)==prior_future
    fp=open_picker(future,'arms');fp.locator('[data-planned-extra-choice]').nth(1).check()
    fp.get_by_role('button',name='Valider (1)').tap();expect(fp).to_have_count(0)
    future=page.locator('#strideUpcomingSession[open]')
    expect(future.locator(".os-sheet-exercise b")).to_have_count(len(prior_future)+1)
    fp=open_picker(future,'arms');selected=fp.locator('[data-planned-extra-choice]:checked');expect(selected).to_have_count(1)
    selected.uncheck();fp.get_by_role('button',name='Valider',exact=True).tap();expect(fp).to_have_count(0)
    future=page.locator('#strideUpcomingSession[open]')
    assert names(future)==prior_future and state(page)==base,(names(future),prior_future,state(page)==base,page.evaluate('Object.fromEntries(Object.entries(localStorage).filter(([k])=>k.startsWith(stridePlannedExtraPrefix)))'))
   future.get_by_role('button',name='Retour au parcours').tap()
   server.cut=True;old_drops=server.drops
   r=page.reload(wait_until='domcontentloaded');assert r.from_service_worker and sha(r.body())==sha(body);assert server.drops>old_drops
   assert state(page)==base
   route(page,'journey');dlg=open_slot(page,0);assert names(dlg)==after
   # Compare the live ordered prescription actually consumed by the ordinary reader.
   plan=page.evaluate('strideRouteProgramAt(d.program,0,strideRouteTarget()).plan')
   dlg.get_by_role('button',name='Retour au parcours').tap()
   route(page,'home');page.locator('#duration').select_option('60');page.get_by_role('button',name='C’est parti',exact=False).first.tap()
   page.wait_for_function('d.active||document.querySelector("[data-stride-ordinary-launch]")')
   if not page.evaluate('!!d.active'):page.locator('[data-stride-ordinary-launch]').tap()
   page.wait_for_function('!!d.active')
   active=page.evaluate('({plan:d.active.plan,prescription:d.active.prescription,journal:d.history,done:d.program.completed})')
   assert active['plan']==plan and not active['journal'] and active['done']==0,(active['plan'],plan)
   extras=page.evaluate('stridePlannedExtraRead(stridePlannedExtraKey(d.program,0)).data')
   assert len(extras)==1 and active['prescription'][extras[0]['k']]['sets']>0
   assert not errors,errors
   evidence.append(dict(viewport=[width,height],chosen=chosen,compatibleChoices=total,baseOrder=before_names,orderAfter=after,active=active['plan'],dose=active['prescription'][extras[0]['k']],offline=True,otherSessionPreserved=True,staleTabRefused=width==390,laterSlotAddCancelRemove=width==390,footerY=before_bottom,buttonHeight=target_height))
   c.close()
  br.close()
 print(json.dumps(dict(candidate=sha(body),evidence=evidence,tcpCuts=server.drops),indent=2,ensure_ascii=False))
finally: server.shutdown()

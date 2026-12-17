from pathlib import Path
import os,json,sys,re
os.environ['QA_LEVEL']='regular'
exec(Path('fixture.py').read_text().split('\ntry:\n with sync_playwright()',1)[0])
from playwright.sync_api import expect
def route(p,n):p.locator('body > nav button[data-route="'+n+'"]').tap()
def state(p):return p.evaluate('JSON.stringify([d.program,d.active,d.history,d.strideSessionOrders,localStorage.getItem(profileKey)])')
geometry="""(d)=>{const l=d.querySelector('[data-stride-route-list]'),b=l.getBoundingClientRect();return {size:[innerWidth,innerHeight],y:[d.clientHeight,d.scrollHeight],x:[l.clientWidth,l.scrollWidth],two:d.hasAttribute('data-os-two-cols'),overflow:d.hasAttribute('data-os-overflow'),rows:[...l.children].map((e,i)=>{const r=e.getBoundingClientRect();return [e.dataset.osPosition,r.top,r.bottom,r.left,r.right]})}}"""
def inspect(dlg,n,tag,expect_fit=True):
 a=dlg.evaluate(geometry);assert len(a['rows'])==n,a
 assert [int(r[0]) for r in a['rows']]==list(range(1,n+1)),a
 assert a['x'][1]<=a['x'][0]+1,a
 if expect_fit:
  assert not a['overflow'] and a['y'][1]<=a['y'][0]+1 and min(x[1] for x in a['rows'])>=0 and max(x[2] for x in a['rows'])<=a['size'][1]+1,a
  if a['two']:
   for j in range(0,n-1,2):assert abs(a['rows'][j][1]-a['rows'][j+1][1])<=1 and a['rows'][j][3]<a['rows'][j+1][3],a
 print(tag,json.dumps(a),flush=True)
 return a
def choose_count(p,n):
 # Real prescriptions; for exact card-count stress we select N distinct entries across consecutive genuine 120-minute plans.
 p.evaluate("""n=>{
  const original=strideRouteProgramAt;
  const live=d.program;
  const candidates=[120,105,90,75,60,45,30,20,15].map(t=>original(live,0,t)).filter(x=>x?.valid);
  const witness=candidates.find(x=>x.plan.length===n);
  window.fixtureCountMode=witness?'Exact coach count':'Display-only subset of real generated prescriptions';
  const ordinary=strideQaOrdinaryChoice;
  strideQaOrdinaryChoice=(spec,target,p)=>p?.id===live.id&&p.completed===0?null:ordinary(spec,target,p);
  strideRouteProgramAt=(p,i,target)=>{
   if(p?.id!==live.id||i!==0)return original(p,i,target);
   const k=strideRouteProgramKey(p,target);
   if(witness)return strideRouteOrdered(witness,k,'preserve');
   const source=[original(p,i,120),...Array.from({length:p.frequency},(_,j)=>original(p,j,120))].filter(x=>x?.valid);
   const plans=source.flatMap(x=>x.plan.map(k=>[k,x.details[k]]));
   const unique=new Map();for(const [k,v] of plans)if(!unique.has(k))unique.set(k,v);
   const rows=[...unique].slice(0,n);
   if(rows.length!==n)throw Error('Insufficient real movements for display stress');
   return strideRouteOrdered({...source[0],plan:rows.map(x=>x[0]),details:Object.fromEntries(rows)},k,'preserve');
  };
 }""",n)
def open_planned(p):
 route(p,'journey');row=p.locator('[data-par-slot="0"]');expect(row).to_be_visible()
 title=row.locator('b').inner_text();status=row.locator('small').inner_text()
 fs=row.locator('b').evaluate("e=>getComputedStyle(e).fontSize")
 row.tap();dlg=p.locator('#strideUpcomingSession[open]');expect(dlg).to_be_visible()
 expect(dlg.locator('#osSheetTitle')).to_have_text(title);expect(dlg.locator('.os-sheet-session small')).to_have_text(status)
 assert dlg.locator('#osSheetTitle').evaluate("e=>getComputedStyle(e).fontSize")==fs
 assert dlg.locator('.ux266-preview-toolbar,[data-ux-order],.ux266-pager').count()==0 and dlg.get_by_role('button',name='Retour au parcours').count()==1
 return dlg,row
def close_planned(d,row,cdp_page=None):
 button=d.get_by_role('button',name='Retour au parcours')
 if cdp_page:
  p=cdp_page;box=button.bounding_box();x=int(box['x']+box['width']/2);y=int(box['y']+box['height']/2)
  p.evaluate("""([x,y])=>{window.qaTap={hit:document.elementFromPoint(x,y)?.outerHTML?.slice(0,320),events:[]};for(const k of ['touchstart','touchend','pointerdown','pointerup','click'])document.addEventListener(k,e=>qaTap.events.push([k,e.target.tagName,e.target.className,e.defaultPrevented]),true)}""",[x,y])
  cdp=p.context.new_cdp_session(p)
  cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]})
  p.wait_for_timeout(40)
  cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
  p.wait_for_timeout(100)
  print('POST DRAG TAP',p.evaluate('JSON.stringify(qaTap)'),flush=True)
  cdp.detach()
 else: button.tap()
 expect(d).to_have_count(0);expect(row).to_be_focused()
def forbidden_back_gestures(p,dlg):
 button=dlg.get_by_role('button',name='Retour au parcours');box=button.bounding_box()
 pos={'x':int(box['x']+8),'y':int(box['y']+12)}
 for action in ['cancel','moved']:
  cdp=p.context.new_cdp_session(p)
  cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[pos]})
  if action=='moved':
   cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':pos['x']+100,'y':pos['y']+15}]})
  cdp.send('Input.dispatchTouchEvent',{'type':'touchCancel' if action=='cancel' else 'touchEnd','touchPoints':[]})
  p.wait_for_timeout(175);expect(dlg).to_be_visible();cdp.detach()
 print('Touch cancellation and movement stay on sheet',flush=True)
def move_touch(p,first,last,outside=False):
 a=first.bounding_box();b=last.bounding_box()
 if outside:b={'x':0,'y':0,'width':2,'height':2}
 points=[{'x':int(x['x']+x['width']/2),'y':int(x['y']+x['height']/2)} for x in [a,b]]
 cdp=p.context.new_cdp_session(p)
 for kind,idx in [('touchStart',0),('touchMove',1),('touchEnd',None)]:
  cdp.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':[] if idx is None else [points[idx]]})
 cdp.detach()
with sync_playwright() as pw:
 br=pw.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--no-sandbox','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
 for width,height in [(320,568),(390,844),(430,932),(667,375)]:
  for n in [3,7,10]:
   ctx=br.new_context(viewport={'width':width,'height':height},timezone_id='UTC',has_touch=True,is_mobile=True,service_workers='block')
   p=ctx.new_page();p.set_default_timeout(12000);errors=[];p.on('pageerror',lambda e:errors.append(str(e)));prep(p)
   p.evaluate("d.theme="+("'purple'" if width==390 else "'green'")+";show('home')")
   choose_count(p,n)
   before=state(p)
   dlg,row=open_planned(p)
   inspect(dlg,n,'PLANNED '+str(n)+' '+str(width)+' '+p.evaluate('fixtureCountMode'))
   assert not dlg.get_by_role('button',name='Monter cet exercice').count() and not dlg.get_by_role('button',name='Organiser').count()
   p.screenshot(path='/tmp/session-'+str(width)+'-'+str(n)+'.png')
   exercise=dlg.locator('.os-sheet-exercise').filter(has_text=re.compile('Chest Press|Seated Row|Tirage|Presse',re.I)).first
   if exercise.count():
    exercise.tap();sheet=p.locator('#strideExerciseInfo[open]');expect(sheet).to_be_visible()
    if sheet.locator('.stride-consult-guide').count():expect(sheet.locator('.stride-consult-guide')).to_be_visible()
    sheet.get_by_role('button',name='Retour à la liste').tap();expect(exercise).to_be_focused()
   assert state(p)==before
   if n==10 and width in [320,667]:
    key=p.evaluate('strideRouteProgramKey(d.program,strideRouteTarget())')
    handles=dlg.locator('[data-route-handle]')
    assert handles.count()>2
    first=handles.first
    marker=first.locator('xpath=..').locator('.os-sheet-exercise b').inner_text()
    assert first.evaluate("el=>el.getBoundingClientRect().width>=44 && el.getBoundingClientRect().height>=44")
    if width==320:
     first.focus();first.press('ArrowDown');expect(handles.nth(1).locator('xpath=..').locator('.os-sheet-exercise b')).to_have_text(marker)
     expect(handles.nth(1)).to_be_focused()
    else:
     plan_before=p.evaluate('JSON.stringify(d.strideSessionOrders)')
     move_touch(p,first,handles.nth(1),True)
     assert p.evaluate('JSON.stringify(d.strideSessionOrders)')==plan_before
     move_touch(p,first,handles.nth(1))
     expect(handles.nth(1).locator('xpath=..').locator('.os-sheet-exercise b')).to_have_text(marker)
    assert p.evaluate("(k)=>Object.keys(d.strideSessionOrders).length===1 && !!d.strideSessionOrders[k]",key)
    assert p.evaluate('JSON.stringify([d.program,d.active,d.history])')==json.dumps(json.loads(before)[:3],ensure_ascii=False,separators=(',',':'))
    if width>height:
     forbidden_back_gestures(p,dlg)
     p.wait_for_timeout(240) # New physical tap after the synthetic drag has fully released.
    close_planned(dlg,row,p if width>height else None);dlg,row=open_planned(p)
    expect(dlg.locator('[data-route-handle]').nth(1).locator('xpath=..').locator('.os-sheet-exercise b')).to_have_text(marker)
   close_planned(dlg,row)
   if n==10 and width==320:
    # Accessibility stress: increase every exercise label while keeping all rows reachable.
    dlg,row=open_planned(p)
    style=p.add_style_tag(content='dialog.os-session-sheet [data-stride-route-list] .os-sheet-exercise b{font-size:21px!important;line-height:1.35!important}')
    p.evaluate("window.dispatchEvent(new Event('resize'))")
    expect(dlg).to_have_attribute('data-os-overflow','')
    inspect(dlg,n,'ACCESSIBILITY large text',False)
    last=dlg.locator('.os-sheet-exercise').last;last.scroll_into_view_if_needed();expect(last).to_be_visible()
    style.evaluate('x=>x.remove()')
    close_planned(dlg,row)
   assert not errors,errors;ctx.close()
 ctx=br.new_context(viewport={'width':320,'height':568},timezone_id='UTC',has_touch=True,is_mobile=True,service_workers='block')
 p=ctx.new_page();p.set_default_timeout(12000);prep(p)
 route(p,'home');p.get_by_role('button',name='C’est parti',exact=False).first.tap();p.wait_for_function('!!d.active')
 # Set the already-active fixture on Parcours; the primary nav is hidden while training.
 p.evaluate("show('journey')");before=state(p);launch=p.get_by_role('button',name='Voir l’itinéraire de la séance')
 expect(launch).to_be_visible();launch.tap();active=p.locator('#strideJourneyItinerary[open]')
 expect(active.locator('.os-sheet-session small')).to_have_text('Séance en cours')
 assert active.locator('[data-route-handle]').count()==0
 n=p.evaluate('d.active.plan.length');inspect(active,n,'ACTIVE itinerary',False)
 active.get_by_role('button',name='Retour au parcours').tap();expect(launch).to_be_focused();assert state(p)==before
 p.evaluate("show('train')");batch(p,stop_after_set=True)
 # The rest dialog keeps its own native trigger and reader.
 if p.get_by_role('button',name='Voir la séance',exact=True).is_visible():
  p.get_by_role('button',name='Voir la séance',exact=True).tap()
  rest=p.locator('dialog[open]').last
  assert rest.locator('.os-sheet-session').count()==0
  rest.evaluate('d=>d.close()')
  print('Native rest view unchanged',flush=True)
 p.evaluate("show('train')");batch(p);finish(p)
 route(p,'history');p.locator('#sessionpage button[onclick^="sessionDetail"]').first.tap()
 expect(p.locator('#sessionpage .sessiondetail')).to_be_visible();assert p.locator('.os-session-sheet').count()==0
 print('Native Journal detail unchanged',flush=True)
 ctx.close();br.close()

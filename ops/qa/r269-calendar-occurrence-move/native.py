from pathlib import Path
from datetime import datetime, timezone
from playwright.sync_api import sync_playwright,expect
import json
qa=Path(__file__).parent
demo=Path('demo2/index.html').resolve().as_uri()
cases=[(320,568,'touch'),(667,375,'keyboard')]
calendar={# This dated calendar is user-approved QA input, not a purported stock appointment.
 'profileId':'fictif','programId':'qa-r269-week','programRevision':'p4','restoreEpoch':'e1','calendarRevision':1,
 'weekKey':'qa-r269-week:S2','weekStart':'2026-03-23','today':'2026-03-24','nowLocal':'10:00','timezone':'Europe/Paris',
 'completedThrough':4,'activeOrdinal':5,'journalOrdinals':[4,5],
 'slots':[{'ordinal':4,'kind':'training','date':'2026-03-23','time':None},{'ordinal':5,'kind':'training','date':'2026-03-25','time':None},
          {'ordinal':6,'kind':'recovery','date':'2026-03-27','time':None},{'ordinal':7,'kind':'training','date':'2026-03-29','time':None}]
}
setup="""calendar=>{
 window.qaCalendar=calendar;
 window.qaWrites=[];
 window.qaNow=Date.now();
 for(const x of document.querySelectorAll('dialog[open]'))x.close();
 d={...d,gym:'QA',theme:'green',birthDate:'1996-07-12',focus:'upper',secondary:['glutes'],level:'regular',
   stridePreferredWeekdays:[1,4,0],strideGymConfirmed:true,strideGoalsConfirmed:true,
   lastDuration:60,coachScreen:'none',history:[],settings:{},active:null,strideSessionOrders:{}};
 profiles={current:'fictif',items:{fictif:{name:'Profil fictif',data:d}}};
 gyms={QA:{present:Object.keys(E).filter(x=>!x.startsWith('strideVid_')),absent:[]}};
 const p=strideProgramDraft(8,3,undefined,qaNow-86400000,calendar.programId);
 d.program=p;p.completed=4;
 const testBefore=p.strideWeekdays.slice();
 const proposed={...p,strideWeekdays:[1,5,0]};
 const forecast1=strideProjectedSessionDate(p,p.completed+1,qaNow);
 const forecast2=strideProjectedSessionDate(p,p.completed+1,qaNow+86400000);
 window.qaNative=OneStrideMoveQa.auditNative({
  beforeDays:testBefore,beforeCalendarKey:stridePriorityCalendarKey(p),anchoredForecast:forecast1,
  beforeOrdinalKey:strideRouteProgramKey(p,60)
 },{
  afterDays:proposed.strideWeekdays,afterCalendarKey:stridePriorityCalendarKey(proposed),nextDayForecast:forecast2,
  originalDaysAfter:p.strideWeekdays,afterOrdinalKey:strideRouteProgramKey(proposed,60)
 });
 const start=qaNow-80000;
 d.history=[{programId:p.id,sessionNumber:4,sessionKind:'upperA',start:start-960000,end:start-500000,
   logs:[{k:'press',reps:10,kg:32,status:'complete'}],plan:['press']}];
 d.active={programId:p.id,sessionNumber:5,plan:['press','row'],i:0,s:1,start,rest:qaNow+42000,
   logs:[{k:'press',reps:8,kg:42,status:'complete'}],prescription:{press:{sets:3,reps:'8–12',rest:90},row:{sets:2,reps:'8–12',rest:90}}};
 d.strideSessionOrders[strideRouteProgramKey(p,60)]=['row','press'];
 const unsafe={...p,strideOccurrenceExceptions:[{ordinal:6,from:'2026-03-27',to:'2026-03-28'}]};
 const hypothetical=StrideBackupCore.snapshot({name:'Profil fictif',data:{...d,program:unsafe}},qaNow);
 const restored=StrideBackupCore.restore(hypothetical);
 window.qaBackupWitness={daysDropped:!Object.hasOwn(restored.data.program,'strideWeekdays'),
  occurrenceDropped:!Object.hasOwn(restored.data.program,'strideOccurrenceExceptions'),
  orderDropped:!Object.hasOwn(restored.data,'strideSessionOrders'),
  journalKg:restored.data.history[0].logs[0].kg,ordinal:restored.data.history[0].sessionNumber};
 const fixture=JSON.stringify([d,profiles,gyms]);
 localStorage.setItem('qa-r269-original-witness',fixture);
 const forbid=name=>function(){qaWrites.push(name);throw Error('Écriture inattendue: '+name)};
 for(const k of ['setItem','removeItem','clear'])Storage.prototype[k]=forbid('storage:'+k);
 for(const k of ['add','put','delete','clear'])IDBObjectStore.prototype[k]=forbid('IDB:'+k);
 save=forbid('save');persistProfiles=forbid('persistProfiles');
 document.body.innerHTML='<main id="qa-host"></main>';
 document.head.append(Object.assign(document.createElement('style'),{textContent:'#qa-host{color:#f7fff9;max-width:780px} .qa-rail{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:3px} .qa-rail section{min-width:0;padding:4px 2px;margin:0;text-align:center;border-radius:8px} .qa-rail section p{font-size:12px;overflow-wrap:anywhere;min-height:37px} .qa-rail section button{min-height:44px;font-size:12px;width:100%;margin:0;padding:2px;touch-action:none!important;overflow-wrap:anywhere} #qa-host section b{font-size:12px} #qa-host select{font-size:16px} #qa-host button:focus-visible{outline:2px solid #fff}'}));
 document.documentElement.dataset.theme='green';document.body.style.padding='5px';
 OneStrideMoveQaUi.mount(document.querySelector('#qa-host'),()=>qaCalendar);
}"""
measure="""()=>JSON.stringify([d,profiles,gyms,Object.entries(localStorage),Object.entries(sessionStorage),StrideBackupCore.snapshot(profiles.items.fictif,qaNow)])"""
with sync_playwright() as pw:
 br=pw.chromium.launch(channel='chrome',args=['--disable-background-networking'])
 for w,h,kind in cases:
  ctx=br.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True,timezone_id='Europe/Paris')
  page=ctx.new_page();page.set_default_timeout(10000)
  errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.route('**/*',lambda r:r.continue_() if r.request.url.startswith('file:') else r.abort())
  page.clock.set_fixed_time(datetime(2026,3,25,17,tzinfo=timezone.utc));page.goto(demo)
  page.add_script_tag(path=str(Path('demo2/backup-core.js').resolve()))
  page.add_script_tag(path=str(qa/'contract.js'));page.add_script_tag(path=str(qa/'rehearsal.js'))
  page.evaluate(setup,calendar)
  witness=page.evaluate('qaNative');assert all(witness.values()),witness
  backup=page.evaluate('qaBackupWitness')
  assert backup=={'daysDropped':True,'occurrenceDropped':True,'orderDropped':True,'journalKg':32,'ordinal':4},backup
  prior=page.evaluate(measure)
  frozen=page.evaluate("localStorage.getItem('qa-r269-original-witness')")
  expect(page.get_by_role('button',name='Déplacer n°5')).to_be_disabled()
  expect(page.get_by_role('button',name='Déplacer n°4')).to_be_disabled()
  expect(page.get_by_role('button',name='Déplacer n°6')).to_be_visible()
  if kind=='touch':
   def drag(date):
    box=page.get_by_role('button',name='Déplacer n°6').bounding_box()
    tile=page.locator('[data-qa-day="'+date+'"]').bounding_box()
    xy=[{'x':int(box['x']+box['width']/2),'y':int(box['y']+box['height']/2)},{'x':int(tile['x']+tile['width']/2),'y':int(tile['y']+tile['height']/2)}]
    cdp=ctx.new_cdp_session(page)
    for event,idx in [('touchStart',0),('touchMove',1),('touchEnd',None)]:
     cdp.send('Input.dispatchTouchEvent',{'type':event,'touchPoints':[] if idx is None else [xy[idx]]})
    cdp.detach()
   drag('2026-03-28')
  else:
   dragbtn=page.get_by_role('button',name='Déplacer n°6');dragbtn.focus();dragbtn.press('Enter')
   page.get_by_role('combobox',name='Jour proposé').select_option('2026-03-28')
   page.get_by_role('button',name='Voir l’aperçu').press('Enter')
  expect(page.get_by_role('status')).to_contain_text('Déplacer dans l’aperçu')
  page.screenshot(path='/tmp/qa-dnd-'+kind+'-review.png')
  page.get_by_role('button',name='Annuler le déplacement').click()
  expect(page.get_by_role('status')).to_contain_text('Aperçu annulé')
  expect(page.get_by_role('button',name='Déplacer n°6')).to_be_focused()
  if kind=='touch':drag('2026-03-28')
  else:
   page.get_by_role('button',name='Déplacer n°6').press('Enter')
   page.get_by_role('combobox',name='Jour proposé').select_option('2026-03-28')
   page.get_by_role('button',name='Voir l’aperçu').press('Enter')
  page.get_by_role('button',name='Confirmer l’aperçu').click()
  expect(page.get_by_role('status')).to_have_text('Aperçu uniquement : aucun déplacement enregistré.')
  expect(page.get_by_text('Projection',exact=False)).to_contain_text('n°6 le Sam. 28')
  expect(page.locator('[data-qa-day="2026-03-27"]')).to_contain_text('Récupération n°6')
  assert page.evaluate(measure)==prior and page.evaluate('qaWrites')==[] and errors==[],(kind,errors)
  page.screenshot(path='/tmp/qa-dnd-'+kind+'-confirmed.png')
  ctx.set_offline(True);page.reload(wait_until='domcontentloaded')
  assert page.evaluate("typeof OneStrideMoveQa==='undefined'")
  assert page.evaluate("localStorage.getItem('qa-r269-original-witness')")==frozen
  print(kind,json.dumps({'native':witness,'backup':backup,'writes':0,'offlineReloadDraftDiscarded':True,'scope':'isolated file-based QA, not product SW'},ensure_ascii=False),flush=True)
  ctx.close()
 br.close()

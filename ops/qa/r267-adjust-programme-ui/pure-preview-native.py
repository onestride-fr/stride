from pathlib import Path
from playwright.sync_api import sync_playwright,expect
import json,os
root=Path(__file__).parent
demo=Path('demo2/index.html').resolve()
with sync_playwright() as pw:
 br=pw.chromium.launch(channel='chrome',args=['--disable-background-networking'])
 for state in ['cold','duration-only','short','started','active','partial-only','no-fourth-day','custom']:
  page=br.new_page(viewport={'width':430,'height':932},has_touch=True,is_mobile=True)
  page.route('**/*',lambda r:r.continue_() if r.request.url.startswith('file:') else r.abort())
  errors=[];page.on('pageerror',lambda e: errors.append(str(e)))
  page.clock.set_fixed_time(1797616800000)
  page.goto(demo.as_uri())
  page.wait_for_function("typeof strideRouteProgramAt==='function'")
  page.add_script_tag(path=str(root/'pure-preview.js'))
  page.evaluate("""state=>{
   for(const dlg of document.querySelectorAll('dialog[open]'))dlg.close();
   document.documentElement.dataset.theme='green';
   const now=Date.now();
   d={...d,gym:'QA',theme:'green',birthDate:'1996-07-12',focus:'glutes',secondary:[],level:'regular',strideResistanceExperience:'familiar',
    strideGoalsConfirmed:true,strideGymConfirmed:true,stridePreferredWeekdays:[1,3,5],preferredFrequency:3,lastDuration:60,coachScreen:'none',
    history:[],health:[],photos:[],readiness:[],settings:{},active:null,strideOnce:null,strideBackupRecovery:null,strideSessionOrders:{}};
   profiles={current:'qa',items:{qa:{name:'Profil fictif',data:d}}};
   gyms={QA:{present:Object.keys(E).filter(k=>!k.startsWith('strideVid_')),absent:[]}};
   d.program=strideProgramDraft(8,3,undefined,now-3600000,'qa-adjust-origin');
   d.program.name='Renforcement des fessiers';const p=d.program;
   if(['short','started','active'].includes(state)){
    p.completed=13;
    for(let i=0;i<13;i++){
     const start=now-(40-i*3)*86400000,end=start+2700000;
     const log={k:'hip',kg:32,reps:10,feel:'normal',ts:start+100};
     const h={programId:p.id,sessionNumber:i+1,start,end,logs:[log],skips:[],progressionAdvanced:true};
     d.history.push(h);p.sessions.push({start,end,feedback:{difficulty:'normal'}});
    }
   }
   if(state==='active'){
    d.active={programId:p.id,sessionNumber:14,plan:['hip','leg'],i:0,s:1,start:now-1200000,rest:now+42000,
       logs:[{k:'hip',kg:42,reps:9,feel:'normal'}],prescription:{hip:{sets:3,reps:'8–12',rest:90}}};
    d.strideSessionOrders[strideRouteKey('program',p.id,13,60)]=['hip','leg'];
   }
   if(state==='custom')d.strideSessionOrders[strideRouteKey('program',p.id,0,60)]=['hip','leg'];
   if(state==='partial-only')d.history.push({programId:p.id,sessionNumber:1,start:now-120000,end:now-60000,partial:true,logs:[{k:'hip',kg:22,reps:8}]});
   d.stridePreferredWeekdays=['no-fourth-day','duration-only'].includes(state)?[1,3,5]:[1,3,5,0];
   window.qaSource={weeks:state==='short'?4:10,freq:state==='duration-only'?3:4,days:d.stridePreferredWeekdays.slice(),target:60};
   // Use a fake page shell, not a new product route. A proof hook exists only in this test file.
   document.body.innerHTML='<header><h1>Aperçu calculé (QA)</h1><button id="preview">Comparer les programmes</button><button id="cancel" hidden>Annuler</button></header><main id="qa-preview" hidden></main>';
   Object.assign(document.body.style,{background:'#192420',color:'#f5fbf7',padding:'12px'});
   const button=document.querySelector('#preview'),cancel=document.querySelector('#cancel'),out=document.querySelector('#qa-preview');
   button.onclick=()=>{
    const x=window.qaSource;
    const r=window.OneStrideAdjustmentQA.proof(d.program,x.weeks,x.freq,x.days,x.target,now);
    window.qaResult=r;window.OneStrideAdjustmentQA.render(r,out);
    out.hidden=false;cancel.hidden=false;
   };
   cancel.onclick=()=>{out.replaceChildren();out.hidden=true;cancel.hidden=true;button.focus();};
  }""",state)
  before=page.evaluate("""JSON.stringify([d,profiles,gyms,Object.entries(localStorage),Object.entries(sessionStorage)])""")
  # Write barriers are installed only after the synthetic fixture is in memory.
  page.evaluate("""()=>{
   window.qaWrites=[];
   const fail=name=>function(){qaWrites.push(name);throw new Error('Forbidden write '+name)};
   for(const k of ['setItem','removeItem','clear'])Storage.prototype[k]=fail('Storage.'+k);
   for(const k of ['add','put','delete','clear'])IDBObjectStore.prototype[k]=fail('IDB.'+k);
   save=fail('save');persistProfiles=fail('persistProfiles');confirmProgram=fail('confirmProgram');createProgram=fail('createProgram');
  }""")
  button=page.get_by_role('button',name='Comparer les programmes');button.tap()
  out=page.locator('#qa-preview');expect(out).to_be_visible()
  result=page.evaluate("window.qaResult")
  assert page.evaluate('qaWrites')==[] and errors==[],(state,result,errors)
  if state in ['cold','duration-only']:
   assert result['status']=='preview',result
   base,draft=result['before'],result['after']
   assert (base['weeks'],base['frequency'],base['steps'],base['days'])==(8,3,24,[1,3,5]),base
   assert len(base['entries'])==5
   if state=='cold':
    assert (draft['weeks'],draft['frequency'],draft['steps'],draft['days'])==(10,4,40,[1,3,5,0]),draft
    assert len(draft['entries'])==6 and any(e['kind']=='recovery' for e in draft['entries']),draft
   else:
    assert (draft['weeks'],draft['frequency'],draft['steps'],draft['days'])==(10,3,30,[1,3,5]),draft
    assert len(draft['entries'])==5,draft
   assert base['entries'][-2]['week']==draft['entries'][-2]['week']==5
   assert base['entries'][-2]['phase']!=draft['entries'][-2]['phase']
   assert all(e['planned']>0 and e['exercises'] for e in base['entries']+draft['entries'])
   assert any(a['key']=='hip' for e in draft['entries'] for a in e['exercises'])
   assert out.get_by_text('Aucun changement appliqué.',exact=False).count()==1
   assert page.get_by_role('button',name='Ajuster mon programme',exact=True).count()==0
  else:
   want={'short':'rewind','started':'cadence','active':'active','partial-only':'cadence','no-fourth-day':'days','custom':'personalised-order'}[state]
   assert result['status']=='hold' and result['code']==want,result
   assert 'before' not in result and 'after' not in result,result
   if state in ['started','active']:
    e=result['evidence']
    assert (e['current']['week'],e['naive']['week'])==(5,4),e
    assert (e['nextSafe']['index'],e['nextSafe']['week'],e['nextSafe']['position'])==(15,6,1),e
    assert (e['naiveAtNextSafe']['week'],e['naiveAtNextSafe']['position'])==(4,4),e
    assert e['validWeekdayCountInBlindProjection']==0 and len(e['orderKeys'])==int(state=='active'),e
  page.screenshot(path='/tmp/adjust-proof-'+state+'.png',full_page=True)
  page.get_by_role('button',name='Annuler',exact=True).tap()
  expect(out).to_be_hidden()
  assert page.evaluate("document.activeElement.id")=="preview"
  assert page.evaluate("""JSON.stringify([d,profiles,gyms,Object.entries(localStorage),Object.entries(sessionStorage)])""")==before,state
  assert page.evaluate('qaWrites')==[] and errors==[],(state,errors)
  print(state,json.dumps(result,ensure_ascii=False),flush=True)
  page.close()
 br.close()

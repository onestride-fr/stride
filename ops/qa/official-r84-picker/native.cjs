'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict'),{chromium}=require('playwright');
const root='/tmp/onestride-official-picker-stock',out='/tmp/onestride-official-picker-qa';
const mime={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml'};
const seed=()=>{
 window.OneStrideAssociationRequired=false;window.OneStridePilotEnabled=false;
 const gym='Salle fictive',start=Date.now()-600000,plan=['hip','leg','ham'],dose={sets:4,reps:'8–12',rest:75,minutes:10},prescription=Object.fromEntries(plan.map(k=>[k,{...dose}]));
 d={name:'Profil fictif',history:[],health:[],photos:[],settings:{},lastDuration:55,goal:95,theme:'green',powerCharacter:'male',focus:'glutes',level:'regular',birthDate:'1990-01-01',gym,strideGymConfirmed:true,strideGoalsConfirmed:true,coachScreen:'none',program:{id:'fixture',focus:'glutes',secondary:[],frequency:3,weeks:5,completed:0,total:15,started:start-86400000,sessions:[],changes:[],gym},active:{programId:'fixture',sessionNumber:1,plan,originalPlan:[...plan],prescription,originalPrescription:structuredClone(prescription),i:0,s:1,rest:Date.now()+85000,start,mins:55,plannedMinutes:55,gym,logs:[{k:'hip',setNumber:1,reps:10,kg:20,feel:'normal',status:'complete',date:start+300000,gym}],deferred:[],skips:[]}};
 profiles={current:'fixture',items:{fixture:{name:d.name,data:d}}};gyms={[gym]:{present:['hip','leg','ham','abduct','kick','cablekick','pec','row','lat','shoulder','glutebridge','dbpress','dbrow'],absent:[]}};gymQueue=[];
 localStorage.setItem(profileKey,JSON.stringify(profiles));localStorage.setItem(gymKey,JSON.stringify(gyms));show('train');
 return JSON.stringify(d.program);
};
const metrics=el=>{
 const box=e=>e.getBoundingClientRect();
 const rows=[...el.querySelectorAll('.stride-exercise-picker-row')],head=el.querySelector('.programheader'),lst=el.querySelector('.stride-end-bonus-list'),keep=el.querySelector('[data-end-bonus-keep]');
 return {n:rows.length,start:rows.length?Math.round(box(rows[0]).top-box(head).bottom):null,scroll:el.scrollHeight-el.clientHeight,footer:keep?Math.round(box(keep).bottom):null,
 align:lst?getComputedStyle(lst).alignContent:null,
 gaps:rows.slice(1).map((r,i)=>Math.round(box(r).top===box(rows[i]).top?0:box(r).top-box(rows[i]).bottom)),
 badges:rows.map(r=>{const e=r.querySelector('.stride-muscle-label');const c=getComputedStyle(e),range=document.createRange();range.selectNodeContents(e);
 return {text:e.textContent,chip:box(e).width,available:box(e.parentElement).width,contents:range.getBoundingClientRect().width,pad:parseFloat(c.paddingLeft)+parseFloat(c.paddingRight)+parseFloat(c.borderLeftWidth)+parseFloat(c.borderRightWidth),align:c.justifySelf,display:c.display};})};
};
(async()=>{
 for(const mode of ['stock','qa']){
 let files=0,miss=new Set;
 const server=http.createServer((q,s)=>{let item=new URL(q.url,'http://127.0.0.1').pathname;if(item.endsWith('/'))item+='index.html';if(item.includes('..'))return s.writeHead(400).end();let p=path.join(mode==='qa'&&item==='/stride-session-ui.css'?out:root,item);if(!fs.existsSync(p)||!fs.statSync(p).isFile()){miss.add(item);return s.writeHead(404).end();}files++;s.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(s)});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port+'/';
 const browser=await chromium.launch({args:['--no-sandbox']});
 try{
 for(const [w,h,theme] of [[320,568,'green'],[390,844,'opale'],[430,932,'green'],[844,390,'opale']]){
  const ctx=await browser.newContext({viewport:{width:w,height:h},isMobile:true,hasTouch:true,locale:'fr-FR',serviceWorkers:'block'});
  await ctx.route('**/*',r=>r.request().url().startsWith(base)&&!r.request().url().includes('connected-entry.bundle.mjs')?r.continue():r.abort());
  const pg=await ctx.newPage(),errors=[];pg.on('pageerror',e=>errors.push(String(e.message)));pg.on('dialog',d=>d.accept());
  await pg.goto(base,{waitUntil:'domcontentloaded'});
  const program=await pg.evaluate(seed);await pg.evaluate(t=>document.documentElement.dataset.theme=t,theme);
  const rest=pg.locator('.stride-rest-session-layout');await rest.waitFor({timeout:5000});
  console.log('REST_BUTTONS',mode,w,await rest.locator('.stride-rest-action-tiles>button').allTextContents());
  await rest.locator('.stride-rest-action-tiles>button').nth(1).tap();const rdlg=pg.locator('#strideRestInsert');
  await rdlg.waitFor({timeout:5000});const rm=await rdlg.evaluate(metrics);
  if(mode==='qa')for(const b of rm.badges){assert(b.align==='start');assert(b.chip<=b.available+.5);assert(b.chip<=b.contents+b.pad+1);}
  console.log('REST',mode,w,JSON.stringify(rm.badges));await pg.screenshot({path:out+'/'+mode+'-'+w+'-rest.png'});await rdlg.locator('button').first().tap();await rdlg.waitFor({state:'detached'});
  await pg.evaluate(()=>{const a=d.active;a.i=a.plan.length;a.s=0;a.rest=0;a.logs=a.plan.flatMap(k=>Array.from({length:4},(_,j)=>({k,setNumber:j+1,reps:10,kg:20,feel:'normal',status:'complete',date:Date.now(),gym:a.gym})));save();render();});
  const final=pg.locator('.routefinish.stride-final-layout');await final.waitFor({timeout:5000});
  const bonus=pg.locator('#strideEndBonusDialog');
  await final.getByRole('button',{name:'Ajouter des exos hors programme'}).tap();await bonus.locator('[data-end-bonus-group="glutes"]').tap();
  const nativeCount=await bonus.locator('[data-end-bonus-choice]').count();
  assert(nativeCount>=2,'not enough true glute candidates');
  await bonus.locator('[data-end-bonus-choice]').nth(0).check();await bonus.locator('[data-end-bonus-choice]').nth(1).check();
  await bonus.locator('[data-end-bonus-keep]').tap();await bonus.waitFor({state:'detached'});
  await final.getByRole('button',{name:'Continuer la séance'}).tap();
  assert.deepEqual(await pg.evaluate(()=>({n:d.active.plan.length,j:d.history.length,p:JSON.stringify(d.program)})),{n:5,j:0,p:program});
  for(const n of [0,1,2,5,6]){
   const native=await pg.evaluate(n=>{
    const a=d.active,gym=d.gym,start=Date.now(),dose={sets:4,reps:'10',rest:60,minutes:8};d.active={programId:'fixture',sessionNumber:1,plan:['hip'],originalPlan:['hip'],prescription:{hip:dose},originalPrescription:{hip:dose},i:1,s:0,rest:0,start,mins:55,gym,logs:Array.from({length:4},(_,j)=>({k:'hip',setNumber:j+1,reps:10,kg:20,feel:'normal',status:'complete',date:start,gym})),deferred:[],skips:[]};
    save();show('train');const original=strideBonusPlan;
    const keys=['abduct','kick','glutebridge','cablekick','dbpress','ham'];
    if(n===6){E.abduct[1]='Travail profond des fessiers, des adducteurs et de la sangle abdominale';E.kick[1]='LibelléTrèsLongSansEspaceVolontairementPourLaRecette';}
    strideBonusPlan=(a,group,preceding,wanted,outcome={})=>keys.slice(0,n).filter(k=>!wanted||wanted===k).map(k=>({k,sets:4,rest:60,reps:'10',minutes:8}));
    try{strideOpenBonusPicker(document.querySelector('.stride-final-tile-other'),'core');}finally{strideBonusPlan=original;}
    return strideBonusGroups.core;
   },n);
   await bonus.waitFor();const m=await bonus.evaluate(metrics);assert.equal(m.n,Math.min(n,5));
   if(!n)await bonus.locator('[data-end-bonus-empty]').waitFor();
   if(mode==='qa'&&n>0){
    assert.equal(m.align,'start');assert(m.start<45,JSON.stringify({w,n,m}));
    assert(m.gaps.every(x=>x>=-2&&x<=9),JSON.stringify({w,n,m}));
    if(n<=2)assert(m.footer<=h+2,JSON.stringify({w,n,m}));
    for(const b of m.badges){assert(b.align==='start');assert(b.chip<=b.available+.5);if(n!==6)assert(b.chip<=b.contents+b.pad+1);}
   }
   if(n===2||n===6)await pg.screenshot({path:out+'/'+mode+'-'+w+'-'+n+'.png'});
   console.log('GEOMETRY',mode,w,h,theme,n,JSON.stringify(m));
   await bonus.locator('[data-end-bonus-close]').first().tap();await bonus.waitFor({state:'detached'});
  }
  console.log('PASS',mode,w,h,nativeCount,'errs:',errors);
  await ctx.close();
 }
 }finally{await browser.close();server.close();console.log('HTTP',mode,files,[...miss].slice(0,40));}
 }
})().catch(e=>{console.error(e);process.exitCode=1;});

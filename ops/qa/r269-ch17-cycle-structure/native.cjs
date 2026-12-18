'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const root=process.argv[2], deps=path.join(root,'tools/node_modules'), {default:chromium}=require(path.join(deps,'@sparticuz/chromium/build/index.js')), puppeteer=require(path.join(deps,'puppeteer-core'));
const checksum=x=>crypto.createHash('sha256').update(x).digest('hex');
const app=i=>path.join(root,i?'candidate':'stock','demo2');
const expected=[0,1].map(i=>checksum(fs.readFileSync(path.join(app(i),'index.html'))));
const workers=[0,1].map(i=>fs.readFileSync(path.join(app(i),'sw.js'),'utf8'));
const keys=workers.map(w=>w.match(/const C='([^']+)'/)[1]);
assert.equal(expected[0],'c1847c59ceb805a35c49cf486daa70fa891bac6507084a435b7c99bb5828f0a8');
assert.notEqual(keys[0],keys[1]);assert.ok(keys.every((x,i)=>x.endsWith(expected[i].slice(0,16))));
const mime={'.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css','.webmanifest':'application/manifest+json'};
(async()=>{
let arm=0,cut=false,drops=0,browser;
const server=http.createServer((r,s)=>{
 if(cut){drops++;return r.socket.destroy();}
 const u=new URL(r.url,'http://127.0.0.1'), f=u.pathname==='/'?'/index.html':u.pathname;
 try{const b=fs.readFileSync(path.join(app(arm),f));s.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream','Cache-Control':'no-store'});s.end(b);}
 catch{s.writeHead(404,{'Cache-Control':'no-store'});s.end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
try{
 const home='http://127.0.0.1:'+server.address().port+'/';
 browser=await puppeteer.launch({executablePath:await chromium.executablePath(),headless:true,args:[...chromium.args.filter(a=>a!=='--single-process'),'--no-proxy-server','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1, EXCLUDE localhost']});
 const comparisons=[];
 for(const test of ['earned','plateau','mismatch']){
 const evidence=[];
 for(const build of [0,1]){
   arm=build;cut=false;const c=await browser.createBrowserContext(), p=await c.newPage(),errors=[];
   p.setDefaultTimeout(12000);await p.setViewport({width:390,height:844});p.on('pageerror',e=>errors.push(String(e)));p.on('dialog',d=>d.accept());
   await p.evaluateOnNewDocument(()=>{const D=Date;window.qaNow=Date.parse('2026-01-19T18:00:00Z');window.Date=class extends D{constructor(...a){super(...(a.length?a:[window.qaNow]));}static now(){return window.qaNow;}};});
   const nav=async offline=>{const before=drops,r=await p.goto(home,{waitUntil:'domcontentloaded'});assert.equal(checksum(await r.buffer()),expected[build]);if(offline){assert.equal(r.fromServiceWorker(),true);assert.ok(drops>before);}};
   await nav(false);await p.waitForFunction(async key=>(await navigator.serviceWorker.getRegistration())?.active?.state==='activated'&&navigator.serviceWorker.controller&&(await caches.keys()).includes(key),{},keys[build]);
   const fixture=await p.evaluate(test=>{
      const gym='QA',k='test-only', now=Date.now(),day=86400000;
      localStorage.setItem('onestride-goal-pilot:'+k,'on');
      d={gym,theme:'green',birthDate:'1994-07-01',strideGymConfirmed:true,strideGoalsConfirmed:true,
       lastDuration:60,focus:'upper',secondary:[],level:'regular',strideResistanceExperience:'familiar',
       preferredFrequency:3,stridePreferredWeekdays:[1,3,5],coachScreen:'none',history:[],health:[],photos:[],readiness:[],settings:{},active:null};
      profiles={current:k,items:{[k]:{name:'Fictif',data:d}}};gyms={QA:{present:Object.keys(E).filter(x=>!x.startsWith('strideVid_')),absent:[]}};
      localStorage.setItem(gymKey,JSON.stringify(gyms));
      const draft=strideProgramDraft(8,3,undefined,now-45*day,'prior-cycle');d.program=draft;
      const spec=coachPrescription(60,draft,now);
      const lead=spec.plan.find(k=>spec.details[k]?.doubleProgressionPriority)||spec.plan.find(k=>!isTimed(k)&&strideCompound(k));
      const dose=spec.details[lead], n=Number(String(dose?.reps).match(/^\d+/)?.[0]);
      if(!['press','row','leg','lat','ham','shoulder','hip'].includes(lead)||!n)throw Error('Missing comparable native lead or dose: '+lead);
      d.history=[10,8].map((days,i)=>{const end=now-days*day,start=end-30*60000;return {programId:draft.id,sessionNumber:draft.total-1+i,originalPlan:[lead],plan:[lead],
        start,end,gym,originalGym:gym,closureKind:'finished',feedback:{difficulty:'normal',fatigue:'low'},
        originalPrescription:{[lead]:{sets:dose.sets,reps:dose.reps,rest:dose.rest+(test==='mismatch'?15:0),
          ...(test==='plateau'&&i===1?{cycleTarget:{action:'reps',slot:1,target:n+1,kg:25}}:{})}},
        logs:Array.from({length:dose.sets},(_,j)=>({k:lead,gym,kg:25,reps:n,date:start+(j+1)*60000,status:'complete',feel:'easy',setNumber:j+1}))};
      });
      draft.completed=draft.total;d.strideReviewedCycleId=draft.id;save();show('home');programDialog();programSetup();
      return {lead,dose:{sets:dose.sets,reps:dose.reps,rest:dose.rest}};
   },test);
   const button=needle=>p.evaluate(text=>{const b=[...document.querySelectorAll('button')].find(x=>x.offsetWidth&&x.textContent.includes(text));if(!b)throw Error('Missing button: '+text);b.click()},needle);
   await button('Accepter mon programme');
   const transition=await p.evaluate(()=>({p:d.program.id,prev:d.programHistory.at(-1),entries:d.history.length}));
   assert.notEqual(transition.p,'prior-cycle');assert.equal(transition.prev.id,'prior-cycle');assert.equal(transition.entries,2);
   const state=()=>p.evaluate(()=>JSON.stringify([d.program,d.programHistory,d.history,d.active]));
   const guide=async()=>{
      await p.evaluate(()=>show('journey'));await button('Voir l’itinéraire de la séance');
      const dlg=await p.waitForSelector('#strideUpcomingSession[open]');
      const data=await dlg.evaluate(e=>({cue:e.querySelector('[data-stride-progression]')?.innerText??'',rows:[...e.querySelectorAll('.stride-route-preview-row .journey-step b')].map(x=>x.innerText)}));
      await dlg.evaluate(e=>e.close());return data;
   };
   const before=await state(), first=await guide();assert.equal(await state(),before);
   const pattern=test==='plateau'?/pas encore été atteint/:/Cycle précédent.*25 kg/;
   assert.equal(pattern.test(first.cue),build===1&&test!=='mismatch',JSON.stringify({test,build,first,fixture}));
   cut=true;await nav(true);assert.equal(await state(),before);
   assert.deepEqual(await guide(),first);assert.equal(await state(),before);
   await p.evaluate(()=>show('home'));await p.select('#duration','60');await button('C’est parti');
   await p.waitForFunction(()=>d.active||document.querySelector('[data-stride-ordinary-launch]'));
   if(!(await p.evaluate(()=>!!d.active)))await p.click('[data-stride-ordinary-launch]');
   const charge=await p.evaluate(lead=>{
      for(let i=0;i<8;i++){
        const a=d.active;if(a.plan[a.i]===lead){
          return {kg:document.getElementById('kg')?.value,reps:document.getElementById('reps')?.value};
        }
        const rest=document.querySelector('button[onclick="strideFinishExerciseRest(d.active)"]');
        if(rest){window.qaNow=Math.max(window.qaNow,a.rest||window.qaNow)+1000;rest.click();continue;}
        const timer=document.getElementById('strideCardioAction');
        if(!timer)throw Error('Missing native cardio control before first strength set');
        if(!a.cardioTimer?.end)timer.click();
        if(!a.cardioTimer?.end)throw Error('Native exercise timer did not start');
        window.qaNow=a.cardioTimer.end+1000;strideUpdateCardioAction();document.getElementById('strideCardioAction').click();
      }
      throw Error('Timed exercise did not reach first strength station');
   },fixture.lead);
   assert.ok(Number.isFinite(Number(charge.kg))&&Number.isFinite(Number(charge.reps)),JSON.stringify(charge));
   const active=await p.evaluate(()=>({plan:d.active.plan,state:d.active.plan.map(k=>[k,d.active.prescription[k]?.sets??null,d.active.prescription[k]?.reps??null,d.active.prescription[k]?.rest??null]),history:d.history.length,completed:d.program.completed}));
   assert.equal(active.history,2);assert.equal(active.completed,0);assert.ok(active.plan.includes(fixture.lead));
   const snapshot=await state();await nav(true);assert.equal(await state(),snapshot);
   const activeCue=await p.evaluate(lead=>strideProgressionCue(d.program,lead,d.active.prescription[lead]),fixture.lead);
   assert.doesNotMatch(activeCue,/Cycle précédent|pas encore été atteint/);
   assert.deepEqual(errors,[]);evidence.push({guide:first,active,activeCue,charge});await c.close();
 }
 assert.deepEqual(evidence[0].charge,evidence[1].charge);assert.deepEqual(evidence[0].active,evidence[1].active);assert.deepEqual(evidence[0].guide.rows,evidence[1].guide.rows);
 comparisons.push({test,stock:evidence[0].guide.cue,candidate:evidence[1].guide.cue,plan:evidence[1].active.plan,charge:evidence[1].charge});
 }
 console.log(JSON.stringify({version:await browser.version(),expected,keys,comparisons,drops,fixtures:'two seeded historical exposures; actual accept/guide/start/reload',writesDuringGuide:0},null,2));
}finally{await browser?.close();server.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});

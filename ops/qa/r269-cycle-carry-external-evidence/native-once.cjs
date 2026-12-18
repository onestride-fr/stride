'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const root=process.argv[2], deps=path.join(root,'tools/node_modules'), {default:chromium}=require(path.join(deps,'@sparticuz/chromium/build/index.js')), puppeteer=require(path.join(deps,'puppeteer-core'));
const checksum=x=>crypto.createHash('sha256').update(x).digest('hex');
const app=i=>path.join(root,i?'candidate':'stock','demo2');
const expected=[0,1].map(i=>checksum(fs.readFileSync(path.join(app(i),'index.html'))));
const workers=[0,1].map(i=>fs.readFileSync(path.join(app(i),'sw.js'),'utf8'));
const keys=workers.map(w=>w.match(/const C='([^']+)'/)[1]);
assert.equal(expected[0],'4cfadd3b412752510a2c11b6a0c45556a7699156258197f43a830f53a1fc60c0');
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
 for(const test of (process.env.QA_SCENARIOS ? process.env.QA_SCENARIOS.split(',') : ['no supplemental effort','recent same movement','recent other movement'])){
 const nextTime=Date.parse('2026-01-19T18:00:00Z');
 const evidence=[];
 for(const build of [0,1]){
   arm=build;cut=false;const c=await browser.createBrowserContext(), p=await c.newPage(),errors=[];
   p.setDefaultTimeout(12000);await p.setViewport({width:390,height:844});p.on('pageerror',e=>errors.push(String(e)));p.on('dialog',d=>d.accept());
   await p.evaluateOnNewDocument(()=>{const D=Date;window.qaNow=Date.parse('2026-01-05T18:00:00Z');window.Date=class extends D{constructor(...a){super(...(a.length?a:[window.qaNow]));}static now(){return window.qaNow;}};});
   const nav=async offline=>{const before=drops,r=await p.goto(home,{waitUntil:'domcontentloaded'});assert.equal(checksum(await r.buffer()),expected[build]);if(offline){assert.equal(r.fromServiceWorker(),true);assert.ok(drops>before);}};
   await nav(false);await p.waitForFunction(async key=>(await navigator.serviceWorker.getRegistration())?.active?.state==='activated'&&navigator.serviceWorker.controller&&(await caches.keys()).includes(key),{},keys[build]);
   await p.evaluate(()=>{
      const gym='QA',k='test-only';
      localStorage.setItem('onestride-goal-pilot:'+k,'on');
      d={gym,theme:'green',birthDate:'1994-07-01',strideGymConfirmed:true,strideGoalsConfirmed:true,
       lastDuration:60,focus:'upper',secondary:[],level:'regular',strideResistanceExperience:'familiar',
       preferredFrequency:1,stridePreferredWeekdays:[1],coachScreen:'none',history:[],health:[],photos:[],readiness:[],settings:{},active:null};
      profiles={current:k,items:{[k]:{name:'Fictif',data:d}}};
      const present=Object.keys(E).filter(x=>!x.startsWith('strideVid_'));
      gyms={QA:{present,absent:[]},QAB:{present,absent:[]}};
      localStorage.setItem(gymKey,JSON.stringify(gyms));
      const draft=strideProgramDraft(8,1,undefined,Date.now()-1900,'native-prev');
      // Deliberately shorten the fixture target; the app, UI and session
      // recording code are unmodified. No log or progression is pre-seeded.
      draft.total=2;d.program=draft;show('home');save();
   });
   const button=needle=>p.evaluate(text=>{const b=[...document.querySelectorAll('button')].find(x=>x.offsetWidth&&x.textContent.includes(text));if(!b)throw Error('Missing button: '+text+'; actual '+[...document.querySelectorAll('button')].filter(x=>x.offsetWidth).map(x=>x.textContent).join('|').slice(0,2000));b.click()},needle);
   const started=async()=>{
      await p.evaluate(()=>show('home'));await p.select('#duration','60');await button('C’est parti');
      await p.waitForFunction(()=>d.active||document.querySelector('[data-stride-ordinary-launch]'));
      if(!(await p.evaluate(()=>!!d.active)))await p.click('[data-stride-ordinary-launch]');
      return p.evaluate(()=>({id:d.active.programId,plan:d.active.plan,
       before:d.active.plan.map(k=>[k,d.active.prescription[k]?.sets??null,d.active.prescription[k]?.reps??null,d.active.prescription[k]?.rest??null])}));
   };
   const end=async(kgPress=25)=>{
      const work=await p.evaluate(kgPress=>{
        let completedStrength=0,rests=0, first=null;
        const click=e=>{if(!e||e.disabled||!e.offsetWidth)throw Error('Native control unavailable');e.click()};
        for(let i=0;i<150;i++){
          const a=d.active;if(a.i>=a.plan.length)break;
          const rest=document.querySelector('button[onclick="strideFinishExerciseRest(d.active)"]');
          if(rest){rests++;click(rest);window.qaNow+=1550;continue;}
          const timer=document.getElementById('strideCardioAction');
          if(timer){
            if(!a.cardioTimer?.end)click(timer);
            if(!a.cardioTimer?.end)throw Error('Native cardio timer did not start');
            window.qaNow=a.cardioTimer.end+1000;strideUpdateCardioAction();click(document.getElementById('strideCardioAction'));continue;
          }
          const k=a.plan[a.i],nums=String(a.prescription[k]?.reps||'').match(/\d+/g)?.map(Number);
          const kg=document.getElementById('kg'),rep=document.getElementById('reps');
          if(!first)first={k,kg:kg.value,reps:rep.value};
          kg.value=k==='press'?String(kgPress):'25';rep.value=String(nums?.[0]??10);
          const feel=document.getElementById('feel');if(feel&&[...feel.options].some(o=>o.value==='easy'))feel.value='easy';
          window.qaNow+=4000;click(document.getElementById('strideWorkSetAction'));completedStrength++;
        }
        if(d.active.i<d.active.plan.length||!completedStrength||!rests)throw Error('Missing native strength/rest path');
        window.qaNow+=1500;
        click(document.querySelector('button[onclick="finish()"]'));
        return {completedStrength,rests,first};
      },kgPress);
      await p.select('#fd','easy');await p.select('#ff','low');await button('Enregistrer mon bilan');
      await p.waitForFunction(()=>!d.active);
      return work;
   };
   const guide=async()=>{
      await p.evaluate(()=>show('journey'));await button('Voir l’itinéraire de la séance');
      const dlg=await p.waitForSelector('#strideUpcomingSession[open]');
      const data=await dlg.evaluate(e=>({cue:e.querySelector('[data-stride-progression]')?.innerText??'',rows:[...e.querySelectorAll('.stride-route-preview-row .journey-step b')].map(x=>x.innerText)}));
      await dlg.evaluate(e=>e.close());return data;
   };
   const old=[];
   for(let i=0;i<2;i++){
      await p.evaluate(i=>window.qaNow=Date.parse('2026-01-05T18:00:00Z')+i*7*86400000,i);
      const ready=await started();assert.equal(ready.id,'native-prev');
      const work=await end(test==='different weights'&&i===1?27.5:25);
      const entry=await p.evaluate(i=>{
       const h=d.history.find(x=>x.programId==='native-prev'&&x.sessionNumber===i+1);
       return {count:d.program.completed,total:d.history.length,h};
      },i);
      assert.equal(entry.count,i+1);assert.equal(entry.total,i+1);
      assert.ok(entry.h?.start<entry.h?.end&&entry.h.closureKind==='finished');
      old.push({work,ready,h:entry.h});
   }
   await p.evaluate((test,nextTime)=>{
      window.qaNow=nextTime;
      if(test==='different venue'){d.gym='QAB';save();}
      show('home');programDialog();programReview();
   },test,nextTime);
   let once=null;
   if(test!=='no supplemental effort'){
     await p.evaluate(t=>{window.qaNow=t-2*86400000;document.querySelectorAll('dialog[open]').forEach(x=>x.close());show('home');},nextTime);
     await button('Objectifs');
     await button('Demander une séance ponctuelle');
     await p.select('#onceFocus',test==='recent same movement'?'chest':'legs');
     await p.click('#strideOnceDialog button[onclick^="strideSaveOnce"]');
     await button('C’est parti');
     await p.waitForFunction(()=>d.active?.once);
     const work=await end(32);
     once=await p.evaluate(()=>({h:d.history.find(x=>x.once),programme:d.program.completed}));
     assert.equal(once.programme,2);assert.equal(once.h.closureKind,'finished');
     assert.equal(once.h.logs.some(z=>z.k==='press'&&z.kg===32&&z.reps>0),test==='recent same movement',JSON.stringify(once));
     await p.click('button[onclick="strideReturnFromOnce()"]');
     await p.evaluate(t=>{window.qaNow=t;show('home');programDialog();programReview();},nextTime);
   }
   const historicalCount=test==='no supplemental effort'?2:3;
   const original=await p.evaluate(()=>JSON.stringify(d.history));
   await button('Actualiser ou confirmer mes objectifs');
   await button('Valider mes objectifs et voir le prochain programme');
   if(!(await p.evaluate(()=>[...document.querySelectorAll('button')].some(b=>b.offsetWidth&&b.textContent.includes('Accepter mon programme'))))){
     await p.evaluate(()=>{programDialog();programSetup()});
   }
   await button('Accepter mon programme');
   const transition=await p.evaluate(()=>({p:d.program.id,prev:d.programHistory.at(-1),entries:d.history.length}));
   assert.notEqual(transition.p,'native-prev');assert.equal(transition.prev.id,'native-prev');assert.equal(transition.prev.completed,2);assert.equal(transition.entries,historicalCount);
   assert.equal(await p.evaluate(()=>JSON.stringify(d.history)),original);
   const state=()=>p.evaluate(()=>JSON.stringify([d.program,d.programHistory,d.history,d.active]));
   const before=await state(), first=await guide();assert.equal(await state(),before);
   const pattern=/Cycle précédent, même type d’appareil, même salle et même dose/;
   assert.equal(pattern.test(first.cue),build===1&&test!=='recent same movement',JSON.stringify({test,build,first}));
   if(pattern.test(first.cue))assert.match(first.cue,/: 25 kg/);
   cut=true;await nav(true);await p.evaluate(t=>window.qaNow=t,nextTime);assert.equal(await state(),before);
   assert.deepEqual(await guide(),first);assert.equal(await state(),before);
   const ready=await started();assert.equal(ready.id,transition.p);
   assert.equal(await p.evaluate(()=>JSON.stringify(d.history)),original);
   const snapshot=await state(), tick=await p.evaluate(()=>Date.now());await nav(true);await p.evaluate(t=>window.qaNow=t,tick);assert.equal(await state(),snapshot);
   await p.evaluate(()=>show('train'));
   const work=await end();
   const after=await p.evaluate(()=>({history:d.history,program:d.program,active:d.active}));
   assert.equal(after.history.length,historicalCount+1);assert.equal(after.program.completed,1);assert.ok(!after.active);
   assert.equal(JSON.stringify(after.history.filter(h=>h.programId!==transition.p)),original);
   assert.equal(after.history.filter(h=>h.programId===transition.p).length,1);
   const done=await state();await nav(true);assert.equal(await state(),done);
   assert.deepEqual(errors,[]);
   evidence.push({guide:first,ready,work,previous:old.map(x=>({plan:x.ready.plan,dose:x.h.originalPrescription?.press,sets:x.h.logs.filter(z=>z.k==='press').map(z=>[z.kg,z.reps]),rests:x.work.rests})),history:after.history.length,once:once?{focus:once.h.once.focus,logs:once.h.logs.map(z=>[z.k,z.kg,z.reps]),programme:once.programme}:null});
   await c.close();
 }
 assert.deepEqual(evidence[0].ready,evidence[1].ready);assert.deepEqual(evidence[0].guide.rows,evidence[1].guide.rows);
 assert.deepEqual(evidence[0].work,evidence[1].work);
 comparisons.push({test,stock:evidence[0].guide.cue,candidate:evidence[1].guide.cue,previous:evidence[1].previous,completed:evidence[1].work,history:evidence[1].history,once:evidence[1].once});
 }
 console.log(JSON.stringify({version:await browser.version(),expected,keys,comparisons,drops,fixtures:'shortened old-cycle target; all program logs native, actual objectives review and program accept; one-off created in Objectifs and closed using ordinary UI',writesDuringGuide:0},null,2));
}finally{await browser?.close();server.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});

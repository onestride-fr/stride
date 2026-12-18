'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const root=process.argv[2],app=path.join(root,'stock/demo2'),deps=path.join(root,'tools/node_modules'),{default:chromium}=require(path.join(deps,'@sparticuz/chromium/build/index.js')),puppeteer=require(path.join(deps,'puppeteer-core'));
const checksum=x=>crypto.createHash('sha256').update(x).digest('hex');
const hash='c1847c59ceb805a35c49cf486daa70fa891bac6507084a435b7c99bb5828f0a8', sw='29d5de5a8b2f5711bd51415e40c62ee547c0e7be099c34b031d7c9045fc82b51';
assert.equal(checksum(fs.readFileSync(path.join(app,'index.html'))),hash);assert.equal(checksum(fs.readFileSync(path.join(app,'sw.js'))),sw);
const cache='stride-demo-current-v1.0.216-r269-catalogue-5-c1847c59ceb805a3';
const mime={'.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css','.webmanifest':'application/manifest+json'};
(async()=>{
let cut=false,drops=0,browser;
const server=http.createServer((r,s)=>{
 if(cut){drops++;return r.socket.destroy();}
 const u=new URL(r.url,'http://127.0.0.1'), f=u.pathname==='/'?'/index.html':u.pathname;
 try{const b=fs.readFileSync(path.join(app,f));s.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream','Cache-Control':'no-store'});s.end(b);}
 catch{s.writeHead(404,{'Cache-Control':'no-store'});s.end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
try{
 const home='http://127.0.0.1:'+server.address().port+'/';
 browser=await puppeteer.launch({executablePath:await chromium.executablePath(),headless:true,args:[...chromium.args.filter(a=>a!=='--single-process'),'--no-proxy-server','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1, EXCLUDE localhost']});
 const result=[];
 for(const test of ['online future','offline future','online current','offline current','offline inventory unchanged','offline pain']){
    const c=await browser.createBrowserContext(), p=await c.newPage(), q=await c.newPage(), errors=[];
    const setup=async page=>{page.setDefaultTimeout(11000);await page.setViewport({width:390,height:844});page.on('pageerror',e=>errors.push(String(e)));page.on('dialog',d=>d.accept());
      await page.evaluateOnNewDocument(()=>{const D=Date;window.qaNow=Date.parse('2026-01-05T18:00:00Z');window.Date=class extends D{constructor(...a){super(...(a.length?a:[window.qaNow]));}static now(){return window.qaNow;}};});};
    await setup(p);await setup(q);
    cut=false;
    const nav=async(that,offline)=>{const before=drops,r=await that.goto(home,{waitUntil:'domcontentloaded'});assert.equal(checksum(await r.buffer()),hash);if(offline){assert.equal(r.fromServiceWorker(),true);assert.ok(drops>before);}};
    await nav(p,false);
    await p.waitForFunction(async key=>(await navigator.serviceWorker.getRegistration())?.active?.state==='activated'&&navigator.serviceWorker.controller&&(await caches.keys()).includes(key),{},cache);
    await p.evaluate(()=>{
      const k='test-only',gym='QA';
      localStorage.setItem('onestride-goal-pilot:'+k,'on');
      d={gym,theme:'green',birthDate:'1994-07-01',strideGymConfirmed:true,strideGoalsConfirmed:true,
          lastDuration:60,focus:'balanced',secondary:[],level:'regular',strideResistanceExperience:'familiar',
          preferredFrequency:4,stridePreferredWeekdays:[1,2,4,6],coachScreen:'none',history:[],health:[],photos:[],readiness:[],settings:{},active:null};
      profiles={current:k,items:{[k]:{name:'Fictif',data:d}}};
      gyms={QA:{present:[...Object.keys(E).filter(x=>!x.startsWith('strideVid_')),...equipmentCatalog.map(([k])=>'eq_'+k)],absent:[]}};
      localStorage.setItem(gymKey,JSON.stringify(gyms));d.program=strideProgramDraft(8,4,undefined,Date.now()-1900,'inv-native');
      show('home');save();
    });
    const button=(page,needle)=>page.evaluate(text=>{const b=[...document.querySelectorAll('button')].find(x=>x.offsetWidth&&x.textContent.includes(text));if(!b)throw Error('Missing button: '+text+'; actual '+[...document.querySelectorAll('button')].filter(x=>x.offsetWidth).map(x=>x.textContent).join('|').slice(0,2000));b.click()},needle);
    await p.select('#duration','60');await button(p,'C’est parti');
    await p.waitForFunction(()=>d.active||document.querySelector('[data-stride-ordinary-launch]'));
    if(!(await p.evaluate(()=>!!d.active)))await p.click('[data-stride-ordinary-launch]');
    const work=await p.evaluate(()=>{
      const a=d.active;
      const timer=document.getElementById('strideCardioAction');
      if(!timer)throw Error('Expected native cardio lead');
      timer.click();window.qaNow=a.cardioTimer.end+1000;strideUpdateCardioAction();document.getElementById('strideCardioAction').click();
      const rest=document.querySelector('button[onclick="strideFinishExerciseRest(d.active)"]');if(rest)rest.click();
      const current=a.plan[a.i];
      if(isTimed(current)||!document.getElementById('strideWorkSetAction'))throw Error('Missing native strength lead');
      document.getElementById('kg').value='25';document.getElementById('reps').value='10';window.qaNow+=2000;
      document.getElementById('strideWorkSetAction').click();
      const order=a.plan.slice(a.i),cur=order[0];
      const dep=k=>equipmentDeps[k]?.length?'eq_'+equipmentDeps[k][0]:k;
      const future=order.find((k,i)=>i>0&&dep(k)!==dep(cur)&&!isTimed(k));
      if(!future)throw Error('No future separate machine');
      return {cur,future,currentInventory:dep(cur),futureInventory:dep(future),at:Date.now()};
    });
    const trace=()=>p.evaluate(({cur,future})=>{
      const a=d.active, safe=Object.fromEntries([cur,future].map(k=>[k,safeAvailable(k)]));
      return {safe,inventory:gyms[gymName()]?.absent||null,plan:a.plan,step:[a.i,a.s],completed:d.program.completed,
       capture:JSON.stringify(a.prescription),logs:a.logs,history:d.history.length,partial:!!a.partial,stop:a.stoppedAt??null,
       skips:a.skipEvents||[],medical:strideInterruptedForHealth(a)||strideHasDurableReview(a),readiness:readinessState().level};
    },work);
    const original=await trace();assert.ok(original.logs.length>=2);assert.equal(original.partial,false);
    let picker=null;
    if(/current|future/.test(test)){
      await nav(q,false);await q.evaluate(t=>{window.qaNow=t;show('home')},work.at);
      const menu=await q.waitForSelector('button[onclick="routeMenu()"]',{visible:true});await menu.click();
      await button(q,'Inventaire des équipements');
      const target=test.endsWith('future')?work.futureInventory:work.currentInventory;
      const found=await q.evaluate(target=>{
        const el=[...document.querySelectorAll('#inventorydialog select')].find(e=>e.getAttribute('onchange')?.includes("'"+target+"'"));
        if(!el)return null;
        el.id='qa-selected-machine';return {label:el.parentElement.querySelector('b')?.textContent,value:el.value};
      },target);
      if(!found){const data=await q.evaluate(()=>({open:[...document.querySelectorAll('dialog[open]')].map(e=>[e.id,e.querySelector('h2')?.textContent]),selects:[...document.querySelectorAll('#inventorydialog select')].slice(0,200).map(e=>[e.getAttribute('onchange'),e.parentElement.querySelector('b')?.textContent]).filter(x=>/pec|press|row|vélo/i.test(x.join(' '))),gym:gymName()}));throw Error('Native inventory absent for '+target+' on '+JSON.stringify({work,data}));}
      await q.select('#qa-selected-machine','absent');
      picker=await q.evaluate(target=>({target,value:document.getElementById('qa-selected-machine').value,queued:JSON.parse(localStorage.getItem(queueKey)||'[]').some(x=>x.name==='QA'&&x.k===target&&x.status==='absent'),local:JSON.parse(localStorage.getItem(gymKey)||'{}').QA?.absent.includes(target)}),target);
      assert.equal(picker.value,'absent');assert.equal(picker.queued,true);assert.equal(picker.local,true);
      await button(q,'Terminé');
    }
    const beforeReload=await trace();assert.equal(beforeReload.partial,false);
    const offline=test.startsWith('offline');cut=offline;
    await nav(p,offline);await p.evaluate(t=>window.qaNow=t,work.at);
    const reopened=await trace();
    if(/current|future/.test(test)){
      assert.equal(reopened.safe[test.endsWith('future')?work.future:work.cur],false);
      assert.equal(reopened.safe[test.endsWith('future')?work.cur:work.future],true);
    }
    await p.evaluate(()=>show('journey'));await button(p,'Reprendre ma séance');
    let final=await trace();
    if(test==='offline pain'){
      await p.evaluate(()=>{
        const rest=document.querySelector('button[onclick="strideFinishExerciseRest(d.active)"]');
        if(rest)rest.click();
      });
      const pass=await p.waitForSelector('button[onclick="strideOpenExerciseOptions()"]',{visible:true});await pass.click();
      await button(p,'Douleur ou inconfort');final=await trace();
    }
    for(const k of ['plan','capture','history','completed','logs']) assert.deepEqual(final[k],original[k],test+' changed '+k);
    const wasRestricted=/current|future/.test(test);
    assert.equal(final.partial,wasRestricted||test==='offline pain',test);
    assert.equal(final.medical,test==='offline pain',test);
    assert.equal(final.skips.at(-1)?.reason??null,wasRestricted?'restriction':test==='offline pain'?'pain':null,test);
    if(wasRestricted)assert.equal(final.skips.at(-1).k,work.cur,test);
    assert.deepEqual(errors,[]);
    const compact=x=>{const {capture,...y}=x;return y};
    result.push({test,work,picker,beforeReload:compact(beforeReload),reopened:compact(reopened),final:compact(final)});
    await c.close();
 }
 console.log(JSON.stringify({version:await browser.version(),hash,sw,drops,result},null,2));
}finally{await browser?.close();server.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});

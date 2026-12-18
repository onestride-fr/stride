const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const [dist,deps]=process.argv.slice(2),{default:chromium}=require(path.join(deps,'@sparticuz/chromium/build/index.js')),pw=require(path.join(deps,'puppeteer-core'));
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const html='c1847c59ceb805a35c49cf486daa70fa891bac6507084a435b7c99bb5828f0a8',sw='29d5de5a8b2f5711bd51415e40c62ee547c0e7be099c34b031d7c9045fc82b51';
assert.equal(sha(fs.readFileSync(path.join(dist,'index.html'))),html);assert.equal(sha(fs.readFileSync(path.join(dist,'sw.js'))),sw);
let cut=false,drops=0;const m={'.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css'};
const s=http.createServer((r,w)=>{if(cut){drops++;return r.socket.destroy()}const q=new URL(r.url,'http://127.0.0.1').pathname,f=path.join(dist,q==='/'?'index.html':q);try{const b=fs.readFileSync(f);w.writeHead(200,{'Content-Type':m[path.extname(f)]||'application/octet-stream'});w.end(b)}catch{w.writeHead(404);w.end()}});
(async()=>{
 await new Promise(r=>s.listen(0,'127.0.0.1',r));const home='http://127.0.0.1:'+s.address().port+'/';
 const b=await pw.launch({executablePath:await chromium.executablePath(),headless:true,args:[...chromium.args.filter(a=>a!=='--single-process'),'--no-proxy-server','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']});
 const results=[];
 try{for(const freq of [3,7]){cut=false;const c=await b.createBrowserContext(),p=await c.newPage();p.setDefaultTimeout(7500); await p.setViewport({width:390,height:844});await p.emulateTimezone('Europe/Paris'); await p.goto(home,{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>navigator.serviceWorker.controller);
 await p.evaluate(freq=>{
 const k='qa-calendar',gym='QA',stamp=Date.parse('2026-10-25T02:25:00+02:00'),stamp2=Date.parse('2026-10-25T02:25:00+01:00');
 const d0={gym,theme:'green',birthDate:'1994-01-01',level:'regular',focus:'balanced',secondary:[],strideGymConfirmed:true,strideGoalsConfirmed:true,
 program:{id:'qa-lot',focus:'balanced',name:'Calendrier fictif',weeks:3,total:freq*3,frequency:freq,completed:freq+2,method:'full',gym,started:stamp,sessions:[],partialSessions:[],changes:[],...(freq===3?{}:{strideWeekdays:[1,2,3,4,5,6,0]})},
 history:[{start:stamp-2000,end:stamp,programId:'qa-lot',sessionNumber:freq+1,sessionName:'Avant changement heure',gym,status:'done',plan:['press'],logs:[{k:'press',sets:1,reps:10,kg:25}]},{start:stamp2-2000,end:stamp2,programId:'qa-lot',sessionNumber:freq+2,sessionName:'Après changement heure',gym,status:'done',plan:['press'],logs:[{k:'press',sets:1,reps:10,kg:27}] }],
 active:{start:stamp2+3000,plan:['press'],originalPlan:['press'],i:0,s:0,mins:45,programId:'qa-lot',sessionNumber:freq+3,sessionName:'En cours',gym,logs:[],skips:[]},health:[],photos:[],readiness:[],settings:{}};
 profiles={current:k,items:{[k]:{name:'Fictif',data:d0}}};d=d0;save();show('home');
 },freq);
 const snap=()=>p.evaluate(()=>JSON.stringify([d.program,d.history,d.active]));
 const before=await snap(),open=async()=>{await p.evaluate(()=>{const links=[...document.querySelectorAll('button,a')];const x=links.find(e=>e.getAttribute('onclick')==="show('journey')"&&e.getClientRects().length);if(!x)throw Error('Parcours entry unavailable');x.click();});await p.waitForSelector('[data-stride-journey-week-rows]');};
 const info=()=>p.evaluate(()=>({selection:+document.querySelector('.os-par-week').dataset.parSelected,rows:[...document.querySelectorAll('[data-par-slot]')].map(e=>({i:+e.dataset.parSlot,hidden:e.hidden,record:e.dataset.parRecord??null,text:e.textContent})),rest:[...document.querySelectorAll('[data-stride-journey-week-rows]>*')].filter(e=>e.textContent.trim()==='Repos').length}));
 await open();const current=await info();assert.equal(current.selection,1);assert.equal(current.rows.length,freq);assert.deepEqual(current.rows.slice(0,2).map(x=>x.record),['0','1']);assert.match(current.rows[2].text,/Séance en cours/);
 const backTests=[];
 for(const n of [0,1]){
  await p.click('[data-par-record="'+n+'"]');
  await p.waitForSelector('#sessionpage .sessionback',{visible:true});
  assert.match(await p.$eval('#sessionpage .sessionback',x=>x.textContent),/Parcours · semaine 2/);
  const title=await p.$eval('#sessionpage',x=>x.innerText);
  await p.click('#sessionpage .sessionback');
  await p.waitForSelector('[data-stride-journey-week-rows]');
  assert.equal((await info()).selection,1);
  assert.equal(await p.evaluate(()=>document.activeElement?.dataset.parRecord),String(n));
  backTests.push({n,returnedWeek:2,focusedRecord:n});
 }
 await p.click('[data-par-week="2"]');const future=await info();assert.equal(future.selection,2);assert.equal(future.rows.length,freq);assert.equal(future.rows[0].i,2*freq);assert.equal(future.rest,0);await p.click('[data-par-week="0"]');const previous=await info();assert.equal(previous.rows[0].i,0);
 assert.equal(await snap(),before);
 cut=true;const res=await p.reload({waitUntil:'domcontentloaded'});assert.equal(res.fromServiceWorker(),true);assert.equal(sha(await res.buffer()),html);await open();const offline=await info();assert.deepEqual(offline.rows,current.rows);assert.equal(await snap(),before);
 results.push({freq,current,future,previous,offline,backTests});await c.close();}
 console.log(JSON.stringify({version:await b.version(),html,sw,drops,results},null,2));}finally{await b.close();s.close();}
})().catch(e=>{console.error(e);s.close();process.exitCode=1;});

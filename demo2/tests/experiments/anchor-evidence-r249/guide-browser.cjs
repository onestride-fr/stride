'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const root=path.resolve(process.argv[2]),dir=__dirname,read=x=>fs.readFileSync(path.join(dir,x),'utf8');
const candidate=fs.readFileSync(path.join(root,'index.html'),'utf8');
assert(candidate.includes('content="1.0.196"'));
const script='(()=>{const a={exports:{}};((module)=>{'+read('anchor.cjs')+'})(a);const b={exports:{}};'+
 '((module,require)=>{'+read('native-anchor-evidence.cjs')+'})(b,()=>a.exports);window.strideAnchorEvidence=b.exports;'+read('guide-hook.js')+'})();';
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.svg':'image/svg+xml'};
(async()=>{
 const srv=http.createServer((q,s)=>{let u=new URL(q.url,'http://127.0.0.1'),n=u.pathname;if(n==='/'){s.setHeader('content-type','text/html');return s.end(candidate.replace('</body>','<script src="/anchor-proof-only.js"></script></body>'))}
 if(n==='/anchor-proof-only.js'){s.setHeader('content-type','text/javascript');return s.end(script)}
 const f=path.resolve(root,'.'+n);if(!f.startsWith(root+'/')||!fs.existsSync(f)||!fs.statSync(f).isFile()){s.writeHead(404);return s.end()}
 s.setHeader('content-type',mime[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(s)});
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+srv.address().port+'/';
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--no-sandbox']});
 try{
 for(const name of ['valid','old','venue','station','hard','pain','future-log','partial','assistance','replaced','receipt-duplicate']){
  const ctx=await browser.newContext({serviceWorkers:'block',viewport:{width:390,height:844}});
  await ctx.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  const pg=await ctx.newPage(),data=JSON.parse(read('fixture.json'));
  await pg.clock.setFixedTime(data.at);
  await pg.goto(base,{waitUntil:'domcontentloaded'});
  const expected=await pg.evaluate(({data:{d:x,g},name})=>{
    d=x;d.history=[];d.strideGoalsConfirmed=true;gyms={[x.gym]:g};
    profiles={current:'qa-double-progression',items:{'qa-double-progression':{name:'Profil fictif',data:d}}};
    const p=d.program, venue=gymName(),at=Date.now(), k='row';
    p.focus='balanced';d.level='regular';p.secondary=[];
    const preview=strideRouteProgramAt(p,p.completed,45),dose=preview.details[k];
    if(!dose||!/^\d+[–-]\d+$/.test(dose.reps))throw Error(JSON.stringify(preview));
    const [lo]=dose.reps.split(/[–-]/).map(Number),receipts=[];
    for(let i=3;i>=1;i--){
     const recent=i===1,end=at-i*7*86400000,start=end-40*60000,where=name==='venue'&&recent?'Other':venue,number=p.completed-i+1;
     const h={programId:p.id,gym:where,sessionNumber:number,start,end,
      closureKind:'finished',originalPrescription:{[k]:dose},feedback:{difficulty:name==='hard'&&i<3?'hard':'normal',stopReason:name==='pain'&&recent?'pain':null},
      logs:Array.from({length:dose.sets},(_,j)=>({k,gym:where,date:name==='future-log'&&recent&&j===0?at+1:start+(j+1)*60000,
        status:'complete',setNumber:j+1,kg:35,reps:lo,feel:name==='hard'&&i<3?'hard':'normal'}))};
     if(recent&&name==='partial')h.partial=true;
     if(recent&&name==='assistance')h.logs[0].loadKind='assistance';
     if(recent&&name==='replaced')h.skipEvents=[{k,replacement:'lowrow'}];
     d.history.push(h);
     if(name!=='old'||!recent){const r={ref:window.strideAnchorEvidence.ref(h),key:k,venue:where,
      station:name==='station'&&recent?'B':'A',restSeconds:dose.rest,techniqueOk:true,loadKind:'external'};
      receipts.push(r);if(recent&&name==='receipt-duplicate')receipts.push({...r});
     }
    }
    window.strideQaOnlyComparable={exercise:k,venue,currentStation:'A',experience:'regular',receipts};
    show('journey');
    return {history:JSON.stringify(d.history),dose};
  },{data,name});
  await pg.locator('button[onclick="strideUpcomingSession()"]').click();
  await pg.locator('#strideUpcomingSession[open]').waitFor();
  await pg.locator('#strideUpcomingSession[open]').evaluate(x=>x.close());
  await pg.evaluate("show('home')");
  await pg.getByRole('button',{name:'C’est parti',exact:false}).first().click();
  if(!await pg.evaluate('!!d.active')&&name==='pain'){
   assert.equal(await pg.evaluate('JSON.stringify(d.history)'),expected.history);
   console.log(name,'stock health guard blocks start');await ctx.close();continue;
  }
  await pg.waitForFunction('!!d.active',{},{timeout:8000});
  await pg.evaluate(()=>{d.active.i=d.active.plan.indexOf('row');if(d.active.i<0)throw Error('row absent');show('train')});
  const active=await pg.evaluate('JSON.stringify(d.active)');
  await pg.locator('button[onclick="strideOpenMovementGuide()"]').click();
  const loc=pg.locator('[data-qa-double]'), seen=await loc.count()?await loc.getAttribute('data-qa-double'):null;
  assert.equal(seen,({valid:'one_more_rep_same_load',hard:'recover_review'}[name]||null),name);
  assert.equal(await pg.evaluate('JSON.stringify(d.active)'),active,name);
  assert.equal(await pg.evaluate('JSON.stringify(d.history)'),expected.history,name);
  const observed=await pg.evaluate('d.active.prescription.row');
  for(const key of ['sets','reps','rest'])assert.equal(observed[key],expected.dose[key],name+':'+key);
  console.log(name,seen,'unchanged active/history and preview dose');await ctx.close();
 }
 }finally{await browser.close();srv.close();}
})().catch(err=>{console.error(err);process.exit(1)});

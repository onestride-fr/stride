'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
module.exports=async function test({ctx,p,q,retained,lost,raw,rows,record,switchTo,navigate,hash}){
 await switchTo(q,12);
 async function ready(tab){
  await tab.waitForSelector('section');
  assert.equal(await tab.locator('input').count(),2);
  assert(await tab.locator('#save').isDisabled());
  assert.deepEqual(await rows(tab),retained);
  assert.equal(await raw(tab),lost);
 }
 await ready(q);
 const report=await q.evaluate(async()=>Diff.compare(legacy(),await archive()));
 const summary=report.sessions.map(({profile,session,state,issues,versions})=>({profile,session,state,issues,versions:versions.length}));
 record({summary});
 const missing=summary.filter(g=>g.state==='Absente de la source');
 assert.deepEqual(missing.map(g=>[g.profile,g.session[1]]).sort(),[['neighbor','parallel-neighbor'],['test','parallel-test']]);
 const active=report.sessions.find(g=>g.issues.includes('SEANCE_ACTIVE'));
 assert(active.issues.includes('CONFLIT'));
 const moved=active.versions.find(v=>v.origins.includes('fichier 3'));
 assert.deepEqual(moved.origins,['fichier 3','fichier 4']);
 assert.deepEqual(moved.value,JSON.parse(JSON.parse(retained[2].backup).payload).profiles.items.test.data.active);
 assert(!active.issues.includes('INDICES_REFUSES'));
 const choose=tab=>tab.locator('section').filter({hasText:'parallel-test'}).locator('input').check();
 await choose(q);
 const session=await ctx.newCDPSession(q);
 const crashed=q.waitForEvent('crash',{timeout:10000});
 session.send('Page.crash').catch(()=>{});
 await crashed;
 const page=await ctx.newPage();await navigate(page);await ready(page);
 assert.equal(await page.locator('input:checked').count(),0);
 assert.equal(await page.evaluate(()=>navigator.onLine),false);
 async function download(){
  await choose(page);
  const [file]=await Promise.all([page.waitForEvent('download'),page.click('#save')]);
  const bytes=fs.readFileSync(await file.path(),'utf8');
  const doc=JSON.parse(bytes);
  assert.equal(hash(doc.payload),doc.digest);
  assert(!bytes.includes('parallel-neighbor'));
  const value=JSON.parse(doc.payload);
  assert.equal(value.complete,false);assert.equal(value.activation,false);
  assert.deepEqual(value.entry.versions,[{kind:'Journal',value:{id:'parallel-test'},origins:['capture 5']}]);
  return bytes;
 }
 const first=await download();
 await page.click('#read');await ready(page);
 assert.equal(await download(),first);
 record({crash:'Page.crash',offline:true,identical:hash(first),isolated:true});
 await readyAfterChecks(page);
 const negative=await page.evaluate(async moved=>{
  const snapshot=(history,profile='test')=>JSON.stringify([['stride-demo-web-v1-profiles',
   JSON.stringify({items:{[profile]:{name:profile,data:{history}}}})]]);
  const base={id:'same',start:100,programId:'test',strideAttemptEpoch:101,logs:[{kg:8}]};
  const changed={...base,logs:[{kg:10}]};
  const cases=[
   ['CONFLIT',snapshot([base]),snapshot([changed])],
   ['PROFIL_ABSENT',snapshot([]),snapshot([base],'absent')],
   ['IDENTITE_DOUBLE',snapshot([base]),snapshot([{...changed,id:'changed'}])],
   ['IDENTITE_INCONNUE',snapshot([]),snapshot([{logs:[]}])],
   ['DOUBLON',snapshot([]),snapshot([base,base])]
  ];
  for(const [k,v] of [['movedFrom',null],['movedFrom','2'],['movedFrom',1],['afterIndex',1],['afterIndex',undefined],['afterIndex',0.5]]){
   const invalid=structuredClone(moved);invalid.logs.at(-1)[k]=v;
   cases.push(['INDICES_REFUSES',snapshot([]),snapshot([invalid])]);
  }
  const out=[];
  for(const [code,s,source] of cases){
   const report=await Diff.compare(s,[{id:1,source}]);
   if(!report.sessions.every(g=>g.issues.includes(code)))throw Error(code);
   for(const i of report.sessions.keys()){
    if(await Diff.excerpt(report,i).then(()=>true,()=>false))throw Error('unexpected export');
   }
   out.push(code);
  }
  const empty=await Diff.compare(snapshot([]),[{id:1,source:snapshot([])}]);
  if(empty.sessions.length)throw Error('invented');
  const copy=await Diff.compare(snapshot([]),[{id:1,source:snapshot([base])},{id:2,source:snapshot([base])}]);
  const excerpt=JSON.parse(await Diff.excerpt(copy,0));
  const entry=JSON.parse(excerpt.payload).entry;
  if(copy.sessions.length!==1||entry.versions.length!==1||entry.versions[0].origins.length!==2||
    JSON.stringify(entry.versions[0].value)!==JSON.stringify(base))throw Error('duplicate');
  const corrupt=await archive();
  corrupt[2].backup=corrupt[2].backup.replace('"payload":"','"payload":" ');
  if(await Diff.compare(legacy(),corrupt).then(()=>true,e=>e.message!=='EMPREINTE'))throw Error('digest');
  return {refused:out,noEvidence:empty.sessions.length,exactCopy:true,duplicateOrigins:2,corrupt:'EMPREINTE'};
 },moved.value);
 record(negative);
 // A change in the old tab must revoke an outstanding choice.
 await p.evaluate(()=>localStorage.setItem('stride-demo-web-v1-qa-recheck','changed'));
 await page.waitForFunction(()=>document.getElementById('status').textContent.includes('Source modifiée'));
 assert(await page.locator('#save').isDisabled());
 assert.deepEqual(await rows(page),retained);
 const after=JSON.parse(await raw(page)).filter(([k])=>k!=='stride-demo-web-v1-qa-recheck');
 assert.equal(JSON.stringify(after),lost);
 record({choiceRevoked:true,originalProfilesIntact:true});

 async function readyAfterChecks(tab){
  assert.deepEqual(await rows(tab),retained);assert.equal(await raw(tab),lost);
 }
};

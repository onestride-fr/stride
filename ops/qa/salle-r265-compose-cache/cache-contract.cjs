const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const {test} = require('node:test');
const git = require('node:child_process').execFileSync;
const stock = 'aa755d1f867e1552e5397082cbdd9b6f91a4ae11';
const review = 'd0f4d997';
const get = (ref, file) => git('git',['show',ref+':demo2/'+file],{encoding:'utf8',maxBuffer:4000000});
const sw = tag => get(tag === 'stock' ? stock : review,'sw.js');
const base = 'https://onestride.test/stride/demo2/';
const stockIndex = get(stock,'index.html'), nextIndex = process.env.ONESTRIDE_COMPOSED_HTML ? fs.readFileSync(process.env.ONESTRIDE_COMPOSED_HTML,'utf8') : get(review,'index.html');
const variation = './coach-salle-exercise-variation.js?v=';
const stockJs = get(stock,'coach-salle-exercise-variation.js');
const nextJs = get(review,'coach-salle-exercise-variation.js');
const patched = () => sw('review').replace("coach-demo2-v1.0.212-r265","coach-demo2-qa-compose-distinct");
const getVersionURL = html => html.match(/src="(\.\/coach-salle-exercise-variation.js\?v=\d+)"/)[1];

function harness(){
 const entries=new Map(); let launch=stockIndex, online=true, version2Missing=false;
 const asURL = r => new URL(typeof r==='string'?r:r.url,base).href;
 async function network(r){if(!online)throw Error('offline'); const path=asURL(r); if(version2Missing&&path===asURL(variation+'2'))return new Response(null,{status:404}); return new Response(path===base||path===base+'index.html'?launch:path===asURL(variation+'2')?nextJs:path===asURL(variation+'1')?stockJs:'fixture: '+path); }
 const caches={open:async key=>{
   if(!entries.has(key)) entries.set(key,new Map());
   const m=entries.get(key);
   const get=async r=>{const x=await network(r);if(!x.ok)throw Error('precache failure');return x};
   return {addAll:async paths=>{const good=await Promise.all(paths.map(get));paths.forEach((p,i)=>m.set(asURL(p),good[i]));},add:async p=>m.set(asURL(p),await get(p)),match:async p=>m.get(asURL(p))?.clone()};
 },keys:async()=>[...entries.keys()],delete:async k=>entries.delete(k)};
 function worker(code){
   const f={};const self={location:base+'sw.js',clients:{claim:async()=>{}},skipWaiting:async()=>{},addEventListener:(k,cb)=>f[k]=cb};
   vm.runInNewContext(code,{self,location:new URL(base),caches,fetch:network,URL,Response});
   const lifecycle=async k=>{let waiting; f[k]({waitUntil:p=>waiting=p}); await waiting;};
   return {install:()=>lifecycle('install'),activate:()=>lifecycle('activate'),offline:async (path,mode='same-origin')=>{let result;f.fetch({request:{url:asURL(path),method:'GET',mode},respondWith:p=>result=p});return result;}};
 }
 return {worker,caches, offline:()=>{online=false}, online:()=>{online=true}, candidate:()=>{launch=nextIndex}, stock:()=>{launch=stockIndex}, failV2:()=>{version2Missing=true}};
}
test('exact candidate HTML asks v2; exact public HTML asks v1',()=>{
 assert.equal(getVersionURL(stockIndex),variation+'1');
 assert.equal(getVersionURL(nextIndex),variation+'2');
 assert.notEqual(stockJs,nextJs);
});
test('HTML-only composition using r265 worker: v2 unavailable offline',async()=>{
 const h=harness();h.candidate();const w=h.worker(sw('stock'));await w.install();await w.activate();h.offline();
 assert.equal(getVersionURL(await (await w.offline('./','navigate')).text()),variation+'2');
 assert.equal((await w.offline(variation+'2')).type,'error');
});
test('review precaches v2 but reuse of stock key clobbers the installed stock shell before activation',async()=>{
 const h=harness();const a=h.worker(sw('stock'));await a.install();await a.activate();
 h.candidate();const b=h.worker(sw('review'));await b.install();h.offline();
 assert.equal(getVersionURL(await (await a.offline('./','navigate')).text()),variation+'2');
 assert.equal(await (await a.offline(variation+'2')).text(),nextJs);
});
test('distinct key keeps stock while candidate installs, matches v2 on activation, and permits re-installing v1',async()=>{
 const h=harness(); const a=h.worker(sw('stock'));await a.install();await a.activate();
 h.candidate();const b=h.worker(patched());await b.install();h.offline();
 assert.equal(getVersionURL(await (await a.offline('./','navigate')).text()),variation+'1');
 await b.activate();
 assert.equal(getVersionURL(await (await b.offline('./','navigate')).text()),variation+'2');
 assert.equal(await (await b.offline(variation+'2')).text(),nextJs);
 assert.equal((await b.offline(variation+'1')).type,'error');
 h.online();h.stock(); const c=h.worker(sw('stock'));await c.install();await c.activate();h.offline();
 assert.equal(getVersionURL(await (await c.offline('./','navigate')).text()),variation+'1');
 assert.equal(await (await c.offline(variation+'1')).text(),stockJs);
 assert.equal((await c.offline(variation+'2')).type,'error');
 assert.deepEqual(await h.caches.keys(),['coach-demo2-v1.0.212-r265']);
});
test('candidate install failing on mandatory v2 leaves stock shell and v1 intact',async()=>{
 const h=harness();const a=h.worker(sw('stock'));await a.install();await a.activate();
 h.candidate();h.failV2();const b=h.worker(patched());await assert.rejects(b.install(),/precache failure/);
 h.offline();
 assert.equal(getVersionURL(await (await a.offline('./','navigate')).text()),variation+'1');
 assert.equal(await (await a.offline(variation+'1')).text(),stockJs);
});


const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict'),{chromium}=require('playwright');
const root=process.argv[2],bin=process.argv[3],asset='/exercise-art/lab-192290/emerald-h-bike-fixed-r4.webp',type={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.svg':'image/svg+xml'};
let mode='valid',count=0;
(async()=>{const server=http.createServer((q,s)=>{
 const url=new URL(q.url,'http://127.0.0.1'),p=url.pathname;
 s.setHeader('Cache-Control','no-store');
 if(p===asset){count++;if(mode!=='valid'){
  s.writeHead(mode==='404'?404:200,{'Content-Type':mode==='bad'?'image/webp':'text/html'}).end(mode==='bad'?'definitely not a webp':'<!doctype html><h1>Fixture</h1>');return;}}
 let f=path.join(root,p);if(f.endsWith('/'))f+='index.html';
 if(!fs.existsSync(f)||!fs.statSync(f).isFile()){s.writeHead(404).end();return;}
 s.setHeader('Content-Type',type[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(s);
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port+'/';const b=await chromium.launch({executablePath:bin,args:['--no-sandbox','--disable-background-networking','--no-proxy-server','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1']});
const assetURL=base+asset.slice(1), cache='stride-demo-illustrations-v7-1';
try{
for(const [allow,fault] of [[true,'html'],[true,'bad'],[true,'404'],[true,'valid'],[false,'html']]){
 const ctx=await b.newContext({serviceWorkers:allow?'allow':'block',viewport:{width:390,height:844}}),pg=await ctx.newPage();mode=fault;count=0;
 await pg.goto(base);if(allow)await pg.waitForFunction(()=>navigator.serviceWorker.controller?.state==='activated');
 assert.equal(await pg.evaluate(()=>!!navigator.serviceWorker.controller),allow);
 const inspect=async()=>pg.evaluate(async ({assetURL,cache})=>{
   const im=new Image();im.src=assetURL;
   let decode;try{await im.decode();decode=[im.naturalWidth,im.naturalHeight]}catch{decode=null;}
   const r=await (await caches.open(cache)).match(assetURL);const shell=(await caches.keys()).find(k=>k.startsWith('stride-demo-current-'));
   const shellCopy=shell?await (await caches.open(shell)).match(assetURL):null;
   return {decode,media:r?{status:r.status,mime:r.headers.get('content-type'),cacheControl:r.headers.get('cache-control')}:null,shellCached:!!shellCopy};
 },{assetURL,cache});
 const seeded=await inspect(),coldCount=count;
 assert.equal(coldCount,1);assert.equal(seeded.shellCached,false);
 assert.equal(!!seeded.decode,fault==='valid');
 assert.equal(seeded.media?.mime,allow&&fault!=='404'?(fault==='html'?'text/html':'image/webp'):undefined);
 mode='valid';await pg.reload();const after=await inspect(),warmCount=count;
 const stuck=allow&&['html','bad'].includes(fault);
 assert.equal(!!after.decode,!stuck);
 assert.equal(warmCount,(stuck||allow&&fault==='valid')?1:2);
 let targeted=null;
 if(stuck){
  const deletion=await pg.evaluate(async ({assetURL,cache})=>(await caches.open(cache)).delete(assetURL),{assetURL,cache});assert(deletion);
  targeted=await inspect();assert.deepEqual(targeted.decode,[720,720]);assert.equal(count,2);
 }
 console.log(JSON.stringify({sw:allow,fault,coldCount,warmCount,seeded,after,targeted,finalCount:count}));
 await ctx.close();
}
}finally{await b.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});

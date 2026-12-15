'use strict';
const fs=require('node:fs'),path=require('node:path');
const src=(file)=>fs.readFileSync(path.join(__dirname,file),'utf8');
const source=src('workshop.candidate.mjs'),style=src('style.r240.css'),preview=src('preview.html'),
 raw=JSON.parse(src('progress.r240.json')),fixture={...raw,indicators:JSON.parse(src('indicators.fixture.json'))};

const http=require('node:http');
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://127.0.0.1:24877');
 let content,mime,status=200;
 if(url.pathname==='/'){content=preview;mime='text/html; charset=utf-8'}
 else if(url.pathname==='/project-coach/workshop.js'){content=source;mime='application/javascript; charset=utf-8'}
 else if(url.pathname==='/project-coach/style.css'){content=style;mime='text/css; charset=utf-8'}
 else if(url.pathname==='/project-coach/progress.json'){content=JSON.stringify(req.headers.referer?.includes('?proof')?fixture:raw);mime='application/json; charset=utf-8'}
 else{content='';mime='text/plain';status=404;}
 res.writeHead(status,{'content-type':mime,'cache-control':'no-store','referrer-policy':'same-origin'});res.end(content);
});
const smoke=process.argv.includes('--smoke');
const port=process.env.PORT===undefined?24877:Number(process.env.PORT);
server.listen(smoke?0:port,'127.0.0.1',async ()=>{
const origin='http://127.0.0.1:'+server.address().port;
if(!smoke){console.log('Aperçu isolé : '+origin+' et '+origin+'/?proof=1');return;}
const assert=require('node:assert/strict');
try{
 const top=await fetch(origin+'/');assert(top.ok&&((await top.text()).includes('labProjectCoach')));
 const mod=await fetch(origin+'/project-coach/workshop.js');assert.equal(await mod.text(),source);
 const c=await fetch(origin+'/project-coach/style.css');assert.equal(await c.text(),style);
 const baseline=await(await fetch(origin+'/project-coach/progress.json')).json();assert.deepEqual(baseline,raw);
 const proof=await(await fetch(origin+'/project-coach/progress.json',{headers:{referer:origin+'/?proof=1'}})).json();assert.deepEqual(proof,fixture);
 assert.equal((await fetch(origin+'/missing')).status,404);
 console.log('Six contrôles HTTP montés sur la vraie source du panneau.')
}catch(e){console.error(e);process.exitCode=1;}finally{server.close()}
});

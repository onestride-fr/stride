'use strict';
// Optional manual lab. Ephemeral loopback port, no connection to OneStride.
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
let build=4;
const types={'/index.html':'text/html','/reader.js':'application/javascript','/store.js':'application/javascript','/sw.js':'application/javascript','/manifest.webmanifest':'application/manifest+json','/sample.html':'text/html'};
const server=http.createServer((req,res)=>{
 const pathname=new URL(req.url,'http://127.0.0.1').pathname;
 const name=pathname==='/'?'/index.html':pathname;
 if(req.method!=='GET'||!Object.hasOwn(types,name)||req.headers.host!=='127.0.0.1:'+server.address().port)return res.writeHead(404).end();
 res.writeHead(200,{'Content-Type':types[name]+'; charset=utf-8','Cache-Control':'no-store'});
 res.end(fs.readFileSync(path.join(__dirname,name),'utf8').replaceAll('__BUILD__',String(build)));
});
server.listen(0,'127.0.0.1',()=>{
 console.log('http://127.0.0.1:'+server.address().port+'/sample.html');
 console.log('Entrer 5 pour activer B1 ou 6 pour le repli compatible, puis actualiser la page.');
});
require('node:readline').createInterface({input:process.stdin}).on('line',line=>{
 if(['5','6'].includes(line)&&Number(line)>build){
  build=Number(line);
  console.log('Version',build);
 }
});

'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'../../../..');
const base='9f7057f4f6597e81bb0106a994381f3a43bf727c';
const hash=x=>crypto.createHash('sha256').update(x).digest('hex');
function stage(tmp){
 const dir=path.join(tmp,'main');
 fs.mkdirSync(dir);
 const archive=execFileSync('git',['archive',base,'demo2','ops/build-stride-demo-catalogue.py','ops/stride_catalogue_build.py','ops/stride-official-catalogue.js'],{cwd:root,maxBuffer:128*1024*1024});
 execFileSync('tar',['-xf','-','-C',dir],{input:archive});
 const src=path.join(dir,'demo2');
 execFileSync('python3',[path.join(dir,'ops/build-stride-demo-catalogue.py'),src]);
 const sw=path.join(src,'sw.js');
 fs.writeFileSync(sw,fs.readFileSync(sw,'utf8').replaceAll('coach-demo2-','stride-demo-current-'));
 const html=fs.readFileSync(path.join(src,'index.html'),'utf8');
 assert.equal(hash(html),'545a5745e07eddf6997c84c11f811e6539e9d48b200bea4330adfcf77ab5b9fe');
 assert.equal((html.match(/localStorage.setItem\(profileKey/g)||[]).length,12);
 assert(!html.includes('strideBisetSecond'));
 return src;
}
function make(tmp,src,n){
 const dst=path.join(tmp,String(n));
 fs.mkdirSync(dst);
 const raw=fs.readFileSync(path.join(src,'index.html'),'utf8');
 const sw=fs.readFileSync(path.join(src,'sw.js'),'utf8');
 const core=JSON.parse(sw.match(/const core=(\[.*?\]);/)[1].replaceAll("'",'"')).filter(x=>!['./','./index.html','./manifest.webmanifest'].includes(x));
 const marker='localStorage.setItem(profileKey,JSON.stringify(next));profiles=next;d=data;';
 assert.equal(raw.split(marker).length,2);
 const html=raw.replace(/<head[^>]*>/,s=>s+'<script>Object.defineProperty(window,"localStorage",{configurable:true,get(){throw Error("BRIDGE_REQUIRED")}})</script><script src="./bridge.js?v='+n+'"></script>')
  .replace(marker,marker.replace('localStorage.setItem','localStorage.reset'))
  .replace("bootProfile();syncGyms();if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});","bootProfile();");
 assert(!html.includes('serviceWorker.register')&&html.includes('bridge.js'));
 fs.writeFileSync(path.join(dst,'frame.html'),html);
 for(const name of ['index.html','sw.js','app.js','store.js','bridge.js','manifest.webmanifest']){
  const content=fs.readFileSync(path.join(__dirname,name),'utf8').replaceAll('__BUILD__',String(n)).replace('__CORE__',JSON.stringify(core));
  fs.writeFileSync(path.join(dst,name),content);
 }
 return dst;
}
module.exports={hash,stage,make,base};

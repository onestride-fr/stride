'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'../../../..');
const base='be390d5e9b5de5eb9afde8d5d1847ebf3c4be8bf';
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
 assert.equal(hash(html),'c1847c59ceb805a35c49cf486daa70fa891bac6507084a435b7c99bb5828f0a8');
 assert.equal((html.match(/localStorage.setItem\(profileKey/g)||[]).length,12);
 assert(!html.includes('strideBisetSecond'));
 return src;
}
function make(tmp,src,n){
 const dst=path.join(tmp,String(n));
 fs.mkdirSync(dst);
 assert.equal(hash(fs.readFileSync(path.join(src,'sw.js'))),'29d5de5a8b2f5711bd51415e40c62ee547c0e7be099c34b031d7c9045fc82b51');
 for(const file of ['index.html','sw.js','review.js']){
  fs.writeFileSync(path.join(dst,file),fs.readFileSync(path.join(__dirname,file),'utf8').replaceAll('__BUILD__',String(n)));
 }
}
module.exports={stage,make,base};

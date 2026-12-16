'use strict';
const fs=require('node:fs'), path=require('node:path'), vm=require('node:vm'), assert=require('node:assert/strict');
const root=path.resolve(process.argv[2]||'demo2');
const ctx={window:{}};
for(const f of ['stride-exercise-avatar-atlas.js','stride-exercise-avatar-approved-pair.js','stride-exercise-avatar-approved-lab290.js','stride-exercise-avatar-approved-azura.js']) {
 vm.runInNewContext(fs.readFileSync(path.join(root,f),'utf8'),ctx);
}
const art=path.join(root,'exercise-art');
const checked=new Set();
function image(p){
 const file=path.resolve(art,p);
 assert(file.startsWith(art+path.sep) && fs.existsSync(file),file);
 if(!checked.has(file)){
   const b=fs.readFileSync(file);
   assert(b.subarray(0,4).toString()==='RIFF'&&b.subarray(8,12).toString()==='WEBP',file);
   checked.add(file);
 }
}
const atlas=ctx.window.STRIDE_DEMO_EXERCISE_ATLAS;
const maps=[ctx.window.STRIDE_DEMO_APPROVED_CHARACTER_ART,ctx.window.STRIDE_DEMO_APPROVED_CHARACTER_ART_LAB290,ctx.window.STRIDE_DEMO_APPROVED_CHARACTER_ART_AZURA];
for(const k of ['pushup','pushupknee','pushupincline']) {
 assert(!atlas[k]&&maps.every(m=>Object.values(m).every(p=>!p.entries[k])),k);
}
for(const k of ['strideWallPush','trxpress','wallpress']){
 assert(atlas[k][3]===2,k);
 image('viren-v1/'+atlas[k][0]);
 let n=0;
 for(const m of maps)for(const [c,p] of Object.entries(m)){
   const poses=p.entries[k];
   assert(poses.length===2&&poses[0][1]!==poses[1][1],c+':'+k);
   for(const pose of poses)image((p.pathRelative?'':'lab-192287/')+pose[0]);
   n++;
 }
 assert(n===5);
 console.log(k+': atlas + 5 packs publiés, 2 positions, sources WebP lisibles');
}
console.log('Assets physiques distincts :',checked.size);

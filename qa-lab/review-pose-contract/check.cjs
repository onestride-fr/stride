'use strict';
const fs=require('node:fs');
const assert=require('node:assert/strict');
const path=require('node:path');
const root=process.argv[2]||'animation-lab/exercise-images';
const ledger=process.argv[3]?JSON.parse(fs.readFileSync(process.argv[3],'utf8')):null;
function dimensions(buf){
 assert.equal(buf.toString('ascii',0,4),'RIFF');assert.equal(buf.toString('ascii',8,12),'WEBP');
 const tag=buf.toString('ascii',12,16);
 if(tag==='VP8X')return [buf.readUIntLE(24,3)+1,buf.readUIntLE(27,3)+1,!!(buf[20]&2)];
 if(tag==='VP8L'){
  const p=buf.readUInt32LE(21);return [(p&16383)+1,((p>>>14)&16383)+1,false];
 }
 if(tag==='VP8 ')return [buf.readUInt16LE(26)&16383,buf.readUInt16LE(28)&16383,false];
 throw new Error('Unsupported WebP header: '+tag);
}
function validate(source,get){
 const rows=[...source.matchAll(/^ '([^']+)':(\{"file"[^\n]+\}),?$/gm)].map(z=>[z[1],JSON.parse(z[2])]);
 assert(rows.length>100,'Expected the live Lab descriptors');
 const all=new Set(), referenced=new Set(), rescale=[];
 let checked=0;
 for(const [key,v] of rows){
  assert(!all.has(key),'Duplicate '+key);all.add(key);
  if(!v.playSequence&&!v.compareOrder&&!v.sideAFile&&!v.centreFile)continue;
  const n=v.columns??2;
  const count=n+!!v.oppositeFile+!!v.centreFile;
  if(v.compareOrder)assert.deepEqual([...v.compareOrder].sort(),Array.from({length:count},(_,i)=>i),key+' comparison order');
  if(v.playSequence){
   assert(key.endsWith(':stepup'),key+' custom cycle');
   assert.equal(v.width,n*v.height);
   assert.equal(count,4);
   assert.deepEqual(v.playSequence,v.centreFile?[3,0,1,0,3,2,1,2]:[0,1,2,1,0,3,2,3],key+' pose chronology');
   assert.equal(new Set(v.labels).size,count);
  }
  for(const field of ['file','sideAFile','oppositeFile','centreFile']){
   const leaf=v[field];
   if(!leaf)continue;
   assert(/^[a-z0-9][a-z0-9-]*\.webp$/i.test(leaf),key+' unsafe filename');
   referenced.add(leaf);
   const [width,height,animated]=get(leaf);
   assert(!animated,key+' expected a static source frame');
   if(field==='file')assert.deepEqual([width,height],[v.width,v.height],key+' base image vs descriptor');
   else{
    assert.equal(width,height,key+' extra pose is not square');
    if(width!==Math.max(v.width/n,v.height))rescale.push(key+': '+field+' square '+width+' rendered at '+Math.max(v.width/n,v.height));
   }
   checked++;
  }
 }
 return {descriptors:all.size,assets:referenced.size,checked,rescale};
}
if(require.main===module){
 const t=validate(fs.readFileSync(path.join(root,'review.js'),'utf8'),leaf=>ledger?ledger[leaf]?.d:dimensions(fs.readFileSync(path.join(root,leaf))));
 console.log(JSON.stringify(t,null,2));
}
module.exports={validate,dimensions};

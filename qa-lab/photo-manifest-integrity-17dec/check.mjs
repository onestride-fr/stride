import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
const root='animation-lab/exercise-images';
const html=fs.readFileSync('animation-lab/index.html','utf8');
const review=fs.readFileSync(root+'/review.js','utf8');
const state=fs.readFileSync(root+'/pack-approval.js','utf8');
const catalog=JSON.parse(html.match(/<script[^>]+id="catalog"[^>]*>([\s\S]*?)<\/script>/)[1]);
const variants=Function(review.slice(review.indexOf('const variants='),review.indexOf('const KEY='))+';return variants;')();
const seals=JSON.parse(state.match(/Object.freeze\((\{[\s\S]*?\})\);/)[1]);
const avatars=['emerald','amethyst','sapphire','rose','gold','amber','ruby','obsidian','opal','spectrolite'].flatMap(x=>[x+'-h',x+'-f']);
const ids=new Set(catalog.map(x=>x.id));
assert.equal(ids.size,112);assert.equal(catalog.length,ids.size);
const tracked=new Set(execFileSync('git',['ls-files','-z','--',root],{encoding:'utf8'}).split('\0'));
const valid=new Map(),reports=[],rows=[];
function inspectFile(name){
 const path=root+'/'+name;
 if(!tracked.has(path)||!fs.existsSync(path))return {problem:'not-tracked-or-missing'};
 const b=fs.readFileSync(path);
 if(b.length<28||b.toString('ascii',0,4)!=='RIFF'||b.toString('ascii',8,12)!=='WEBP'||b.readUInt32LE(4)+8!==b.length)return {problem:'invalid-webp-container'};
 for(let pos=12;pos+8<=b.length;){const typ=b.toString('ascii',pos,pos+4),size=b.readUInt32LE(pos+4),off=pos+8;
  if(off+size>b.length)return {problem:'truncated-webp-chunk'};
  if(typ==='VP8X'&&size>=10)return {w:b.readUIntLE(off+4,3)+1,h:b.readUIntLE(off+7,3)+1,anim:Boolean(b[off]&2)};
  if(typ==='VP8 '&&size>=10&&b[off+3]===0x9d&&b[off+4]===1&&b[off+5]===0x2a)return {w:b.readUInt16LE(off+6)&16383,h:b.readUInt16LE(off+8)&16383,anim:false};
  if(typ==='VP8L'&&size>=5&&b[off]===0x2f){const s=b.readUInt32LE(off+1);return {w:(s&16383)+1,h:((s>>>14)&16383)+1,anim:false};}
  pos=off+size+(size&1);
 }
 return {problem:'missing-webp-dimensions'};
}
for(const avatar of avatars){
 const missing=[], absentReferences=[], invalid=[],dims=[],animated=[];
 let count=0;
 for(const id of ids){
  const v=variants[avatar+':'+id];
  if(!v){missing.push(id);continue;}count++;
  for(const field of ['file','sideAFile','centreFile','oppositeFile']){
   const file=v[field];
   if(!file && field!=='file')continue;
   if(typeof file!=='string'||!/^[a-z0-9][a-z0-9._-]*\.webp$/i.test(file)||file.includes('..')){invalid.push([id,field,'invalid filename']);continue;}
   if(!valid.has(file))valid.set(file,inspectFile(file));
   const a=valid.get(file);
   if(a.problem){(a.problem==='not-tracked-or-missing'?absentReferences:invalid).push([id,field,file,a.problem]);continue;}
   if(a.anim)animated.push([id,field,file]);
   if(field==='file'&&Number.isInteger(v.width)&&Number.isInteger(v.height)&&((v.width!==a.w)||(v.height!==a.h)))dims.push([id,file,[v.width,v.height],[a.w,a.h]]);
  }
 }
 rows.push({avatar,declared:count,missingCount:missing.length,explicitSealDocumented:Object.hasOwn(seals,avatar),missing,absentReferences,invalid,dims,animated});
}
const flagged=rows.filter(x=>x.absentReferences.length||x.invalid.length||x.dims.length||x.animated.length);
const payload={base:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),catalogue:ids.size,availableFiles:valid.size,declared:rows.reduce((n,x)=>n+x.declared,0),rows,flagged};
fs.writeFileSync('photo-manifest-integrity-report.json',JSON.stringify(payload,null,2)+'\n');
for(const row of rows)console.log(JSON.stringify({avatar:row.avatar,declared:row.declared,missing:row.missingCount,absentReferences:row.absentReferences.length,invalid:row.invalid.length,dimensionMismatches:row.dims.length,animated:row.animated.length,sealDocumented:row.explicitSealDocumented}));
console.log('catalogue:'+ids.size+' referenced files:'+valid.size+' flagged packs:'+flagged.length);
if(flagged.length)console.log(JSON.stringify(flagged.map(({avatar,absentReferences,invalid,dims,animated})=>({avatar,absentReferences,invalid,dims,animated}))));

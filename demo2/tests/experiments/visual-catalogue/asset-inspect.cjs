'use strict';
// Build-time only: confirm local image contents before deriving the immutable
// shipping manifest. No HTTP, no runtime dependency on the Lab, no tokens.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
function inspectWebP(b){
 if(!Buffer.isBuffer(b)||b.length<30||b.toString('ascii',0,4)!=='RIFF'||b.toString('ascii',8,12)!=='WEBP'||b.readUInt32LE(4)!==b.length-8)return null;
 let dimensions=null,extended=null,off=12;
 for(;off+8<=b.length;){
  const n=b.readUInt32LE(off+4),start=off+8,end=start+n,next=end+(n&1);
  if(next>b.length)return null;
  switch(b.toString('ascii',off,off+4)){
   case 'VP8 ':{
    if(n<10||dimensions||b[start+3]!==0x9d||b[start+4]!==1||b[start+5]!==0x2a)return null;
    dimensions=[b.readUInt16LE(start+6)&16383,b.readUInt16LE(start+8)&16383];break;
   }
   case 'VP8L':{
    if(n<5||dimensions||b[start]!==0x2f)return null;
    const d=b.readUInt32LE(start+1);dimensions=[(d&16383)+1,((d>>>14)&16383)+1];break;
   }
   case 'VP8X':{
    if(n!==10||extended||(b[start]&2))return null;
    extended=[b.readUIntLE(start+4,3)+1,b.readUIntLE(start+7,3)+1];break;
   }
  }
  off=next;if(off===b.length&&(!dimensions||dimensions.some(x=>x<1)))return null;
 }
 if(off!==b.length||!dimensions||extended&&(extended[0]!==dimensions[0]||extended[1]!==dimensions[1]))return null;
 return {width:dimensions[0],height:dimensions[1],sha256:crypto.createHash('sha256').update(b).digest('hex')};
}
function localInspector(root){
 const real=fs.realpathSync(root);
 return rel=>{
  if(typeof rel!=='string'||!/^exercise-avatar-assets\/[a-z0-9-]+\/[a-zA-Z0-9-]+\.webp$/.test(rel))return null;
  try{
   const expected=path.join(real,rel),file=fs.realpathSync(expected);
   if(file!==expected||!file.startsWith(real+path.sep))return null;
   const stat=fs.statSync(file);
   if(!stat.isFile()||stat.size>600000)return null;
   return inspectWebP(fs.readFileSync(file));
  }catch{return null;}
 };
}
module.exports={inspectWebP,localInspector};

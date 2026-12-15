// Separate from synchronized review state. Enter only explicitly confirmed
// pack seals after checking the exact exercise artwork and running the offline
// verify-lab-final-packs release gate. Nothing here is an app release status.
export const documentedFinalApprovals=Object.freeze({});
const safeFile=/^[a-z0-9][a-z0-9._-]*\.webp$/i;
const validDigest=/^[a-f0-9]{64}$/;
export function getPackManifest(avatar,catalogue,variants){
 if(typeof avatar!=='string'||!/^[a-z]+-[hf]$/.test(avatar)||!Array.isArray(catalogue)||catalogue.length===0)return null;
 const ids=new Set(),fileSet=new Set(),rows=[];
 for(const entry of catalogue){
  const id=entry?.id;
  if(typeof id!=='string'||!/^[a-z0-9_-]+$/i.test(id)||ids.has(id))return null;
  ids.add(id);
  const v=variants[avatar+':'+id];
  if(!v||!Number.isSafeInteger(v.rev)||v.rev<1||!v.file)return null;
  const files=[v.file,v.sideAFile??null,v.centreFile??null,v.oppositeFile??null];
  for(const name of files){
   if(name===null)continue;
   if(typeof name!=='string'||!safeFile.test(name)||name.includes('..'))return null;
   fileSet.add(name);
  }
  rows.push([id,v.rev,files,v.width??1440,v.height??720,v.columns??2,v.lockBaseFrom??null,v.centreSource??null,v.labels??null,v.playSequence??null,v.compareOrder??null]);
 }
 rows.sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0);
 return {text:JSON.stringify(['stride-lab-photo-pack-v1',avatar,rows]),files:[...fileSet].sort(),total:rows.length};
}
export function hasCompleteActiveReviews(counts,catalogue){
 return Array.isArray(catalogue)&&catalogue.length>0&&counts?.total===catalogue.length&&counts.ok===catalogue.length
  &&counts.ready===0&&counts.fix===0&&counts.bad===0&&counts.missing===0;
}
async function sha256Text(text){
 if(!globalThis.crypto?.subtle||!globalThis.TextEncoder)return null;
 const digest=await globalThis.crypto.subtle.digest('SHA-256',new globalThis.TextEncoder().encode(text));
 return [...new Uint8Array(digest)].map(n=>n.toString(16).padStart(2,'0')).join('');
}
export async function packFinalState(avatar,counts,catalogue,variants,records=documentedFinalApprovals,sha256=sha256Text){
 if(!hasCompleteActiveReviews(counts,catalogue))return null;
 const manifest=getPackManifest(avatar,catalogue,variants);
 if(!manifest)return null;
 const entry=Object.hasOwn(records,avatar)?records[avatar]:null;
 if(!entry||!validDigest.test(entry.manifestSha256)||!validDigest.test(entry.assetsSha256))return 'waiting';
 try{return await sha256(manifest.text)===entry.manifestSha256?'approved':'waiting';}
 catch{return 'waiting';}
}

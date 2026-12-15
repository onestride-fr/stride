// Separate from synchronized review state. Enter only explicitly confirmed
// pack seals after checking the exact exercise artwork and running the offline
// verify-lab-final-packs release gate. Nothing here is an app release status.
export const documentedFinalApprovals=Object.freeze({
  "emerald-f": {
    "manifestSha256": "bc29d131f93207788798af75e3a5a72fb66cb8b4acad72087daf1cb82d63898a",
    "assetsSha256": "33c67e62f888d478b7665cb886177830d427fcb30a6e6ef17dee44200d1d6779"
  },
  "amethyst-h": {
    "manifestSha256": "310d5d5a8dbdf2ca9d363b54623b525fcf02ed91e6bd6840d635fe80549b9e53",
    "assetsSha256": "d1e502e9926a1467e52a2c5bcbe7cda271321d0d5907ac96a4a7f8e5a744c3af"
  },
  "emerald-h": {
    "manifestSha256": "3603f013ef6924981db275922a7aefc80d4f200371a062f2a6e9ce3df8b7d2dd",
    "assetsSha256": "a69c5a8b2531009e1a6fcf04fc298d06af03cf710d20ada50a94bcc87b920e79"
  },
  "amethyst-f": {
    "manifestSha256": "8f102867685232dacf88e5f13358c6979fc8f6a5e134d6667e47c1d3762fa605",
    "assetsSha256": "909c11c14ee357fc4dfea8abf89efd73ecc80cd7ab2f45afdb67535e6988495e"
  },
  "sapphire-f": {
    "manifestSha256": "a2f732de6eaac12691742964e05ccdf1cc97aab3a43511fdb9a538779f266371",
    "assetsSha256": "81c5b0a8721806c8f5198bb579736ad3145105c3c78ea321b2be1f42626ad6dd"
  }
});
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

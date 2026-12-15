#!/usr/bin/env node
'use strict';
// Offline release preflight. Run on the exact staged site/animation-lab bytes
// before publication whenever documentedFinalApprovals is edited/non-empty.
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
const vm=require('node:vm');
const crypto=require('node:crypto');
const hash=x=>crypto.createHash('sha256').update(x).digest('hex');
function approvalFor(manifest,readArtwork){
 return {manifestSha256:hash(manifest.text),assetsSha256:hash(JSON.stringify(manifest.files.map(f=>[f,hash(readArtwork(f))])))};
}
(async()=>{
 const root=path.resolve(process.argv[2]||'animation-lab');
 const reviewDir=path.join(root,'exercise-images');
 const approval=await import('data:text/javascript;base64,'+fs.readFileSync(path.join(reviewDir,'pack-approval.js')).toString('base64'));
 const s=fs.readFileSync(path.join(reviewDir,'review.js'),'utf8');
 const h=fs.readFileSync(path.join(root,'index.html'),'utf8');
 const catalogue=JSON.parse(h.match(/id="catalog">([\s\S]*?)<\/script>/)[1]);
 const start=s.indexOf('const variants=')+'const variants='.length;
 const end=s.indexOf('\n};\nconst KEY=',start)+2;
 assert(start>='const variants='.length&&end>start,'exact exercise registry not found');
 const variants=vm.runInNewContext('('+s.slice(start,end)+')',Object.create(null),{timeout:1000,contextCodeGeneration:{strings:false,wasm:false}});
 const readArtwork=name=>{
  const file=path.join(reviewDir,name);
  assert(fs.lstatSync(file).isFile()&&!fs.lstatSync(file).isSymbolicLink(),'Invalid staged artwork: '+name);
  return fs.readFileSync(file);
 };
 const manifestFor=avatar=>{
  const manifest=approval.getPackManifest(avatar,catalogue,variants);
  assert(manifest,'Pack must cover every distinct key in the nonempty catalogue with valid files: '+avatar);
  return manifest;
 };
 if(process.argv[3]==='--print'){
  const avatar=process.argv[4],m=manifestFor(avatar);
  console.log(JSON.stringify({candidateOnly:true,avatar,distinctFiles:m.files.length,seal:approvalFor(m,readArtwork)},null,2));
  return; // Cannot write a final approval; owner decision is a separate step.
 }
 for(const [avatar,seal] of Object.entries(approval.documentedFinalApprovals)){
  assert.deepEqual(seal,approvalFor(manifestFor(avatar),readArtwork),'Approval seal changed. Remove it; do not renew without explicit re-review: '+avatar);
 }
 const fixture={text:'same manifest',files:['same-file.webp']};
 const first=approvalFor(fixture,()=>Buffer.from([1,2,3]));
 const changed=approvalFor(fixture,()=>Buffer.from([1,2,4]));
 assert.equal(first.manifestSha256,changed.manifestSha256);
 assert.notEqual(first.assetsSha256,changed.assetsSha256,'same-name byte change went undetected');
 console.log('Final pack seals verified: '+Object.keys(approval.documentedFinalApprovals).length+' explicit approvals. Same-name mutation gate tested.');
})().catch(err=>{console.error(err.message);process.exitCode=1;});

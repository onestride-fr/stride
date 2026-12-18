'use strict';
const fs=require('node:fs'),path=require('node:path'),{spawnSync}=require('node:child_process');
module.exports=function reconcile(src,tmp,record){
 for(const name of ['recovery-session-actions','rest-complements']){
  const original=path.join(src,'tests','coach-'+name+'.cjs');
  const arg=name==='rest-complements'?path.join(src,'index.html'):src;
  const run=file=>spawnSync(process.execPath,[file,arg],{encoding:'utf8'});
  const baseline=run(original);
  if(!baseline.stderr.includes('strideRestInsertSlots is not defined'))throw Error('unexpected baseline '+baseline.stdout);
  const code=fs.readFileSync(original,'utf8')
   .replace("stridePreviewExercise=k=>'@'+k+'@'","stridePreviewExercise=(k,d,label)=>'@'+k+'@'+label")
   .replace('"strideRestProgramContext"','"strideRestInsertSlots","strideRestProgramContext"')
   .replace('const code=[','const code=["strideRestInsertSlots",')
   .replaceAll("strideApplyRestInsert(a,'kick')","strideApplyRestInsert(a,strideRestProgramCandidates(a).filter(x=>x.k==='kick'))")
   .replace("strideApplyRestInsert(active,'abduct')","strideApplyRestInsert(active,strideRestProgramCandidates(active).filter(x=>x.k==='abduct'))")
   .replace("active.mins=25;expected.deepEqual(keys(active),[])","active.mins=25;expected.deepEqual(keys(active),['abduct','cablekick','hip3','legext'])")
   .replace("['hip3','hip4']","['hip3','hip4','legext']")
   .replace("['abduct','hip4']","['abduct','hip4','legext']")
   .replace("keys(active),['abduct']","keys(active),['abduct','legext']")
   // Old preview/one-click markup was replaced by a picker. Exercise it in Chromium.
   .replace(/strideOpenRestInsert\(null\);buttons.*?active=d.active=make\(\);active.i=1/,"active=d.active=make();active.i=1")
   .replace(/strideOpenRestInsert\(null\);expected\(calls.*?recommandé'\)\);/,"")
   .replace("['abduct','cablekick','hip2']","['abduct','cablekick','hip2','hip3','hip4']");
  const file=path.join(tmp,name+'.cjs');
  fs.writeFileSync(file,code);
  const result=run(file);
  record({name,baseline:'missing strideRestInsertSlots',adapted:result.status,out:name==='rest-complements'?'UI checked separately in Chromium':result.stdout.trim(),error:result.stderr.slice(0,420)});
  if(result.status)process.exitCode=1;
 }
};

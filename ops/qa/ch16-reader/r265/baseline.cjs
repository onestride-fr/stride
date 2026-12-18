'use strict';
// Preserve the original assertions. Diagnose the missing extraction separately.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {spawnSync}=require('node:child_process');
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'baseline-'));
const dir=require('./build.cjs').stage(tmp);
for(const name of ['recovery-session-actions','rest-complements']){
 const file=path.join(dir,'tests','coach-'+name+'.cjs');
 const orig=fs.readFileSync(file,'utf8');
 for(const diagnostic of [false,true]){
  const input=name==='rest-complements'?path.join(dir,'index.html'):dir;
  const copy=path.join(tmp,name+'.cjs');
  const code=orig.replace('"strideRestProgramContext"','"strideRestInsertSlots","strideRestProgramContext"')
   .replace('const code=[','const code=["strideRestInsertSlots",');
  fs.writeFileSync(copy,code);
  const result=spawnSync(process.execPath,[diagnostic?copy:file,input],{encoding:'utf8'});
  console.log(JSON.stringify({name,diagnostic,status:result.status,stderr:result.stderr.slice(0,375)}));
  if(result.status!==0)process.exitCode=1;
 }
}

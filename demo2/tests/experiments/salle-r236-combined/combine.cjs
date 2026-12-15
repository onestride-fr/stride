'use strict';
const fs=require('node:fs'),crypto=require('node:crypto'),path=require('node:path'),os=require('node:os'),{execFileSync}=require('node:child_process'),assert=require('node:assert/strict');
const [base,target,mode='all']=process.argv.slice(2);
const sha=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
assert(['316746d85371d7402c496e94766d5f23858485e3d2ee6134058dd3ab9939643f','7c7d1fc1cf2bb2154f0dcaba8a65affa164cb07671ca403f8b0c14b70b39bd58'].includes(sha(base)),'Only exact public or source r236');
assert(!fs.existsSync(target),'Output must not exist');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'onestride-combine-'));
function run(folder,script,input,name,dependency){
 const object=fs.readFileSync(path.join(__dirname,folder,script),'utf8'), out=path.join(dir,name), stage=path.join(dir,folder+'-'+script);
 const pinned=object.replace(/(?<=update\(source\)\.digest\('hex'\),')[a-f0-9]{64}|(?<=update\(src\)\.digest\('hex'\),')[a-f0-9]{64}/g,sha(input));
 fs.writeFileSync(stage,pinned);
 if(dependency)fs.copyFileSync(path.join(__dirname,folder,dependency),path.join(dir,dependency));
 execFileSync(process.execPath,[stage,input,out],{stdio:'inherit'});return out;
}
try{
 let result=base;
 if(mode==='all'){
  result=run('curl','stage.cjs',result,'curl.html','curl.js');
  result=run('venue','stage-guard.cjs',result,'venue.html');
 }
 result=run('p1','stage.cjs',result,'p1.html','advisory.js');
 fs.copyFileSync(result,target,fs.constants.COPYFILE_EXCL);
 console.log(JSON.stringify({mode,base:sha(base),output:sha(target)}));
}finally{fs.rmSync(dir,{recursive:true,force:true});}

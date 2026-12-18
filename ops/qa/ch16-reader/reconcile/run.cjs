'use strict';
// Run the frozen harness with two explicit hooks in a temporary directory.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {spawnSync}=require('node:child_process');
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'ch16-reconcile-'));
const prev=path.resolve(__dirname,'../r269');
let script=fs.readFileSync(path.join(prev,'run.cjs'),'utf8');
function hook(marker,replacement){
 if(script.split(marker).length!==2)throw Error('Harness changed: '+marker);
 script=script.replace(marker,()=>replacement);
}
for(const id of ['../../ch16-pwa/contract.cjs','./build.cjs','./rest.cjs','playwright']){
 hook("require('"+id+"')",'require('+JSON.stringify(require.resolve(id,{paths:[prev]}))+')');
}
hook('const src=build.stage(tmp);',`const src=build.stage(tmp);
const dir=${JSON.stringify(__dirname)};
fs.mkdirSync(root(12));
for(const f of ['index.html','diff.js','app.js','sw.js'])fs.copyFileSync(path.join(dir,f),path.join(root(12),f));`);
hook(' record({rollback:',` await require(path.join(dir,'checks.cjs'))({ctx,p,q,retained,lost,raw,rows,record,switchTo,navigate,hash});
 record({rollback:`);
const file=path.join(tmp,'run.cjs');
fs.writeFileSync(file,script);
const result=spawnSync(process.execPath,[file],{cwd:__dirname,stdio:'inherit'});
process.exitCode=result.status??1;

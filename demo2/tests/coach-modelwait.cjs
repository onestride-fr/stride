'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const root=process.argv[2]||path.resolve(__dirname,'..'),s=fs.readFileSync(path.resolve(root,'index.html'),'utf8');
const x=s.indexOf('let strideLocalGoalFlight='),y=s.indexOf('let strideLocalGoalLoading=',x);
assert(x>0&&y>x);
let calls=0,resolve,reject,progress;
const context={setTimeout,clearTimeout,localEngine:{},strideLocalGoalModel:(_t,_active,p)=>{
 calls++;progress=p;return new Promise((ok,fail)=>{resolve=ok;reject=fail;});
}};
const run=vm.runInNewContext(s.slice(x,y)+';strideUseLocalGoalModel',context);
const tick=()=>new Promise(r=>setImmediate(r));
(async()=>{
 const field=new EventTarget(),messages=[];
 const current=()=>true,report=x=>messages.push(x);
 assert.equal((await run('skip',()=>false,report,field,10)).state,'stale');assert.equal(calls,0);
 const wait=run('first',current,report,field,10);await tick();progress('progress');
 assert.equal((await wait).state,'timeout');
 assert.equal((await run('concurrent',current,report,field,10)).state,'busy');assert.equal(calls,1);
 progress('late');resolve(['arms']);await tick();assert.deepEqual(messages,['progress']);
 const cancel=run('edited',current,report,field,1000);await tick();
 field.dispatchEvent(new Event('input'));
 assert.equal((await cancel).state,'stale');
 progress('stale');resolve(['core']);await tick();assert.deepEqual(messages,['progress']);
 const error=run('failure',current,report,field,1000);await tick();reject(Error('mock'));
 assert.equal((await error).state,'failed');assert.equal(context.localEngine,null);
 const ok=run('ready',current,report,field,1000);await tick();resolve(['back']);
 assert.equal((await ok).goals[0],'back');assert.equal(calls,4);
 console.log('Coach IA locale : délai, réponse périmée, édition, requête unique et erreur simulés.');
})().catch(err=>{console.error(err);process.exitCode=1;});

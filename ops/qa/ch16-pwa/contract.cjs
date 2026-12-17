// Isolated experiment. Never imported by the app.
'use strict';
const {execFileSync}=require('node:child_process');
const vm=require('node:vm'),assert=require('node:assert/strict');
const refs={main:'9f7057f4f6597e81bb0106a994381f3a43bf727c',base:'03a5e253e60f89e00e20ae01db5a5dcc4879682f',candidate:'121894ca7ab66c1a539ff76697113ebc8abd8d5a'};
function codec(ref){
 const src=execFileSync('git',['show',ref+':demo2/backup-core.js'],{cwd:__dirname,encoding:'utf8'});
 const g={TextEncoder,structuredClone};
 vm.runInNewContext(src,g);
 return g.StrideBackupCore;
}
const current=codec(refs.candidate);
function read(c,snap){
 const profile=c.restore(structuredClone(snap));
 profile.data.active=c.unpackWorkout(profile.data.strideBackupRecovery);
 return profile;
}
function summary(a){
 const z=a.logs.at(-1);
 return [z.movedFrom,z.afterIndex,z.setNumber,z.biset,z.partner,a.pendingSets?.[z.k],z.kg].map(x=>x??null);
}
function verify(profile){
 const snap=current.snapshot(profile),raw=JSON.stringify(snap);
 const expected=summary(profile.data.active);
 assert.deepEqual(summary(read(current,snap).data.active),expected);
 const results={expected};
 for(const name of ['base','main']){
  const old=codec(refs[name]),legacy=read(old,snap);
  const rewritten=old.snapshot(legacy);
  const result=summary(read(current,rewritten).data.active);
  results[name]=result;
  assert.deepEqual(result,name==='base'?[null,null,...expected.slice(2)]:[null,null,null,null,null,null,expected[6]]);
  // A distinct top-level format makes the old restore fail closed.
  const v2={format:'stride-demo-2',payload:snap};
  assert.throws(()=>old.restore(v2),/incompatible/);
  assert.throws(()=>current.restore(v2),/incompatible/);
  assert.equal(JSON.stringify(v2.payload),raw);
  assert.deepEqual(summary(read(current,v2.payload).data.active),expected);
 }
 console.log(JSON.stringify({codecRewrite:results,v2RejectedBy:['main','base','candidate']}));
}
module.exports={refs,verify};
if(require.main===module){
 const plan=['hammercurl','dbshoulder','dblateral'];
 verify({name:'QA',data:{history:[],active:{start:Date.now(),plan,originalPlan:['dbshoulder','dblateral','hammercurl'],i:0,s:0,
  prescription:{dbshoulder:{sets:3}},pendingSets:{dbshoulder:1},logs:[{k:'dbshoulder',status:'complete',kg:8,reps:10,setNumber:1,biset:'A',partner:'hammercurl',technique:'super',movedFrom:2,afterIndex:0}]}}});
}

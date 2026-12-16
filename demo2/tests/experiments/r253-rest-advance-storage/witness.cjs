'use strict';
// Isolated storage/clock test. No network, app identities, real records, or deployment.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const html=fs.readFileSync(process.argv[2]||'demo2/index.html','utf8');
function exact(name){
 const start=html.indexOf('function '+name+'('),end=html.indexOf('\nfunction ',start+1);
 assert(start>=0&&end>start,'missing original '+name);
 return html.slice(start,end);
}
const finish=exact('strideFinishExerciseRest'),edit=exact('strideCommitRecoveryEdit');
const needle="  localStorage.setItem(profileKey,JSON.stringify({...profiles,items:{...profiles.items,[owner]:{...item,data:{...d,active:draft}}}}));";
assert.equal(edit.split(needle).length,2);
const safeEdit=edit.replace(needle,`  const disk=JSON.parse(localStorage.getItem(profileKey)||'null');
  const current=disk?.items?.[owner]?.data?.active;
  if(!current||disk.current!==owner)return false;
  const snapshot=(root,active)=>JSON.stringify(root,function(k,v){
   return this===active&&k==='restSetChoice'?undefined:v;
  });
  if(snapshot(disk,current)!==snapshot(profiles,a))return false;
  localStorage.setItem(profileKey,JSON.stringify({...disk,items:{...disk.items,[owner]:{...item,data:{...d,active:draft}}}}));`);
const safeFinish=`function strideFinishExerciseRest(a,repaint=true){
 if(!a||d.active!==a||a.partial||!a.rest)return;
 const now=Date.now(),c=strideRestExtraSetContext(a,now,true),choice=strideSelectedRestExtra(a,c);
 if(!strideCommitRecoveryEdit(a,draft=>{
  delete draft.restSetChoice;
  draft.rest=0;
  if(choice&&!strideRestExtraAdvice(c,now).blocked){
   if(!c.within&&draft.s>0){draft.pendingSets??={};draft.pendingSets[c.next]=draft.s;}
   draft.i=c.i;draft.s=c.completed;
   strideRecordSetAdjustment(draft,c.k,c.dose,c.target,now,Array.isArray(choice.warnings)?choice.warnings:[]);
  }
 }))return false;
 if(repaint)render();
 return true;
}`;
function run(src,kind,repaint=true){
 const active={i:1,s:1,rest:1234,plan:['leg','calf'],logs:[{k:'leg',reps:9}]};
 const d={active},profiles={current:'p',items:{p:{data:d},q:{data:{history:[]}}}};
 let disk=structuredClone(profiles),writes=0,queues=0,renders=0;
 const remote=disk.items.p.data.active;
 if(kind==='added')remote.plan.push('hip');
 if(kind==='closed'){disk.items.p.data.active=null;disk.items.p.data.history=[{complete:true}];}
 if(kind==='neighbor')disk.items.q.data.history.push({done:true});
 if(kind==='switched')disk.current='q';
 if(kind==='overlay'||kind==='health')active.restSetChoice={warnings:['fixture']};
 if(kind==='prior-overlay') {active.restSetChoice={warnings:['new']};remote.restSetChoice={warnings:['old']};}
 const before=JSON.stringify(disk);
 const storage={getItem:()=>JSON.stringify(disk),setItem:(_,s)=>{
  if(kind==='quota')throw Error('stockage indisponible');
  disk=JSON.parse(s);writes++;
 }};
 const refs={
  profiles,d,page:'train',localStorage:storage,profileKey:'profiles',key:'legacy',
  window:{StrideBackupPilot:{queue(){queues++}}},save:()=>{try{storage.setItem('profiles',JSON.stringify(profiles));queues++}catch{}},
  render:()=>{renders++},strideRestExtraSetContext:()=>({i:0,k:'leg',dose:{sets:1},target:2,next:'calf',completed:1,within:false}),
  strideSelectedRestExtra:a=>a.restSetChoice,strideRestExtraAdvice:()=>({blocked:kind==='health'}),
  strideRecordSetAdjustment:(a,k,dose,n)=>{a.adjusted={k,n};},
 };
 const fn=new Function(...Object.keys(refs),src+'\nreturn strideFinishExerciseRest;')(...Object.values(refs));
 const ok=fn(active,repaint);
 return {writes,queues,renders,untouched:JSON.stringify(disk)===before,active,disk,ok,identity:active===d.active};
}
for(const kind of ['added','closed','neighbor','switched','quota']){
 const stock=run(edit+'\n'+finish,kind);
 const fixed=run(safeEdit+'\n'+safeFinish,kind);
 assert.equal(stock.active.rest,0,kind+' stock advances in memory');
 assert.equal(stock.untouched,kind==='quota',kind+' stock write witness');
 assert.equal(fixed.ok,false,kind+' failed');
 assert(fixed.untouched&&fixed.writes===0&&fixed.queues===0&&fixed.renders===0,kind+' preserved');
 assert.equal(fixed.active.rest,1234,kind+' clock');
 assert(fixed.identity);
}
for(const kind of ['normal','overlay','prior-overlay','health']){
 const r=run(safeEdit+'\n'+safeFinish,kind);
 assert(r.ok&&r.identity&&r.writes===1&&r.queues===1&&r.renders===1,kind+' next step');
 assert.equal(r.active.rest,0);
 assert.equal(r.active.restSetChoice,undefined);
 assert.equal(r.disk.items.p.data.active.logs.length,1);
 if(kind==='overlay'||kind==='prior-overlay'){
  assert.deepEqual(r.active.pendingSets,{calf:1});
  assert.deepEqual(r.active.adjusted,{k:'leg',n:2});
 }else assert.equal(r.active.adjusted,undefined);
}
const auto=run(safeEdit+'\n'+safeFinish,'added',false);
assert(!auto.ok&&auto.untouched&&auto.renders===0&&auto.active.rest===1234);
console.log(JSON.stringify({stockWitnesses:5,candidateRejected:5,candidateControls:4,automaticCallSite:1,limits:'isolated V8, no actual UI expiry or multi-tab concurrency'}));

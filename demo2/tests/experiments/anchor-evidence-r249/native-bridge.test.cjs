'use strict';
const assert=require('node:assert/strict');
const {test}=require('node:test');
const {createNativeBridge}=require('./native-bridge.cjs');
const start=1_798_000_000_000,dose={sets:2,reps:'8–12',rest:90};
function pair(){
 const a={start,sessionNumber:3,programId:'fictif',gym:'Garage QA',i:0,s:0,rest:0,plan:['row','dead'],originalPlan:['row','dead'],prescription:{row:dose},logs:[]};
 const cfg={at:start+1,owner:'alpha',venue:a.gym,station:'row-10',loadKind:'external',dose};
 const win=createNativeBridge(a,cfg);
 const log=(n,at)=>({k:'row',kg:40,feel:'normal',reason:null,setNumber:n,date:at,gym:a.gym,status:'complete'});
 const first={...a,s:1,rest:start+100001,logs:[log(1,start+10000)]};
 const resumed={...first,rest:0};
 const second={...resumed,i:1,s:0,rest:start+209500,logs:[...first.logs,log(2,start+119500)]};
 const archive={...second,i:2,rest:0,end:start+350000,closureKind:'finished',logs:[...second.logs,{k:'dead',durationSeconds:30}]};
 return {a,cfg,win,first,resumed,second,archive};
}
function warm(f,at=start+104500){
 assert.equal(f.win.log(f.first,'alpha'),true);
 assert.equal(f.win.resume(f.first,f.resumed,at,'alpha'),true);
 assert.equal(f.win.log(f.second,'alpha'),true);
 return f;
}
test('real r250 shapes: delayed resume still covers the observed minimum; native inputs untouched',()=>{
 const f=pair(),copy=JSON.stringify(f);
 warm(f);
 assert.equal(f.win.technique(f.second,start+126000,true,'alpha'),true);
 assert.equal(f.win.finish(f.archive,'alpha').station,'row-10');
 assert.equal(JSON.stringify(f),copy);
});
test('positive archive alone cannot replace station, clock and confirmation',()=>{
 const f=pair();
 assert.equal(f.win.finish(f.archive,'alpha'),null);
 warm(f);
 assert.equal(f.win.finish(f.archive,'alpha'),null);
});
test('an immediate resume before the deadline is not comparable and locks this proof',()=>{
 const f=pair();
 assert.equal(f.win.log(f.first,'alpha'),true);
 assert.equal(f.win.resume(f.first,f.resumed,start+100000,'alpha'),false);
 assert.equal(f.win.resume(f.first,f.resumed,start+105000,'alpha'),false);
 assert.equal(f.win.finish(f.archive,'alpha'),null);
});
test('no inserted sets, replayed logs or change of profile',()=>{
 for (const [changed,owner] of [['setAdjustments','alpha'],['resumeEvents','alpha'],['sharedInviteId','alpha'],['','beta']]){
  const f=pair();
  assert.equal(f.win.log(changed?{...f.first,[changed]:[{at:start+1}]}:f.first,owner),false);
 }
 const f=pair();assert.equal(f.win.log(f.first,'alpha'),true);assert.equal(f.win.log(f.first,'alpha'),false);
});
test('manual stop, shortened closure and unsupported load cannot create a receipt',()=>{
 const f=warm(pair());
 assert.equal(f.win.technique(f.second,start+126000,true,'alpha'),true);
 for(const a of [{...f.archive,closureKind:'interrupted'},{...f.archive,shortened:true},{...f.archive,logs:[...f.archive.logs,{k:'dead',feel:'pain'}]}]){
  assert.equal(f.win.finish(a,'alpha'),null);
 }
 assert.equal(f.win.finish(f.archive,'beta'),null);
 assert.equal(createNativeBridge(f.a,{...f.cfg,loadKind:'assistance'}),null);
});
test('rest edit or station map change cannot count as unchanged comparable interval',()=>{
 const f=pair();assert.equal(f.win.log(f.first,'alpha'),true);
 assert.equal(f.win.resume({...f.first,rest:f.first.rest+20000},f.resumed,start+125000,'alpha'),false);
 const g=pair();assert.equal(g.win.log(g.first,'alpha'),true);
 assert.equal(g.win.resume(g.first,{...g.resumed,gym:'other'},start+105000,'alpha'),false);
});
test('absent current owner never inherits the attested identity',()=>{
 const f=pair();
 assert.equal(f.win.log(f.first,undefined),false);
});

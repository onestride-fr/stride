'use strict';
const assert=require('node:assert/strict');
// Read-only design harness. Never changes an active session, selection or prescription.
function classify({compatible,newKeys,completedKeys,repeatDoseKeys,sessionSafe,hasSlots}){
 const out=(kind,keys=[])=>({kind,keys});
 if(!sessionSafe||!hasSlots)return out('blocked');
 const keys=a=>Array.isArray(a)&&a.every(k=>typeof k==='string'&&k.length>0);
 if(![compatible,newKeys,completedKeys,repeatDoseKeys].every(keys)||new Set(compatible).size!==compatible.length)return out('unproved');
 const frontier=new Set(compatible),done=new Set(completedKeys),dose=new Set(repeatDoseKeys);
 if(newKeys.some(k=>!frontier.has(k)||done.has(k))||repeatDoseKeys.some(k=>!frontier.has(k)))return out('unproved');
 if(newKeys.length)return out('new',[...new Set(newKeys)]);
 if(!frontier.size||compatible.some(k=>!done.has(k)))return out('exhaustion-unproved');
 const qualified=compatible.filter(k=>dose.has(k));
 return qualified.length?out('repeat-offer-only',qualified):out('repeat-dose-blocked');
}
const f={compatible:['row','lowrow'],newKeys:[],completedKeys:['row','lowrow'],repeatDoseKeys:['row','lowrow'],sessionSafe:true,hasSlots:true};
const check=(override,kind,keys=[])=>{const x={...f,...override},frozen=JSON.stringify(x);assert.deepEqual(classify(x),{kind,keys});assert.equal(JSON.stringify(x),frozen);};
check({},'repeat-offer-only',['row','lowrow']);
check({completedKeys:['row'],newKeys:['lowrow']},'new',['lowrow']);
for(const mode of ['planned','skipped','partial','unavailable','excluded','dose-blocked','family-member-only']){
 check({completedKeys:mode==='family-member-only'?['row','highrow']:['row']},'exhaustion-unproved');
}
check({repeatDoseKeys:['row']},'repeat-offer-only',['row']);
check({repeatDoseKeys:[]},'repeat-dose-blocked');
check({compatible:[],repeatDoseKeys:[]},'exhaustion-unproved');
check({sessionSafe:false,newKeys:['lowrow']},'blocked');
check({hasSlots:false},'blocked');
check({newKeys:['row']},'unproved');
check({compatible:['row','row']},'unproved');
console.log('15 classifier cases: novel first; strict exact completion; no write or execution.');

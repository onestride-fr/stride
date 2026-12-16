'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(process.argv[2]||'demo2/index.html','utf8');
const source=html.slice(html.indexOf('function strideCycleWorkTarget('),html.indexOf('function strideCycleLiveTarget('));
const day=86400000,now=40*day,k='incline',gym='QA',program={id:'prog',focus:'chest',started:day,gym};
const dose={k,sets:3,reps:'10–12',rest:60}, regs=()=>({strideGymConfirmed:true});
const history=[35,38].map(i=>({h:{programId:'prog',closureKind:'finished',gym,originalPlan:[k],originalPrescription:{[k]:dose},start:i*day,end:i*day+3600000,feedback:{difficulty:'easy',fatigue:'low'}},logs:[1,2,3].map(setNumber=>({k,gym,setNumber,date:i*day+60000*setNumber,status:'complete',kg:20,reps:10,feel:'easy'}))}));
const ctx={d:regs(),gyms:{[gym]:{present:[k],absent:[]}},gymName:()=>gym,exercisePresent:()=>true,safeAvailable:()=>true,strideJunior:()=>false,strideAtHome:()=>false,strideAge:()=>42,externalSportEvents:()=>[],
 strideProgressionDecision:()=>({state:'reps',target:11}),strideRecentAttemptDays:()=>structuredClone(history),recordedSessions:()=>[],strideRecentHealthSignal:()=>false,cyclePhase:()=>({phase:'build'})};
const calc=vm.runInNewContext(source+'\nstrideCycleTargetForRow',ctx);
let ok=0;
const result=(p=program,row=dose)=>calc(p,row,now);
function check(label,edit,action='none'){
 const prior={...ctx}; edit(); assert.equal(result()?.action||'none',action,label);Object.assign(ctx,prior);ok++;
}
check('eligible exact fixed station',()=>{},'reps');
check('confirmed exercise instead of generic inventory',()=>{ctx.gyms={QA:{present:['eq_press'],absent:[]}}});
check('material marked absent has precedence',()=>{ctx.gyms={QA:{present:[k],absent:[k]}}});
check('unsafe',()=>{ctx.safeAvailable=()=>false});
check('minor',()=>{ctx.strideAge=()=>17});
check('Maison',()=>{ctx.strideAtHome=()=>true});
check('restriction stops target only',()=>{ctx.d={...regs(),painExcluded:['other']}},'hold');
check('force or contrast',()=>{ctx.strideProgressionDecision=()=>({state:'hold_external'})},'hold');
for(const [label,edit] of Object.entries({
 'previous cycle':a=>a[0].h.programId='old',
 'added not baseline':a=>a[0].h.originalPlan=['press'],
 'no original route':a=>delete a[0].h.originalPlan,
 'no history':a=>a.length=0
}))check(label,()=>{ctx.strideRecentAttemptDays=()=>{const a=structuredClone(history);edit(a);return a}});
for(const [label,edit] of Object.entries({
 'different venue':a=>a[1].h.gym='Other',
 'different load':a=>a[1].logs.forEach(z=>z.kg=30),
 'extra assistance':a=>a[1].logs.forEach(z=>z.loadKind='assistance'),
 'changed rest':a=>a[0].h.originalPrescription[k]={...dose,rest:75},
 'unclosed':a=>a[0].h.closureKind='partial',
 'replacement':a=>a[0].h.skipEvents=[{k,replacement:'press'}],
 'missing numbered set':a=>a[0].logs.at(-1).setNumber=2,
 'after hiatus':a=>a[1].h.end=now-20*day,
 'other revision goals':a=>{a[0].h.start=day-1000}
}))check(label,()=>{ctx.strideRecentAttemptDays=()=>{const a=structuredClone(history);edit(a);return a}},'hold');
for(const [phase,count] of [['base',0],['build',1],['progress',1],['review',0]]) {
 ctx.cyclePhase=()=>({phase}); assert.equal(Number(result()?.action==='reps'),count,phase);ok++;
}
ctx.cyclePhase=()=>({phase:'build'}); assert.equal(result({ ...program,id:'new'})?.action,undefined);ok++;
assert.equal(result(program,{...dose,reps:'8 par côté'}),null);ok++;
console.log(`${ok} chapter 17 station/evidence tests; fixtures, not a native browser.`);

const orderSource=html.slice(html.indexOf('function strideCycleRepeatedTargetUnmet('),html.indexOf('function strideApplyCycleStrategy('));
ctx.strideCycleSample=vm.runInNewContext(source+'\nstrideCycleSample',ctx);
ctx.strideCycleAdditionalFixedStations=new Set(['incline','legext']);
const order=vm.runInNewContext(orderSource+'\nstrideCycleOfferOrder',ctx);
const missed=vm.runInNewContext(orderSource+'\nstrideCycleRepeatedTargetUnmet',ctx);
const pair=[{k:'press',action:'reps'},{k:'incline',action:'reps'},{k:'legext',action:'reps'}];
assert.equal(order(pair,()=>false)[0].k,'press');
assert.equal(order(pair,()=>true)[0].k,'incline');
assert.equal(pair[0].k,'press');
assert.equal(order([{k:'press',action:'load'},pair[1]],()=>true)[0].k,'press');
assert.equal(order([pair[0],{k:'incline',action:'hold'}],()=>true)[0].k,'press');
const expected={action:'reps',slot:1,target:11,kg:20};
function paired(edit){return structuredClone(history).map((a,i)=>{
 a.h.originalPrescription[k]={...dose,cycleTarget:{...expected}};
 if(edit)edit(a,i);
 return a;
});}
ctx.strideRecentAttemptDays=()=>paired();
assert.equal(missed(k,{...dose,cycleTarget:expected},program,now,gym),true);
for(const edit of [(a,i)=>{if(i)a.logs[0].reps=11},(a,i)=>{if(i)a.h.originalPrescription[k].cycleTarget.slot=2},(a,i)=>{if(i)a.h.originalPrescription[k].cycleTarget.action='hold'},(a,i)=>{if(i)a.h.gym='Other'},(a,i)=>{if(i)a.h.closureKind='partial'}]){
 ctx.strideRecentAttemptDays=()=>paired(edit);
 assert.equal(missed(k,{...dose,cycleTarget:expected},program,now,gym),false);
}
console.log('11 separate tests for credit ordering and actually unattained targets.');

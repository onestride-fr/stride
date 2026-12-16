'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const source=fs.readFileSync(process.argv[2]||path.join(__dirname,'..','index.html'),'utf8');
const ui=fs.readFileSync(path.join(__dirname,'..','stride-session-ui.js'),'utf8').replaceAll('\r\n','\n');
const raw=`
const E=Object.fromEntries(['hip','glutebridge','kick','cablekick','abduct','leg','legext','pec','row','lat','shoulder','hip2','hip3','hip4','cool'].map(k=>[k,[k]]));
const ms={hip:'glutes',glutebridge:'glutes',kick:'glutes',cablekick:'glutes',abduct:'glutes',leg:'quads',legext:'quads',pec:'chest',row:'back',lat:'back',shoulder:'shoulders',hip2:'glutes',hip3:'glutes',hip4:'glutes'};
const muscleFor=k=>ms[k],goalMuscles={glutes:['glutes']},strideUsesEffortClock=k=>k==='cool',strideCompound=k=>k==='leg';
const strideRestWithinExercise=a=>a.logs.at(-1)?.k===a.plan[a.i];
const p={id:'fake',focus:'glutes'}; let deny=new Set(),unconfirmed=new Set(['legext']),recentMute=false,forceNoBudget=false;
const strideRestProgramContext=()=>p,strideAtHome=()=>false,safeAvailable=k=>!deny.has(k),exercisePresent=k=>!unconfirmed.has(k);
const equipmentDeps={legext:['machine'],hip2:['machine']}, timedMinutes={cool:3};
const strideSeriesMinutes=(n)=>n*2.5, externalExposure=()=>({muscles:[],hard:recentMute}),recentMuscles=()=>new Set(),weeklyCounts=()=>({}),strideSeriesLogged=z=>z.status==='complete';
const muscleCredits=k=>({[muscleFor(k)]:1}),hardFatigue=()=>false,readinessState=()=>({factor:1}),eventContext=()=>({factor:1});
const strideSeriesBudget=(p,[k],now,o)=>forceNoBudget||o.factor<.75||o.counts.glutes>=7?[]:[{k,sets:2,minutes:5}];
const now=Date.now(),dose={sets:2,minutes:5};
const make=()=>({plan:['hip','leg','cool'],originalPlan:['hip','leg','cool'],prescription:{hip:dose,leg:dose},originalPrescription:{hip:{sets:4},leg:{sets:1}},i:0,s:1,rest:now+60000,start:now-1200000,mins:55,logs:[{k:'hip',status:'complete'}]});
let active=make(), calls=[],buttons={},dialogStatus={};
const d={active},esc=x=>x,strideExerciseTitle=k=>k,strideMuscleBadge=k=>'<small>'+k+'</small>';
const document={createElement:()=>({dataset:{},setAttribute(){}})};
const trigger={closest:()=>({querySelector:()=>null,append:note=>calls.push(note.textContent)})};
const strideMannequinEntry=k=>({images:[{url:k+'.webp'}]});
const strideOpenExerciseGallery=images=>calls.push('preview:'+images[0].title);
class IntersectionObserver {observe(){} disconnect(){}}
function strideRecoveryDialog(id,title,trigger,a,html){
 const options={
  closest:()=>null,
  set innerHTML(markup){
   buttons.pick=Array.from(markup.matchAll(/data-rest-pick="([0-9]+)"/g),m=>({dataset:{restPick:m[1]}}));
   buttons.art=Array.from(markup.matchAll(/data-stride-picker-art="([^"]+)"/g),m=>({
    dataset:{stridePickerArt:m[1]},querySelector:()=>({}),addEventListener(type,fn){this[type]=fn}
   }));
  },
  querySelectorAll:sel=>sel==='[data-stride-picker-art]'?buttons.art:buttons.pick
 };
 buttons.confirm={};
 const dlg={close(){calls.push('close')},querySelector:sel=>sel==='[data-rest-options]'?options:sel==='[data-rest-confirm]'?buttons.confirm:dialogStatus};
 calls.push(html);return {dlg,valid:()=>true,changed:()=>calls.push('changed')};
}
function strideCommitRecoveryEdit(a,edit){edit(a); return true;}
const keys=a=>strideRestProgramCandidates(a,now).map(z=>z.k);
let rows=keys(active);expected.deepEqual(rows,['abduct','cablekick','hip2']);
expected(!rows.some(k=>['pec','row','lat','shoulder','legext','glutebridge'].includes(k)));
active.skipEvents=[{k:'kick',replacement:'hip2'}];active.temporaryUnavailable=['hip3'];unconfirmed.add('hip2');
expected.deepEqual(keys(active),['abduct','hip4']);
deny.add('hip4'); expected.deepEqual(keys(active),['abduct']);
strideOpenRestInsert(null);buttons.art[0].click();expected.equal(calls.at(-1),'preview:abduct');expected(!active.plan.includes('abduct'));
const until=active.rest;expected(buttons.confirm.disabled);buttons.pick[0].checked=true;buttons.pick[0].onchange();expected(!buttons.confirm.disabled);buttons.confirm.onclick();expected.deepEqual(active.plan,['hip','abduct','leg','cool']);expected.equal(active.rest,until);
active=d.active=make();active.i=1;active.s=0;expected(strideApplyRestInsert(active,[strideRestProgramCandidates(active,now)[0]]));expected.deepEqual(active.plan,['hip','abduct','leg','cool']);expected.equal(active.i,1);
active=d.active=make();forceNoBudget=true;expected.deepEqual(keys(active),[]);strideOpenRestInsert(trigger);expected(calls.at(-1).includes('Aucune série supplémentaire adaptée'));
forceNoBudget=false;recentMute=true;expected.deepEqual(keys(active),[]);recentMute=false;
// REC-001 / BONUS-001: a short slot alone cannot suppress a voluntary choice.
active.mins=25;expected.deepEqual(keys(active),['abduct','cablekick','hip3']);
forceNoBudget=true;expected.deepEqual(keys(active),[]);forceNoBudget=false;
const before=JSON.stringify(active),stale=strideRestProgramCandidates(active,now);
deny.add('abduct');expected(!strideApplyRestInsert(active,stale));expected.equal(JSON.stringify(active),before);deny.delete('abduct');
deny.clear();active=d.active=make();p.sessions=[{plan:['abduct', 'fictitiousDynamicSlot']}];
d.strideSessionOrders={'["program","fake",1,55,"Fictif"]':['kick'],'["program","another",1,55,"Fictif"]':['hip4']};
expected.deepEqual(keys(active),['hip3','hip4']);expected.deepEqual(p.sessions,[{plan:['abduct','fictitiousDynamicSlot']}]);
active=d.active=make();p.sessions=[];d.strideSessionOrders={};unconfirmed.delete('hip2');
const rows2=strideRestProgramCandidates(active,now);
expected.equal(rows2.length,3);expected(!strideApplyRestInsert(active,[rows2[0],rows2[0]]));
expected(strideApplyRestInsert(active,rows2));expected.deepEqual(active.plan,['hip','abduct','cablekick','hip2','leg','cool']);
expected.deepEqual(active.originalPlan,['hip','leg','cool']);
return 'Rest checks: glutes, material, aliases, no padding, staged budget, visual preview, insertion and timer.';
`;
const code=['strideRestInsertSlots','stridePickerArtwork','strideBindPickerArtwork','strideRestComplementFamily','strideRestComplementScores','strideRestKnownProgramKeys','strideRestProgramCandidates','strideApplyRestInsert','strideOpenRestInsert'].map(n=>{
 const html=n.includes('Picker')?ui:source;
 const s=html.indexOf('function '+n+'('),e=html.indexOf('\n}',s);assert(s>=0&&e>s);return html.slice(s,e+2);
}).join('\n');
console.log(new Function('expected',code+'\n'+raw)(assert));

'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.join(__dirname,'..');
const inline=fs.readFileSync(path.join(root,'index.html'),'utf8');
const external=fs.readFileSync(path.join(root,'stride-session-ui.js'),'utf8');
const section=(src,start,end)=>src.slice(src.indexOf(start),src.indexOf(end,src.indexOf(start)));
class Element {
 constructor(tag){this.tag=tag;this.children=[];this.handlers={};this.open=false;this.disabled=false;this.textContent='';}
 append(...nodes){this.children.push(...nodes);}
 addEventListener(name,fn){this.handlers[name]=fn;}
 click(){if(!this.disabled)this.handlers.click?.();}
 showModal(){this.open=true;dialog=this;}
 close(){this.open=false;this.handlers.close?.();}
 remove(){if(dialog===this)dialog=null;}
}
let dialog,timeouts,active,renderCount,saveCount,replacements,feel,returnButton,documentEvent;
const doc={
 body:new Element('body'),
 createElement:tag=>new Element(tag),
 getElementById:id=>id==='strideQuickModal'?dialog:id==='feel'?feel:null,
 querySelectorAll:selector=>selector==='.stride-busy-return'?[returnButton]:[],
 addEventListener:(name,fn)=>{documentEvent[name]=fn}
};
const setup=()=>new vm.Script([
 section(inline,'function strideQuickModal(', 'function strideOccupiedCandidate('),
 section(inline,'function strideOccupiedCandidate(', 'function strideBusyAbandon('),
 section(external,'function strideRestWithinExercise(', 'function strideRestNextMarkup('),
 section(external,'function strideBusyReturnOptions(', 'let strideWakeSentinel='),
 '({strideQuickOccupied,strideChooseBusyReturn,strideBusyReturnMarkup})'
].join('\n')).runInNewContext({
 document:doc,setTimeout:fn=>{timeouts.push(fn)},d:{active},page:'train',app:{contains:()=>true},
 strideQuickHasEquipment:k=>Boolean(k),safeAvailable:k=>Boolean(k),strideExerciseTitle:k=>k,
 coachScreenAllows:()=>true,readinessState:()=>({level:'go'}),
 resumeDeferred:a=>{const k=a.plan[a.i];a.s=a.pendingSets?.[k]||0;if(a.pendingSets)delete a.pendingSets[k];},
 strideQuickAdapt:(a,k,reason)=>{replacements.push([k,reason]);},strideBusyAbandon:()=>{},
 save:()=>{saveCount++;},render:()=>{renderCount++;}
});
const reset=(plan=['press','bike','row'],s=0)=>{
 dialog=null;timeouts=[];active={plan,i:0,s,logs:[],pendingSets:{},occupiedAttemptAt:{},deferred:[],skipEvents:[]};
 replacements=[];renderCount=0;saveCount=0;feel={value:'normal'};returnButton={removed:false,remove(){this.removed=true;}};documentEvent={};
 return setup();
};
const buttons=()=>dialog.children.filter(x=>x.tag==='button');
const button=label=>buttons().find(x=>x.children[0]?.textContent===label);
function ready(){const actions=timeouts.splice(0);actions.forEach(fn=>fn());}
function defer(api){
 api.strideQuickOccupied();
 ready();button('Confirmer : machine occupée').click();
}
// Accidental Occupé and immediate follow-through don't mutate a session.
let api=reset();
api.strideQuickOccupied();
assert.equal(button('Confirmer : machine occupée').disabled,true);
button('Confirmer : machine occupée').click();
assert.deepEqual(active.plan,['press','bike','row']);
assert.equal(saveCount,0);
button('Annuler').click();
assert.deepEqual(active.plan,['press','bike','row']);
// Confirmation preserves logged sets; explicit immediate undo restores order and count.
api=reset(['press','bike','row'],2);active.logs.push({k:'press'},{k:'press'});
defer(api);
assert.deepEqual(active.plan,['bike','press','row']);
assert.equal(active.pendingSets.press,2);
assert.equal(active.logs.length,2);
api.strideChooseBusyReturn();
assert.deepEqual(active.plan,['bike','press','row']);
ready();button('Annuler « Occupé » et revenir').click();
assert.deepEqual(active.plan,['press','bike','row']);
assert.equal(active.s,2);
assert.equal(active.logs.length,2);
assert.equal(active.skipEvents.length,0);
// If the subsequent timer starts after the dialog opens, stale confirmation cannot interrupt it.
api=reset();defer(api);
api.strideChooseBusyReturn();ready();
const timer={index:0,k:'bike',start:100,end:360100};active.cardioTimer=timer;
const renderBefore=renderCount;
button('Annuler « Occupé » et revenir').click();
assert.equal(active.cardioTimer,timer);
assert.deepEqual(active.plan,['bike','press','row']);
assert.equal(renderCount,renderBefore);
assert.equal(returnButton.removed,true);
assert.equal(active.pendingSets.press,0);
// A typed load/reps or changed effort counts as starting and never triggers a repaint.
api=reset();defer(api);
const input={id:'kg',value:'42'};
documentEvent.input({target:input});
api.strideChooseBusyReturn();
assert.equal(button('Annuler « Occupé » et revenir'),undefined);
const rendersWithDraft=renderCount;
ready();button('Garder l’exercice en cours').click();
assert.equal(input.value,'42');
assert.equal(renderCount,rendersWithDraft);
assert.deepEqual(active.plan,['bike','press','row']);
// Validated sets and rest survive machine release.
api=reset(['press','bike','row'],1);active.logs.push({k:'press'});
defer(api);active.logs.push({k:'bike'});active.s=1;active.rest=123456;
api.strideChooseBusyReturn();
assert.equal(button('Annuler « Occupé » et revenir'),undefined);
ready();button('Garder l’exercice en cours').click();
assert.equal(active.rest,123456);
assert.equal(active.s,1);
assert.equal(active.pendingSets.press,1);
assert.equal(active.logs.length,2);
// Multiple deferrals remain independently selectable without interrupting the current exercise.
api=reset();defer(api);defer(api);
assert.deepEqual(active.plan,['row','bike','press']);
api.strideChooseBusyReturn();ready();button('press').click();
assert.deepEqual(active.plan,['row','bike','press']);
assert.equal(Object.hasOwn(active.occupiedAttemptAt,'press'),false);
assert.equal(Object.hasOwn(active.occupiedAttemptAt,'bike'),true);
assert.equal(returnButton.removed,false);
assert.match(api.strideBusyReturnMarkup(active),/Machine libérée/);
// A repeated Occupé with no next candidate cannot silently replace the exercise.
api=reset(['press','bike']);defer(api);api.strideQuickOccupied();
assert.equal(button('Remplacer cet exercice').disabled,true);
button('Remplacer cet exercice').click();
assert.equal(replacements.length,0);
button('Annuler').click();assert.deepEqual(active.plan,['bike','press']);
// Occupé cannot drop the currently running stopwatch.
api=reset(['bike','row']);
active.cardioTimer={index:0,k:'bike',start:100,end:360100};
api.strideQuickOccupied();
assert.equal(dialog.children[0].textContent,'Chrono en cours');
assert.equal(buttons().length,1);
assert.deepEqual(active.plan,['bike','row']);
assert.equal(active.logs.length,0);
assert.equal(active.cardioTimer.end,360100);
// The recovery screen must not invite switching machines between sets.
api=reset(['press','bike','row']);defer(api);
active.logs.push({k:'bike'});active.s=1;active.rest=Date.now()+45000;
assert.equal(api.strideBusyReturnMarkup(active,true),'');
assert.match(api.strideBusyReturnMarkup(active),/Machine libérée/);
active.logs.splice(-1,1,{k:'row'}); // Previous exercise is different.
assert.match(api.strideBusyReturnMarkup(active,true),/Machine libérée/);
active.s=2; // The next exercise may itself be deferred with sets remaining.
assert.match(api.strideBusyReturnMarkup(active,true),/Machine libérée/);
active.partial=true;
assert.equal(api.strideBusyReturnMarkup(active,true),'');
console.log('PASS Occupé : confirmation, reports, annulation sûre, séries, chronos et visibilité en récupération.');

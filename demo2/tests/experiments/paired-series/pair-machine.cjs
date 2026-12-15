'use strict';
// Experimental state machine; not imported by the public Coach.
const VERSION=1;
const KEYS=Object.freeze(['dbpress','dbrow']);
const phases=new Set(['work','transition','rest','paused','complete','ordinary','blocked']);
const validInt=(n,a,b)=>Number.isSafeInteger(n)&&n>=a&&n<=b;
const nextMove=s=>({key:KEYS[s.next],set:s.done[s.next]+1,round:s.done[s.next]+1});
function stateOK(s){
 if(!s||s.version!==VERSION||typeof s.workoutId!=='string'||!s.workoutId||!validInt(s.rounds,2,3)||
    !validInt(s.transitionSeconds,20,45)||!validInt(s.restSeconds,75,120)||!Array.isArray(s.done)||s.done.length!==2||
    !s.done.every(n=>validInt(n,0,s.rounds))||!validInt(s.next,0,1)||!validInt(s.rev,0,10000)||!phases.has(s.phase))return false;
 if(s.done[0]<s.done[1]||s.done[0]>s.done[1]+1)return false;
 const finished=s.done[1]===s.rounds;
 if(finished&&s.phase!=='complete'||!finished&&s.phase==='complete')return false;
 if(['work','transition','rest','paused'].includes(s.phase)&&s.next!==(s.done[0]===s.done[1]?0:1))return false;
 if(s.phase==='paused'&&(!['work','transition','rest'].includes(s.from)||!validInt(s.leftMs,0,s.restSeconds*1000)))return false;
 if(['transition','rest'].includes(s.phase)&&!Number.isSafeInteger(s.dueAt))return false;
 if(s.phase==='transition'&&s.next!==1||s.phase==='rest'&&s.next!==0)return false;
 return true;
}
function eligibleProfile(c){
 return c?.level==='advanced'&&validInt(c.age,18,120)&&['muscle','upper','balanced'].includes(c.goal)&&
  c.safety==='clear'&&c.energy==='ready'&&c.noUpcomingEvent===true;
}
function start(config){
 const c=config||{}, eligible=c.optIn===true&&eligibleProfile(c)&&
  c.singleStationConfirmed===true&&Array.isArray(c.familiar)&&
  KEYS.every(k=>c.familiar.includes(k))&&Array.isArray(c.slots)&&
  c.slots.length===2&&c.slots.every((x,i)=>x?.key===KEYS[i]&&x.format==='reps'&&x.sets===c.rounds&&x.basis===(i===1?'per_side':'total'))&&
  typeof c.workoutId==='string'&&c.workoutId.length>0;
 if(!eligible)return null;
 const s={version:VERSION,workoutId:c.workoutId,rounds:c.rounds,transitionSeconds:c.transitionSeconds??30,
  restSeconds:c.restSeconds??90,done:[0,0],next:0,rev:0,phase:'work'};
 return stateOK(s)?s:null;
}
function advance(s,e){
 const fail=reason=>({ok:false,reason,state:s});
 if(!stateOK(s))return fail('invalid_state');
 if(!e||e.ticket!==s.rev||e.workoutId!==s.workoutId)return fail('stale_event');
 if(!validInt(e.now,0,Number.MAX_SAFE_INTEGER-120000))return fail('invalid_clock');
 if(['complete','ordinary','blocked'].includes(s.phase))return fail('finished');
 const done=s.done.slice(),base={...s,done,rev:s.rev+1};delete base.from;delete base.leftMs;delete base.dueAt;
 const pass=(state,extra={})=>stateOK(state)?{ok:true,state,...extra}:fail('invalid_transition');
 if(e.type==='pain'||e.type==='unusual_symptom')return pass({...base,phase:'blocked'},{action:'stop'});
 if(e.type==='equipment_unavailable'||e.type==='leave'){
  if(e.type==='equipment_unavailable'&&!KEYS.includes(e.key))return fail('unknown_exercise');
  return pass({...base,phase:'ordinary'},{
   action:'switch_after_review',
   // The app may offer to finish these sets in the normal sequence. No automatic substitution.
   remaining:KEYS.map((key,i)=>({key,nextSet:done[i]+1,count:s.rounds-done[i],unavailable:e.type==='equipment_unavailable'&&key===e.key})).filter(x=>x.count>0)
  });
 }
 if(e.type==='pause'&&s.phase!=='paused'){
  const leftMs=s.phase==='work'?0:Math.min((s.phase==='transition'?s.transitionSeconds:s.restSeconds)*1000,Math.max(0,s.dueAt-e.now));
  return pass({...base,phase:'paused',from:s.phase,leftMs},{action:'pause'});
 }
 if(e.type==='resume'&&s.phase==='paused'){
  const state={...base,phase:s.from};
  if(state.phase!=='work')state.dueAt=e.now+s.leftMs;
  return pass(state,{action:'resume'});
 }
 if(e.type==='continue'&&['transition','rest'].includes(s.phase)){
  if(e.now<s.dueAt&&e.earlyOptIn!==true)return fail('timer_running');
  return pass({...base,phase:'work'},{action:'show_work',move:nextMove(base)});
 }
 if(e.type!=='set'||s.phase!=='work')return fail('not_work');
 const move=nextMove(s);
 if(e.key!==move.key||e.set!==move.set||!validInt(e.reps,1,50)||!Number.isFinite(e.kg)||e.kg<0||
    !['easy','normal','hard'].includes(e.feel))return fail('invalid_set');
 if(s.next===1&&e.bothSides!==true)return fail('side_count_unconfirmed');
 if(e.feel==='hard'&&e.keepPairing!==true){
  done[s.next]++;
  // Keep the valid series, but break pairing before adding more fatigue.
  if(done[1]===s.rounds)return pass({...base,phase:'complete'},{action:'complete',logged:{...move,basis:s.next===1?'per_side':'total',reps:e.reps,kg:e.kg,feel:e.feel,at:e.now}});
  return pass({...base,phase:'ordinary'},{action:'switch_after_review',logged:{...move,basis:s.next===1?'per_side':'total',reps:e.reps,kg:e.kg,feel:e.feel,at:e.now},
    remaining:KEYS.map((key,i)=>({key,nextSet:done[i]+1,count:s.rounds-done[i],unavailable:false})).filter(x=>x.count>0)});
 }
 done[s.next]++;
 const logged={...move,basis:s.next===1?'per_side':'total',reps:e.reps,kg:e.kg,feel:e.feel,at:e.now};
 if(done[1]===s.rounds)return pass({...base,phase:'complete'},{action:'complete',logged});
 const next=s.next===0?1:0,phase=next?'transition':'rest',seconds=next?s.transitionSeconds:s.restSeconds;
 return pass({...base,next,phase,dueAt:e.now+seconds*1000},{action:phase,logged,next:nextMove({...base,next})});
}
module.exports=Object.freeze({VERSION,KEYS,eligibleProfile,start,advance,stateOK});


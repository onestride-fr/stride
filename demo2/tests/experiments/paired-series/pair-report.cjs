'use strict';
// Research summary, never rewrites journal, eligibility, or aggregate stats.
// A unilateral set can contain two sides while remaining one journal set.
const KEYS=new Map([['dbpress','total'],['dbrow','per_side']]);
const isCount=x=>Number.isSafeInteger(x)&&x>=1&&x<=50;
function pairJournalReport(logs){
 if(!Array.isArray(logs))return {ok:false,reason:'invalid_logs'};
 const blocks=new Map(),seen=new Set();
 for(const x of logs){
  if(!x||!Object.hasOwn(x,'pairTicket'))continue; // do not infer missing legacy semantics
  const p=x.pairTicket,k=x.k,basis=KEYS.get(k),round=x.pairRound;
  if(typeof p!=='string'||!p||p.length>160||!basis||x.repetitionBasis!==basis||!isCount(x.reps)||
     !Number.isInteger(round)||round<1||round>3||x.setNumber!==round||x.status!=='complete'||
     x.loadKind==='assistance'||!Number.isFinite(x.kg)||x.kg<0)return {ok:false,reason:'invalid_pair_log'};
  const key=JSON.stringify([p,k,round]);if(seen.has(key))return {ok:false,reason:'duplicate_pair_log'};
  seen.add(key);
  const block=blocks.get(p)||{completeSets:0,totalRepetitions:0,rounds:[]};
  const cell=(block.rounds[round-1]??={round,steps:[]});
  cell.steps.push({exercise:k,repetitionBasis:basis,repsEntered:x.reps,loadPerDumbbellKg:x.kg,repsAllSides:x.reps*(basis==='per_side'?2:1)});
  block.completeSets++;
  block.totalRepetitions+=cell.steps.at(-1).repsAllSides;blocks.set(p,block);
 }
 const rows=[...blocks].map(([ticket,row])=>({ticket,...row,rounds:row.rounds.filter(Boolean).map(r=>({...r,steps:r.steps.slice().sort((a,b)=>a.exercise.localeCompare(b.exercise))}))}));
 return {ok:true,blocks:rows,completedPairSets:rows.reduce((n,x)=>n+x.completeSets,0),totalRepetitions:rows.reduce((n,x)=>n+x.totalRepetitions,0)};
}
module.exports={pairJournalReport};

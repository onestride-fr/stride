'use strict';
const DAY=86400000;
function advise(history,{now,key,venue,station,sets,lo,hi,rest,experience,restricted,goal,active}={}){
 const answer=(phase,evidence=0)=>({phase,evidence});
 if(active||restricted||!['strength','muscle','balanced'].includes(goal)||!key||!venue||!station||
    !Number.isFinite(now)||!Number.isInteger(sets)||sets<2||sets>5||!Number.isInteger(lo)||!Number.isInteger(hi)||lo<3||hi<=lo||hi>20||
    !Number.isFinite(rest)||rest<45||!['beginner','regular','advanced'].includes(experience)||!Array.isArray(history))return answer('abstain');
 const relevant=history.filter(x=>x?.key===key);
 if(relevant.some(x=>!Number.isFinite(x.at)||x.at>now))return answer('abstain');
 const sorted=relevant.filter(x=>x.at>=now-56*DAY).sort((a,b)=>a.at-b.at);
 const matches=x=>x.venue===venue&&x.station===station&&x.sets===sets&&x.lo===lo&&x.hi===hi&&x.rest===rest&&
  x.direct===true&&x.closed===true&&x.loadKind==='external'&&Number.isFinite(x.kg)&&x.kg>0&&
  ['easy','normal','hard'].includes(x.feel)&&typeof x.techniqueOk==='boolean'&&Array.isArray(x.reps)&&
  x.reps.length===sets&&x.reps.every(n=>Number.isInteger(n)&&n>0&&n<=hi);
 if(!sorted.length||now-sorted.at(-1).at>14*DAY)return answer('observe');
 if(sorted.some(x=>x.pain===true&&now-x.at<=28*DAY))return answer('safety');
 if(!matches(sorted.at(-1)))return answer('observe');
 const base=sorted.at(-1),series=[];
 for(let i=sorted.length-1;i>=0;i--){
  const x=sorted[i], newer=series[0];
  if(!matches(x)||x.kg!==base.kg||newer&&(newer.at-x.at<2*DAY||newer.at-x.at>14*DAY))break;
  series.unshift(x);
 }
 const n=series.length,tail=series.slice(-2);
 if(tail.length===2&&tail.every(x=>x.feel==='hard'||!x.techniqueOk||Math.min(...x.reps)<lo))return answer('recover_review',n);
 if(tail.some(x=>x.feel==='hard'||!x.techniqueOk||Math.min(...x.reps)<lo))return answer('consolidate',n);
 const min=experience==='beginner'?3:2,recent=series.slice(-min);
 if(recent.length===min&&recent.every(x=>x.feel!=='hard'&&x.techniqueOk&&x.reps.every(r=>r===hi)))return answer('consider_small_increment',n);
 if(n>=4&&series.at(-1).at-series[0].at>=21*DAY&&series.slice(-4).every(x=>x.reps.join()===base.reps.join()))return answer('plateau_review',n);
 if(n>=2&&Math.min(...base.reps)<hi)return {...answer('one_more_rep_same_load',n),suggestedSet:base.reps.findIndex(x=>x<hi)+1};
 return answer(n>=2?'consolidate':'observe',n);
}
module.exports={advise,DAY};

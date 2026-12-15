'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const [file,out,mode='B']=process.argv.slice(2);
assert(['B','A-and-B','B-curl'].includes(mode));
let h=fs.readFileSync(file,'utf8');
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
assert.equal(sha(h),'9aabcb61fdc7825f43808c92b0a64308ece50833cb15263f10bbe33edd7765b8');
function edit(a,b){assert.equal(h.split(a).length,2,a);h=h.replace(a,b);}
const helper=`
function strideQaPecDeltoidTrade(p,kind,now,pool,baseline,options){
 if(location.hostname!=='127.0.0.1'||!['upperB'${mode==='A-and-B'?",'upperA'":''}].includes(kind))return null;
 if(!baseline.some(r=>r.k==='press'&&r.sets>=2)||baseline.some(r=>muscleFor(r.k)==='shoulders'))return null;
 const week=Math.floor(p.completed/p.frequency)*p.frequency;
 if(kind==='upperB'){
  const middle=week+1; // ordinal of the first upper session in this three-day week
  const same=(d.history||[]).filter(h=>h.programId===p.id&&h.sessionNumber===middle&&!h.once&&!h.supplemental&&!h.isSharedWorkout);
  if(same.length!==1)return null;
  const earlier=same[0],venue=gymName();
  if(earlier.sessionKind!=='upperA'||earlier.closureKind!=='finished'||earlier.gym!==venue||earlier.originalGym&&earlier.originalGym!==venue||
     !Number.isFinite(earlier.end)||earlier.end>now||earlier.end<now-7*86400000||
     !strideComparableProgramSample(earlier)||earlier.feedback.fatigue==='high'||
     (earlier.resumeEvents||[]).some(x=>x.fromGym!==venue||x.toGym!==venue))return null;
  const good=earlier.logs.filter(z=>z?.gym===venue&&z.status==='complete'&&Number.isInteger(z.reps)&&z.reps>0&&z.feel!=='pain');
  if(good.some(z=>muscleFor(z.k)==='shoulders')||!good.some(z=>muscleFor(z.k)==='back'))return null;
 }
 const old=baseline.find(x=>x.k==='tri'&&x.sets>=2)${mode==='B-curl'?"||baseline.find(x=>x.k==='curl'&&x.sets>=2&&baseline.some(r=>muscleFor(r.k)==='back'))":''};
 if(!old)return null;
 const chosen=['lateral','dblateral','rear'].find(k=>exercisePresent(k)&&safeAvailable(k));
 if(!chosen)return null;
 const order=pool.filter(k=>k!==chosen).flatMap(k=>k===old.k?[old.k,chosen]:[k]);
 const rows=strideSeriesBudget(p,order,now,{...options,maxExercises:options.maxExercises+1,qaColdCeil:{...options.qaColdCeil,[old.k]:old.sets-1,[chosen]:1}});
 const next=rows.find(r=>r.k===chosen);
 const reduced=rows.find(r=>r.k===old.k);
 if(!next||next.sets!==1||reduced?.sets!==old.sets-1||next.minutes+reduced.minutes>old.minutes+4||rows.length!==baseline.length+1||
    !baseline.every(b=>b===old||rows.some(r=>r.k===b.k&&r.sets===b.sets&&r.reps===b.reps&&r.rest===b.rest&&r.minutes===b.minutes)))return null;
 return {rows,from:old.k,to:chosen,partial:true};
}
`;
const fn='function coachPrescription(mins,p,now=Date.now(),opts={}){';
edit(fn,helper+fn);
edit('let strideLowerRows=allocateStrideLower(pool);',`let strideLowerRows=allocateStrideLower(pool);
const qaPecTrade=qaPecWeek&&!opts.futurePreview?strideQaPecDeltoidTrade(p,kind,now,pool,strideLowerRows,strideLowerOptions):null;
if(qaPecTrade)strideLowerRows=qaPecTrade.rows;`);
edit('...(qaPecWeek?{qaPecWeek}:{})}', '...(qaPecWeek?{qaPecWeek}:{}),...(qaPecTrade?{qaPecTrade:{from:qaPecTrade.from,to:qaPecTrade.to}}:{})}');
fs.writeFileSync(out,h);
console.log(sha(h));

'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto');
const [src,out]=process.argv.slice(2);
let h=fs.readFileSync(src,'utf8');
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
assert(['908b65cbb98e1f0e25ae6f5455ee28c57cd3d4b4dcbd549191204d68f21edbed','783b3a25bd6b9843d1d7a5f526a15f39e68aa0689b26c878b87573c0e870d67e'].includes(sha(h)));
function edit(a,b){assert.equal(h.split(a).length,2,a);h=h.replace(a,b);}
const anchor='function coachPrescription(mins,p,now=Date.now(),opts={}){';
edit(anchor,`const strideQaAnchorStation=Object.freeze({
 press:'push',incline:'push',dbpress:'push',barbench:'push',
 row:'row',lowrow:'row',lat:'lat',cablelatbar:'lat',
 leg:'knee',hack:'knee',hip:'hinge',hipglute:'hinge'
});
function strideQaIntentAnchors(p,kind,pool){
 const by=pat=>pool.find(k=>strideQaAnchorStation[k]===pat&&exercisePresent(k)&&safeAvailable(k));
 const ordered=(...patterns)=>patterns.map(by).filter(Boolean);
 if(['lowerA','lowerB','lowerFocus','lowerSplit'].includes(kind)){
  if(!['glutes','legs','balanced'].includes(p.focus))return [];
  return p.focus==='legs'?ordered('knee','hinge'):ordered('hinge','knee');
 }
 if(!['upperA','upperB','fullA','fullB'].includes(kind))return [];
 const pull=kind==='upperB'||kind==='fullB'?['lat','row']:['row','lat'];
 if(p.focus==='back')return ordered(...pull);
 if(p.focus==='glutes')return kind.startsWith('full')?ordered('hinge','knee'):[];
 if(p.focus==='legs')return kind.startsWith('full')?ordered('knee','hinge'):[];
 if(p.focus==='balanced'&&kind.startsWith('full'))return ordered(kind==='fullB'?'hinge':'knee', ...pull, 'push');
 return ['chest','upper','balanced'].includes(p.focus)?ordered('push', ...pull):[];
}
function strideQaAnchorOrigin(p,now,opts,mins,ctx){
 if(location.hostname!=='127.0.0.1'||!p?.id||d.program?.id!==p.id||d.active||p.trial||p.onceKind||p.closed||
    p.gym!==gymName()||d.strideGymConfirmed!==true||gyms[gymName()]?.archived||d.strideSeriesPreference||
    ![2,3].includes(p.frequency)||mins<30||mins>60||strideAtHome()||!(strideAge()>=18)||strideIntroWeek(p)||
    strideProgramLayout(p)||p.stridePendingLayout||
    !['beginner','regular','advanced'].includes(d.level)||
    !['chest','back','glutes','legs','upper','balanced'].includes(p.focus)||
    p.secondary?.some(k=>!['fat','balanced','maintenance','muscle'].includes(k))||
    ctx.factor!==1||ctx.tired||ctx.protectRecent||ctx.ready.factor!==1||ctx.event.stage!=='none'||
    ctx.ext.hard||ctx.ext.muscles.size||opts.forceCheck||opts.chooseTraining||opts.curlShadow||
    (d.coachRestrictions||[]).length||(d.movementRestrictions||[]).length||(d.painExcluded||[]).length||
    !coachScreenAllows(d.coachScreen)||hardFatigue(now)||strideRecentHealthSignal(now)||strideGymJournalIssue(d.program))return '';
 const token=JSON.stringify([p.id,gymName(),strideVolumeGoalKey(p),p.strideVolumeGoalChangedAt??null,p.frequency,'qa-anchor-first-1']);
 return p.strideQaAnchorFirstV1===token||strideColdGymResolution(d.program,0)&&strideUntouchedProgram(d.program)?token:'';
}
function strideQaAnchoredChoice(p,now,kind,pool,baseline,opts){
 const named=strideQaIntentAnchors(p,kind,pool),anchor=named[0];
 if(!anchor||!baseline.length||baseline.find(r=>r.k===anchor)?.sets>=2||
    !baseline.some(r=>r.sets>=3&&!strideQaAnchorStation[r.k]))return null;
 const rows=strideSeriesBudget(p,pool,now,{...opts,maxExercises:Math.min(opts.maxExercises,baseline.length),strideQaReserveAnchor:anchor});
 const given=rows.find(r=>r.k===anchor),sums=(rs,key)=>rs.reduce((n,r)=>n+r[key],0);
 if(!given||given.sets<2||rows.length>baseline.length||sums(rows,'sets')>sums(baseline,'sets')||
    rows.some(r=>r.k!==anchor&&!baseline.some(b=>b.k===r.k))||
    baseline.some(b=>b.k!==anchor&&(strideQaAnchorStation[b.k]||strideCompound(b.k))&&!rows.some(r=>r.k===b.k&&r.sets===b.sets&&r.reps===b.reps&&r.rest===b.rest)))return null;
 return {rows,anchor};
}
`+anchor);
const pass="const homeAnchor=main.find(x=>x.homeStrengthAnchor);";
edit(pass,pass+`
 const repere=opts.strideQaReserveAnchor&&main.find(x=>x.k===opts.strideQaReserveAnchor&&x.desired>=2);
 if(repere&&maxExercises>0&&fits(repere,2))assign(repere,2);
`);
const row="const strideChestConfirmed=strideConfirmedInclineFallback";
edit(row,row); // deliberately leave existing strategy wrappers intact
const before='for(const row of strideBeginnerComplement||strideChestConfirmed||strideGlutesAlternative||strideLowerRows){';
edit(before,`const qaAnchorOrigin=strideQaAnchorOrigin(p,now,opts,mins,{factor,tired,protectRecent,ready,event,ext});
const qaAnchored=qaAnchorOrigin&&!strideBeginnerComplement&&!strideChestConfirmed&&!strideGlutesAlternative?
 strideQaAnchoredChoice(p,now,kind,pool,strideLowerRows,strideLowerOptions):null;
for(const row of strideBeginnerComplement||strideChestConfirmed||strideGlutesAlternative||qaAnchored?.rows||strideLowerRows){`);
const end=h.includes("...(qaPecTrade?{qaPecTrade:{from:qaPecTrade.from,to:qaPecTrade.to}}:{})}")?"...(qaPecTrade?{qaPecTrade:{from:qaPecTrade.from,to:qaPecTrade.to}}:{})}":"...(qaColdVolume?{qaColdVolume}:{})}";
edit(end,end.slice(0,-1)+",...(qaAnchorOrigin?{qaAnchorOrigin}:{}),...(qaAnchored?{qaAnchored:qaAnchored.anchor}:{})}");
edit('const coldCalendarWitness=prescription.qaColdVolume',`if(location.hostname==='127.0.0.1'&&!advance&&!prescription.supplemental&&prescription.qaAnchorOrigin&&coldPlan&&strideUntouchedProgram(base))
 base.strideQaAnchorFirstV1=prescription.qaAnchorOrigin;
const coldCalendarWitness=prescription.qaColdVolume`);
edit('function strideMarkVolumeGoalChange(plan,previous,at=Date.now()){',`function strideMarkVolumeGoalChange(plan,previous,at=Date.now()){
 if(previous!==strideVolumeGoalKey(plan))delete plan.strideQaAnchorFirstV1;`);
edit('const current=strideProgramLayout(p);',`const current=strideProgramLayout(p);
 if((p.stridePendingLayout?.value??current)!==value)delete p.strideQaAnchorFirstV1;`);
fs.writeFileSync(out,h);
console.log(sha(h));

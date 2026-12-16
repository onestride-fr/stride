#!/usr/bin/env python3
"""Stage the isolated CH14 Salle dose candidate into a disposable demo copy."""
import pathlib
import sys

root = pathlib.Path(sys.argv[1])
file = root / "index.html"
source = file.read_text()
assert "1.0.212" in source
def inject(needle, replacement):
    global source
    assert source.count(needle) == 1, needle
    source = source.replace(needle, replacement, 1)

inject("function strideSeriesBudget(p,pool,now,opts={}){", """// CH14 — Modulate dosage without interpreting general activity as lifting skill.
// This candidate intentionally leaves strength-block, restrictions, REC and
// manually added work on the existing paths.
function strideDoseContext(p,now,opts,factor){
 const experience=d.strideResistanceExperience;
 if(!['new','returning','familiar'].includes(experience)||![2,3,4].includes(p.frequency)||
    !p?.id||!Number.isInteger(p.completed)||p.completed<0||p.closed||p.onceKind||p.trial||d.active||
    opts.home||opts.strength||opts.chooseTraining||opts.restManualComplement||opts.protectRecent||
    opts.forceCheck||opts.qaColdCeil||factor!==1||
    strideAtHome()||!(strideAge()>=18)||d.strideGymConfirmed!==true||gyms[gymName()]?.archived||
    (p.gym&&p.gym!==gymName())||!coachScreenAllows(d.coachScreen)||
    d.coachRestrictions?.length||d.movementRestrictions?.length||d.painExcluded?.length||
    strideRecentHealthSignal(now)||hardFatigue(now)||readinessState(now).factor!==1||
    eventContext(p,opts.eventNow??now).stage!=='none'||externalExposure(now).hard)return null;
 return {learning:experience!=='familiar'};
}
function strideDoseWeeklyTarget(p,m){
 const w=strideSetPriority(p,m),growth=strideGrowthGoal(p,m);
 if(p.focus==='maintenance')return w>1?8:6;
 return growth?(w>=5?10:8):6;
}
// A single proven occurrence can justify retaining an existing third set,
// never adding one when the prior prescribed work had only two.
function strideDoseContinuity(attempt,{p,k,now,gym,reps,rest}){
 const h=attempt?.h, at=h?.end||h?.start, goal=h?.originalPrescription?.[k];
 if(!Number.isInteger(p.completed)||p.completed<1||!Number.isFinite(p.started)||!Number.isFinite(at)||
    at<Math.max(p.started,Number(p.strideVolumeGoalChangedAt)||0,now-14*86400000)||at>=now||
    !h||h.programId!==p.id||h.gym!==gym||h.closureKind!=='finished'||attempt.interrupted||attempt.hard||
    h.once||h.supplemental||h.isSharedWorkout||!Array.isArray(h.originalPlan)||!h.originalPlan.includes(k)||strideTechniqueWasSubstituted(h,k)||
    !['normal','easy'].includes(h.feedback?.difficulty)||goal?.sets!==3||goal.reps!==reps||goal.rest!==rest)return false;
 const range=/^([0-9]+)[–-]([0-9]+)$/.exec(reps);
 if(!range||!Array.isArray(attempt.logs)||attempt.logs.length!==3)return false;
 return attempt.logs.every((z,i)=>z.k===k&&(z.gym||h.gym)===gym&&z.setNumber===i+1&&
  z.status==='complete'&&['easy','normal'].includes(z.feel)&&!z.durationSeconds&&z.loadKind!=='assistance'&&
  Number.isFinite(z.kg)&&z.kg>0&&z.kg===attempt.logs[0].kg&&Number.isInteger(z.reps)&&z.reps>=+range[1]&&z.reps<=+range[2]);
}
function strideDoseRowCap({lastSets,stage,primary,growth,compound,priorAllowed}){
 // Two is a starting dose, not an ability label. Preserve a compatible
 // previously tolerated dose and offer one extra only after local evidence.
 const prior=priorAllowed&&Number.isInteger(lastSets)?Math.min(4,Math.max(1,lastSets)):2;
 if(prior>=3)return prior;
 if(stage==='base'||stage==='review'||!primary||!growth||!compound)return 2;
 return priorAllowed&&prior===2?3:2;
}
function strideSeriesBudget(p,pool,now,opts={}){""")
inject(" const preferThree=stridePrefersThreeSets()&&factor===1;", """ const doseContext=strideDoseContext(p,now,opts,factor);
 const targetFor=m=>doseContext?strideDoseWeeklyTarget(p,m):strideWeeklyTarget(p,m);
 const limitFor=m=>doseContext?Math.min(16,targetFor(m)+(p.focus==='maintenance'?0:2)):goalCap(p,m);
 const preferThree=!doseContext&&stridePrefersThreeSets()&&factor===1;""")
needle="goalCap(p,m)+2)-(counts[m]||0)):goalCap(p,m)-(counts[m]||0),Math.ceil(strideWeeklyTarget(p,m)/Math.max(1,exposures[m]||1))+2"
inject(needle,"limitFor(m)+2)-(counts[m]||0)):limitFor(m)-(counts[m]||0),Math.ceil(targetFor(m)/Math.max(1,exposures[m]||1))+2")
inject("  const seriesPreference=basePool.has(k)&&!perSide?strideGymSeriesPreference(p,k,now,opts):'';", """  const seriesPreference=basePool.has(k)&&!perSide?strideGymSeriesPreference(p,k,now,opts):'';
  const anchorHistory=doseContext&&basePool.has(k)&&exercisePresent(k)?strideRecentAttemptDays(k,now,1)[0]:null;
  if(doseContext){
   const own=anchorHistory&&anchorHistory.h.programId===p.id&&anchorHistory.h.gym===gymName()&&
    !anchorHistory.hard&&!anchorHistory.interrupted&&!strideTechniqueWasSubstituted(anchorHistory.h,k);
   // Evidence reader sees programmed original series only; personal extras,
   // recent substitutions and non-comparable doses are not consent to add.
   const sample=own?strideVolumeEvidence(k,now,gymName(),perSide,p):0;
   desired=strideDoseRowCap({lastSets:sample,stage:cyclePhase(p).phase,primary:strideSetPriority(p,primary)>1,
    growth:strideGrowthGoal(p,primary),compound,priorAllowed:sample>=2});
   if(seriesPreference==='cap-two')desired=Math.min(desired,2);
  }""")
# Keep experienced split rest relevant to the planned local work, not to the level.
inject("  let rest=strideJunior()?(opts.home?60:opts.strength&&compound?180:compound?120:90):strideCoachRestFor(k,experiencedSplit?{...opts,splitRest:true}:opts);", """  let rest=strideJunior()?(opts.home?60:opts.strength&&compound?180:compound?120:90):
   strideCoachRestFor(k,(doseContext?!doseContext.learning&&compound&&desired>=3:experiencedSplit)
    ?{...opts,splitRest:true}:opts);""")
inject(" // Add complementary patterns only after the core work is budgeted.", """ // A compatible explicit choice comes after the required movements but
 // before an optional complementary movement, within the same budget.
 if(doseContext){
  const chosen=main.find(row=>row.seriesPreference==='try-three'&&row.n>=2);
  if(chosen?.n===2&&fits(chosen,1))assign(chosen,1);
 }
 // Add complementary patterns only after the core work is budgeted.""")
inject("  if(row.n>row.learning.desired)assign(row,row.learning.desired-row.n);", """  // A supported station can keep its explicitly requested, budgeted third
  // series while the technique reps and rest still apply. The preference
  // reader never admits an unfamiliar free weight or unilateral movement.
  const learningLimit=doseContext&&row===preferenceAnchor&&row.seriesPreference==='try-three'
   ?Math.max(3,row.learning.desired):row.learning.desired;
  if(row.n>learningLimit)assign(row,learningLimit-row.n);""")
inject("  rows.push({k,n:0,desired,credits,rest,optional,seriesPreference,", """  if(doseContext&&!opts.futurePreview&&!optional&&!perSide&&compound&&!techniqueIntro&&!techniqueGuidance&&
     seriesPreference!=='cap-two'&&desired===2&&exercisePresent(k)&&
     ['press','leg','row','hip'].includes(k)&&
     strideDoseContinuity(anchorHistory,{p,k,now,gym:gymName(),reps,rest}))desired=3;
  rows.push({k,n:0,desired,credits,rest,optional,seriesPreference,""")
file.write_text(source)

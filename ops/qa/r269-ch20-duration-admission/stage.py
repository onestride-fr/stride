from pathlib import Path
import sys
p=Path(sys.argv[1]);s=p.read_text()
def replace(a,b):
 global s
 assert s.count(a)==1,a[:100]
 s=s.replace(a,b)
replace("  const guideReps=strideKnownUnilateral(k)?","  const guideReps=strideKnownUnilateral(k)?") if False else None
needle="  if((opts.protectRecent||opts.home&&opts.strideOrdinaryVolume!==strideQaOrdinaryVolumeToken)"
replace(needle,"  if(opts.homeDoseLimit)desired=opts.homeDoseLimit(k,desired,perSide);\n"+needle)
needle="function strideHomePrescription(mins,p,now=Date.now(),preview=false,opts={}){"
replace(needle,"""// Comparability applies to actual completed home sessions, never to the fact
// that the user selected a longer slot or practices another sport.
function strideHomeSupportedDose(p,k,now,sets,reps,rest){
 if(!p?.id||!Number.isFinite(p.started)||p.started<1||!Number.isInteger(sets)||sets<2||sets>4||
    !Number.isFinite(rest)||gymName()!==strideHome)return false;
 const pair=strideRecentAttemptDays(k,now);
 if(pair.length!==2)return false;
 const since=Math.max(p.started,Number(p.strideVolumeGoalChangedAt)||0);
 let load=null;
 for(const {h,logs,hard,interrupted} of pair){
  const at=h.end||h.start,dose=h.originalPrescription?.[k];
  if(hard||interrupted||h.programId!==p.id||at<since||h.gym!==strideHome||
     (h.originalGym&&h.originalGym!==strideHome)||h.closureKind!=='finished'||
     !['normal','easy'].includes(h.feedback?.difficulty)||
     (h.resumeEvents||[]).some(e=>e.fromGym!==strideHome||e.toGym!==strideHome)||
     !h.originalPlan?.includes(k)||!dose||dose.sets!==sets||dose.rest!==rest||
     !reps.includes(dose.reps)||logs.length!==sets)return false;
  if(logs.some((z,i)=>z.gym!==strideHome||z.status!=='complete'||
     !['normal','easy'].includes(z.feel)||z.durationSeconds||z.setNumber!==i+1||
     !Number.isInteger(z.reps)||z.reps<10||z.reps>16||
     !Number.isFinite(z.kg)||z.kg<0||load!==null&&z.kg!==load))return false;
  if(new Set(logs.map(z=>z.kg)).size!==1)return false;
  load=logs[0].kg;
 }
 return true;
}
"""+needle)
needle=" for(const row of strideSeriesBudget(p,pool,now,{strideOrdinaryVolume:ordinaryVolume?strideQaOrdinaryVolumeToken:null,home:true,"
replace(needle,""" const homeDoseScope=mode==='classic'&&strengthContext&&homeRole&&kind==='strength'&&
  ['regular','advanced'].includes(d.level)&&p?.id&&p.id===d.program?.id&&!p.closed&&!p.trial&&
  !p.onceKind&&!d.active&&!opts.futurePreview&&p.completed===d.program.completed&&p.frequency>=2&&p.frequency<=3;
 const homeDoseLimit=homeDoseScope?(k,desired,perSide)=>{
  if(desired<4)return desired;
  // Do not hand out four sets on a local repère based on a different program
  // or interrupted session. Existing proved four-set doses are preserved.
  const ranges=perSide?['8–10 par côté']:['8–10','9–12'];
  return strideHomeSupportedDose(p,k,now,4,ranges,60)||
   strideHomeSupportedDose(p,k,now,3,ranges,60)?desired:3;
 }:null;
 for(const row of strideSeriesBudget(p,pool,now,{homeDoseLimit,strideOrdinaryVolume:ordinaryVolume?strideQaOrdinaryVolumeToken:null,home:true,""")
needle="  }else if(add(row.k,row.minutes,row.sets,row.reps)&&row.homeStrengthAnchor){"
replace(needle,"""  }else{
   // Use a larger available slot to allow repetitions on one proven movement,
   // not to inflate the workout. Four-set and per-side structures stay separate.
   const extra=homeDoseScope&&target>=75&&d.strideResistanceExperience==='familiar'&&
    ['dbpress','kbgoblet','kbdead'].includes(row.k)&&!row.homeStrengthAnchor&&
    row.sets===3&&row.reps==='8–10'&&strideHomeSupportedDose(p,row.k,now,3,['8–10','9–12'],row.rest)&&
    !Object.values(details).some(v=>v.homeRangeProgression);
   // Reserve one minute for the possible six extra reps, without changing tempo.
   // Defer this addition to after the usual allocation keeps its full budget.
   if(add(row.k,row.minutes,row.sets,row.reps)&&extra)details[row.k].homeRangeCandidate=true;
   if(!row.homeStrengthAnchor||!details[row.k])continue;""")
needle=" homeStrengthLimited=!!eligibleAnchor&&!Object.values(details).some(x=>x.homeStrengthAnchor);"
replace(needle,""" const admitted=Object.entries(details).find(([,x])=>x.homeRangeCandidate);
 for(const x of Object.values(details))delete x.homeRangeCandidate;
 if(admitted&&remaining-reserve>=1){
  const [key,dose]=admitted;
  Object.assign(dose,{reps:'9–12',minutes:dose.minutes+1,homeRangeProgression:true,
   intensity:'Tu peux essayer jusqu’à 12 répétitions avec la même charge si tu restes à l’aise. Rien n’est imposé.'});
  remaining--;
  warnings.push(strideExerciseTitle(key)+' : deux passages comparables permettent d’ouvrir la plage de répétitions, sans ajouter de série ni de charge.');
 }
"""+needle)
needle=" const roleName=actualHomeRole?.single?"
replace(needle,""" if(actualHomeRole&&mode==='classic'&&target>=30&&remaining>=Math.max(10,target*.25)){
  const estimate=Math.round(Object.values(details).reduce((n,x)=>n+x.minutes,0));
  warnings.push('Créneau choisi : '+Math.round(target)+' min. Séance estimée : '+estimate+
   ' min avec les mouvements compatibles et la dose prévue, sans exercice ajouté pour remplir le créneau.');
 }
"""+needle)
replace("w.startsWith('Pas de tirage compatible')||w.startsWith('Ce créneau ne permet pas de travailler directement')",
        "w.startsWith('Pas de tirage compatible')||w.startsWith('Ce créneau ne permet pas de travailler directement')||w.startsWith('Créneau choisi :')")
p.write_text(s)

from pathlib import Path
import sys
p=Path(sys.argv[1]);s=p.read_text()
def replace(a,b):
 global s
 assert s.count(a)==1,a
 s=s.replace(a,b,1)
a=""" const k=row.k,gym=gymName(),day=86400000,phase=cyclePhase(p).phase;
 if(!['press','row','leg','hip','lat','ham'].includes(k)||row.optional||row.sets!==2||"""
b=""" const k=row.k,gym=gymName(),day=86400000,phase=cyclePhase(p).phase;
 // Supported biceps-curl machine only. General activity is not a
 // proxy for experience and no cable/hand-weight variant inherits these sets.
 const complement=k==='curl';
 if(!['press','row','leg','hip','lat','ham','curl'].includes(k)||row.optional||row.sets!==2||
   (complement&&(row.reps!=='10–15'||row.rest!==75||(!exercisePresent('row')||!safeAvailable('row'))))||"""
replace(a,b)
a="const supportedCandidates=selectedRows.map(row=>[row,strideR269SupportedDoseEvidence(p,row,now,{...strideLowerOptions,curlShadow:opts.curlShadow})])"
b="""const supportedCandidates=selectedRows.map(row=>{
 const anchor=row.k==='curl'?'row':'';
 // Do not turn a small isolation movement into the session's repère.
 const anchored=!anchor||selectedRows.some(x=>x.k===anchor&&x.sets>=2&&x!==row);
 return [row,anchored?strideR269SupportedDoseEvidence(p,row,now,{...strideLowerOptions,curlShadow:opts.curlShadow}):0];
})"""
replace(a,b)
a="const selectedRows=rankedAccessory?.rows||prescribedRows;"
b="""const rawSelectedRows=rankedAccessory?.rows||prescribedRows;
const selectedRows=rawSelectedRows.map(row=>{
 // Keep the entire approved allocation and its repères; changing an
 // accessory dose must not make it vanish or buy another exercise.
 const k=row.k,gym=gymName();
 if(k!=='curl'||row.sets!==3||row.optional||row.reps!=='10–15'||row.rest!==75||
    !p?.id||p.id!==d.program?.id||p.completed!==d.program.completed||
    !Number.isInteger(p.completed)||p.completed<0||p.completed>=3*p.frequency||
    ![2,3].includes(p.frequency)||!['balanced','chest','back','upper','muscle'].includes(p.focus)||
    p.onceKind||p.trial||p.closed||d.active||strideAtHome()||strideJunior()||
    !(strideAge()>=18)||!['new','returning'].includes(d.strideResistanceExperience)||
    d.strideGymConfirmed!==true||(p.gym&&p.gym!==gym)||
    !['curl','row'].every(x=>gyms[gym]?.present?.includes(x)&&exercisePresent(x)&&safeAvailable(x))||
    !rawSelectedRows.some(x=>x.k==='row'&&x.sets>=2)||
    p.secondary?.some(x=>['strength','sport','endurance','mobility'].includes(x))||
    opts.forceCheck||opts.curlShadow||opts.futurePreview||opts.chooseTraining||strength||intro||
    factor!==1||protectRecent||!coachScreenAllows(d.coachScreen)||
    d.coachRestrictions?.length||d.movementRestrictions?.length||d.painExcluded?.length||
    ['two','three'].includes(d.strideSeriesPreference)||strideRecentHealthSignal(now)||
    hardFatigue(now)||readinessState(now).factor!==1||eventContext(p,now).stage!=='none'||externalExposure(now).hard||
    (d.history||[]).some(h=>h?.programId===p.id&&h.gym===gym&&!h.once&&!h.supplemental&&!h.isSharedWorkout&&
     h.originalPlan?.includes(k)&&h.originalPrescription?.[k]?.sets>=3))return row;
 return {...row,sets:2,minutes:strideSeriesMinutes(2,row.rest,row.reps)};
});"""
replace(a,b)
p.write_text(s)

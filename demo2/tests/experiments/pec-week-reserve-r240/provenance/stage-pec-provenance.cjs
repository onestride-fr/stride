'use strict';
const fs=require('node:fs'), assert=require('node:assert/strict'),crypto=require('node:crypto');
const [src,out]=process.argv.slice(2);
let html=fs.readFileSync(src,'utf8');
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
assert.equal(sha(html),'6ecb364e3d6f8004c57be78b10a681ca9f717a8e234c7d8b9771fe072dfdedd7');
const edit=(s,r)=>{assert.equal(html.split(s).length,2,s);html=html.replace(s,r);};
const anchor='function coachPrescription(mins,p,now=Date.now(),opts={}){';
edit(anchor,`// Isolated trial: reserve later effort by budgeting an overlapping accessory.
function strideQaPecWeekToken(p,kind,mins,now,opts,context){
 if(location.hostname!=='127.0.0.1'||!p?.id||p.id!==d.program?.id||p.frequency!==3||
    p.focus!=='chest'||p.secondary?.length!==1||p.secondary[0]!=='fat'||
    !['upperA','upperB'].includes(kind)||mins!==60||d.level!=='regular'||d.strideResistanceExperience!=='new'||
    p.onceKind||p.trial||p.closed||p.stridePendingLayout||strideProgramLayout(p)||
    d.active||d.strideSeriesPreference||strideAtHome()||!(strideAge()>=18)||d.strideGymConfirmed!==true||
    p.gym!==gymName()||gyms[gymName()]?.archived||
    !['press','row','lat','leg','pec','tri','shoulder'].every(k=>exercisePresent(k)&&safeAvailable(k))||
    opts.forceCheck||opts.chooseTraining||opts.curlShadow||context.tired||context.protectRecent||context.factor!==1||
    context.ext.hard||context.ext.muscles.size||context.ready.factor!==1||context.event.stage!=='none'||
    hardFatigue(now)||strideRecentHealthSignal(now)||!coachScreenAllows(d.coachScreen)||strideGymJournalIssue(d.program)||
    d.coachRestrictions?.length||d.movementRestrictions?.length||d.painExcluded?.length)return '';
 const days=strideCheckedWeekdays(p.strideWeekdays,p.frequency);
 if(days.length!==3||days[1]-days[0]<2||days[2]-days[1]<2||days[0]+7-days[2]<2)return '';
 const key=JSON.stringify([p.id,gymName(),days,mins,strideVolumeGoalKey(p),p.strideVolumeGoalChangedAt??null,'bench-pec-v2']);
 const opened=strideColdGymResolution(d.program,0);
 return p.strideQaPecWeekV1===key||opened&&strideUntouchedProgram(d.program)&&sessionKind(opened.p,0)==='upperA'?key:'';
}

`+anchor);
edit('const strideLowerOptions={qaColdCeil,counts',`const qaPecWeek=strideQaPecWeekToken(p,kind,mins,now,opts,{factor,tired,protectRecent,ext,ready,event});
const strideLowerOptions={qaColdCeil:qaPecWeek?{tri:2}:qaColdCeil,counts`);
edit('valid:true,...(qaColdVolume?{qaColdVolume}:{})}', 'valid:true,...(qaColdVolume?{qaColdVolume}:{}),...(qaPecWeek?{qaPecWeek}:{})}');
edit('const coldCalendarWitness=prescription.qaColdVolume',`if(location.hostname==='127.0.0.1'&&!advance&&!prescription.supplemental&&prescription.qaPecWeek&&coldPlan&&strideUntouchedProgram(base))
 base.strideQaPecWeekV1=prescription.qaPecWeek;
const coldCalendarWitness=prescription.qaColdVolume`);
edit('if(previous!==strideVolumeGoalKey(plan))plan.strideVolumeGoalChangedAt=at;',`if(previous!==strideVolumeGoalKey(plan)){
   plan.strideVolumeGoalChangedAt=at;
   delete plan.strideQaPecWeekV1;
  }`);
edit('const current=strideProgramLayout(p);\n p.coachSplit=current;delete p.stridePendingLayout;',`const current=strideProgramLayout(p);
 const intended=p.stridePendingLayout?.value??current;
 if(intended!==value)delete p.strideQaPecWeekV1;
 p.coachSplit=current;delete p.stridePendingLayout;`);
fs.writeFileSync(out,html);
console.log(sha(html));

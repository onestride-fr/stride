
'use strict';
const fs=require('node:fs'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const [file,out]=process.argv.slice(2);
const variant='reserve';
let html=fs.readFileSync(file,'utf8');
assert.equal(crypto.createHash('sha256').update(html).digest('hex'),'fccd8cafbb2b700914cf00b0700e4103be9c420e431e3a75d76e4ebb170773c6');
assert(['steady','small','reserve'].includes(variant));
const edit=(a,b)=>{assert.equal(html.split(a).length,2,a);html=html.replace(a,b)};
const scoped=`
function strideQaColdFullBody(p,mins,now){
 if(location.hostname!=='127.0.0.1'||!p?.id||p.id!==d.program?.id||p.frequency!==3||p.focus!=='balanced'||p.secondary?.length||
    p.onceKind||p.trial||p.stridePendingLayout||strideProgramLayout(p)||p.closed||d.active||
    !strideFullPairedContext(p)||strideRuntimeGymStrategy(p)!=='full-paired'||
    d.level!=='regular'||d.strideResistanceExperience!=='familiar'||d.strideSeriesPreference||
    ![45,60].includes(mins)||!d.strideGymConfirmed||p.gym&&p.gym!==gymName()||gyms[gymName()]?.archived||
    !['press','row','leg','lat','ham','hip'].every(k=>exercisePresent(k)&&safeAvailable(k))||
    strideGymJournalIssue(d.program)||hardFatigue(now)||readinessState(now).factor!==1||externalExposure(now).muscles.size||eventContext(p,now).stage!=='none')return '';
 const days=strideCheckedWeekdays(p.strideWeekdays,p.frequency);
 if(days.length!==3||days.some((x,i)=>i>0&&x-days[i-1]<2)||days[0]+7-days.at(-1)<2)return '';
 const token=JSON.stringify([p.id,gymName(),days,mins,'cold-probe-v1']);
 // Forecast clones of a still-untouched programme may represent a subsequent
 // slot; derive the same admission from the untouched programme itself.
 const opening=strideColdGymResolution(d.program,0)?.strategy==='full-paired';
 return p.strideQaColdFullBodyV1===token||opening?token:'';
}
`;
const hook='function coachPrescription(mins,p,now=Date.now(),opts={}){';
edit(hook,scoped+'\n'+hook);
const context='const strideLowerOptions={counts,recent,factor,protectRecent,strength,';
edit(context,`const qaColdVolume=!opts.forceCheck&&!opts.curlShadow&&!opts.chooseTraining&&factor===1&&!tired&&!ext.hard&&!protectRecent&&['fullA','fullB'].includes(kind)?strideQaColdFullBody(p,mins,now):'';
const qaColdCeil=qaColdVolume?PROTO:null;
`.replace('PROTO',variant==='steady'?"(kind==='fullA'?{press:2,row:2,leg:2}:{leg:2})":variant==='small'?"(kind==='fullA'?{press:2,row:2,leg:2,ham:2}:{leg:2})":"(kind==='fullA'?{press:2,row:2,leg:2,ham:2,curl:2,pal:2,calf:2}:{leg:2,shoulder:2,tri:2,pal:2,dead:2,hip:2})") +
 'const strideLowerOptions={qaColdCeil,counts,recent,factor,protectRecent,strength,');
const desired='let desired=Math.max(1,Math.floor(plannedSets(p,k,now,perSide)*factor));';
edit(desired,desired+'if(opts.qaColdCeil?.[k])desired=Math.min(desired,opts.qaColdCeil[k]);');
const end='return strideNoticeWithoutDirectTarget(p,{plan,details,kind,remaining,warnings,valid:true},mins,now,opts,factor,ready,event,tired,ext)}';
edit(end,end.replace('valid:true}','valid:true,...(qaColdVolume?{qaColdVolume}:{})}'));
const start='d.active={coachRevision:strideCoachRevision,plan,supplemental:';
edit(start,`if(location.hostname==='127.0.0.1'&&!advance&&!prescription.supplemental&&prescription.qaColdVolume&&coldPlan?.strategy==='full-paired'&&strideUntouchedProgram(base))
 base.strideQaColdFullBodyV1=prescription.qaColdVolume;
`+start);
{
const anchor='function coachPrescription(mins,p,now=Date.now(),opts={}){';
const helper=`
function strideQaColdFullBodyGap(p,now){
 if(location.hostname!=='127.0.0.1'||!p?.strideQaColdFullBodyV1||!Number.isInteger(p.completed)||p.completed<=0)return false;
 const station=gymName(),days=strideCheckedWeekdays(p.strideWeekdays,p.frequency);
 if(days.length!==3||!days.includes(new Date(now).getDay()))return false;
 const prior=recordedSessions().filter(h=>h.programId===p.id&&h.sessionNumber===p.completed&&h.closureKind==='finished'&&
  h.gym===station&&!h.supplemental&&!h.once&&!h.partial&&!h.shortened&&!h.isSharedWorkout&&
  Number.isFinite(h.start)&&Number.isFinite(h.end)&&h.start<=h.end&&h.end<=now&&h.end>=now-14*86400000&&localDay(h.start)===localDay(h.end));
 if(prior.length!==1||recordedSessions(true).some(h=>h!==prior[0]&&Number.isFinite(h.start)&&h.start>prior[0].end&&h.start<=now))return false;
 const day=new Date(prior[0].end),today=localDay(now);
 day.setHours(12,0,0,0);
 if(localDay(+day)>=today)return false;
 for(let j=0;j<14;j++){
  day.setDate(day.getDate()+1);
  if(localDay(+day)>=today)return false;
  if(days.includes(day.getDay()))return true;
 }
 return false;
}
`;
const hook='for(const row of strideBeginnerComplement||strideChestConfirmed||strideGlutesAlternative||strideLowerRows){';
const revised=` // A logged gap opens rolling credit but does not add a catch-up
 // accessory to the next comparable Full Body B. Leave core doses,
 // the Journal, week timing and the existing prescription flow intact.
 if(qaColdVolume&&!opts.futurePreview&&kind==='fullB'&&mins===60&&
    strideLowerRows.some(r=>r.k==='press'&&r.sets>=2)&&
    strideLowerRows.some(r=>r.k==='tri')&&strideQaColdFullBodyGap(p,now))
  strideLowerRows=strideLowerRows.filter(r=>r.k!=='tri');
`+hook;
for(const [a,b] of [[anchor,helper+'\n'+anchor],[hook,revised]]){
 assert.equal(html.split(a).length,2,a);html=html.replace(a,b);
}
}
fs.writeFileSync(out,html);
console.log(crypto.createHash('sha256').update(html).digest('hex'));

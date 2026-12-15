
'use strict';
const fs=require('node:fs'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const [file,out,variant='steady']=process.argv.slice(2);
let html=fs.readFileSync(file,'utf8');
assert.equal(crypto.createHash('sha256').update(html).digest('hex'),'318bbfed9c9ee220833b204bc2a6cf45546d33786657d50bb54ea96472d78dd2');
assert(['steady','small','reserve'].includes(variant));
const edit=(a,b)=>{assert.equal(html.split(a).length,2,a);html=html.replace(a,b)};
const scoped=`
function strideQaColdFullBody(p,mins,now){
 if(location.hostname!=='127.0.0.1'||!p?.id||p.frequency!==3||p.focus!=='balanced'||p.secondary?.length||
    p.onceKind||p.trial||p.stridePendingLayout||strideProgramLayout(p)||p.closed||d.active||
    !strideFullPairedContext(p)||strideRuntimeGymStrategy(p)!=='full-paired'||
    d.level!=='regular'||d.strideResistanceExperience!=='familiar'||d.strideSeriesPreference||
    ![45,60].includes(mins)||!d.strideGymConfirmed||p.gym&&p.gym!==gymName()||gyms[gymName()]?.archived||
    !['press','row','leg','lat','ham','hip'].every(k=>exercisePresent(k)&&safeAvailable(k))||
    hardFatigue(now)||readinessState(now).factor!==1||externalExposure(now).muscles.size||eventContext(p,now).stage!=='none')return '';
 const days=strideCheckedWeekdays(p.strideWeekdays,p.frequency);
 if(days.length!==3||days.some((x,i)=>i>0&&x-days[i-1]<2)||days[0]+7-days.at(-1)<2)return '';
 const token=JSON.stringify([p.id,gymName(),days,mins,'cold-probe-v1']);
 // Forecast clones of a still-untouched programme may represent a subsequent
 // slot; derive the same admission from the untouched programme itself.
 const opening=(d.program?.id===p.id&&strideUntouchedProgram(d.program));
 return p.strideQaColdFullBodyV1===token||opening?token:'';
}
`;
const hook='function coachPrescription(mins,p,now=Date.now(),opts={}){';
edit(hook,scoped+'\n'+hook);
const context='const strideLowerOptions={counts,recent,factor,protectRecent,strength,';
edit(context,`const qaColdVolume=!opts.forceCheck&&!opts.curlShadow&&!opts.chooseTraining&&factor===1&&!tired&&!ext.hard&&!protectRecent&&['fullA','fullB'].includes(kind)?strideQaColdFullBody(p,mins,now):'';
const qaColdCeil=qaColdVolume?PROTO:null;
`.replace('PROTO',variant==='steady'?"(kind==='fullA'?{press:2,row:2,leg:2}:{leg:2})":variant==='small'?"(kind==='fullA'?{press:2,row:2,leg:2,ham:2}:{leg:2})":"(kind==='fullA'?{press:2,row:2,leg:2,ham:2,curl:2,pal:2,calf:2}:{leg:2,shoulder:2,tri:2,pal:2,dead:2,hip:2})") +
 `const strideLowerOptions={qaColdCeil,qaColdSeeds:qaColdVolume?(kind==='fullA'?[['press'],['row'],['leg']]:[['lat'],['hip','leg'],['press']]):null,counts,recent,factor,protectRecent,strength,`);

const core='const main=rows.filter(x=>!x.optional);';
edit(core,core+`
 // Fund the stable roles before the ordinary preference for three sets
 // can give isolated work the slot. The existing time/credit oracle
 // decides each seed. If the combination cannot fit, restore every
 // reservation and continue with the ordinary allocation.
 if(opts.qaColdSeeds&&maxExercises>=opts.qaColdSeeds.length){
  const seeded=[];
  for(const choices of opts.qaColdSeeds){
   const r=choices.map(k=>main.find(x=>x.k===k)).find(x=>x&&x.desired>=2&&fits(x,2));
   if(!r)break;
   assign(r,2);seeded.push(r);
  }
  if(seeded.length!==opts.qaColdSeeds.length)for(const r of seeded.reverse())assign(r,-2);
 }
`);
const desired='let desired=Math.max(1,Math.floor(plannedSets(p,k,now,perSide)*factor));';
edit(desired,desired+'if(opts.qaColdCeil?.[k])desired=Math.min(desired,opts.qaColdCeil[k]);');
const end='return strideNoticeWithoutDirectTarget(p,{plan,details,kind,remaining,warnings,valid:true},mins,now,opts,factor,ready,event,tired,ext)}';
edit(end,end.replace('valid:true}','valid:true,...(qaColdVolume?{qaColdVolume}:{})}'));
const start='d.active={coachRevision:strideCoachRevision,plan,supplemental:';
edit(start,`if(location.hostname==='127.0.0.1'&&!advance&&!prescription.supplemental&&prescription.qaColdVolume&&strideUntouchedProgram(base))
 base.strideQaColdFullBodyV1=prescription.qaColdVolume;
`+start);
fs.writeFileSync(out,html);
console.log(crypto.createHash('sha256').update(html).digest('hex'));

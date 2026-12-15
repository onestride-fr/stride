
'use strict';
const fs=require('node:fs'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const [file,out]=process.argv.slice(2);
let html=fs.readFileSync(file,'utf8');
assert.equal(crypto.createHash('sha256').update(html).digest('hex'),'31f9ca071861d1bec9426cdcfcc41462e7c9f086dd5c0f85ac1804491c28a444');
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
fs.writeFileSync(out,html);
console.log(crypto.createHash('sha256').update(html).digest('hex'));

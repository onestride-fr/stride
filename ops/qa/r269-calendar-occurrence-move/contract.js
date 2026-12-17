/* Pure rehearsal and optional QA controls. No file, network, profile, or storage access. */
(function(root){
'use strict';
const knownKinds=new Set(['training','recovery']);
function ymd(s){
 if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s)||s<'2000-01-01'||s>'2099-12-31')return null;
 const n=Date.parse(s+'T00:00:00.000Z');
 return Number.isFinite(n)&&new Date(n).toISOString().slice(0,10)===s?n:null;
}
function add(s,n){return new Date(ymd(s)+n*86400000).toISOString().slice(0,10);}
const hhmm=s=>typeof s==='string'&&/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(s);
const int=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b;
const slug=s=>typeof s==='string'&&s.length>0&&s.length<=160;
function zone(z){try{return typeof z==='string'&&z.length<=64&&new Intl.DateTimeFormat('fr-FR',{timeZone:z}).resolvedOptions().timeZone;}catch{return null;}}
const lock=(reason)=>({status:'refused',reason});
function verify(c){
 if(!c||!slug(c.profileId)||!slug(c.programId)||!slug(c.programRevision)||!slug(c.restoreEpoch)||!slug(c.weekKey)||
    !int(c.calendarRevision,0,Number.MAX_SAFE_INTEGER)||!ymd(c.weekStart)||new Date(ymd(c.weekStart)).getUTCDay()!==1||
    !ymd(c.today)||!hhmm(c.nowLocal)||!zone(c.timezone)||!int(c.completedThrough,0,84)||
    !Array.isArray(c.slots)||c.slots.length>7||!Array.isArray(c.journalOrdinals)||
    !c.journalOrdinals.every(n=>int(n,1,84))||(c.activeOrdinal!==null&&!int(c.activeOrdinal,1,84)))return false;
 const end=add(c.weekStart,6),ids=new Set(),dates=new Set();
 let i=0,previous='';
 for(const s of c.slots){
  if(!s||!int(s.ordinal,1,84)||s.ordinal<=i||ids.has(s.ordinal)||!knownKinds.has(s.kind)||
     !ymd(s.date)||s.date<c.weekStart||s.date>end||s.date<=previous||dates.has(s.date)||
     (s.time!==null&&!hhmm(s.time)))return false;
  i=s.ordinal;previous=s.date;ids.add(i);dates.add(s.date);
 }
 return true;
}
function sourceClosed(c,s){
 return s.ordinal<=c.completedThrough||s.ordinal===c.activeOrdinal||c.journalOrdinals.includes(s.ordinal);
}
function past(c,date,time){return date<c.today||(date===c.today&&time!==null&&time<=c.nowLocal);}
function proposal(c,ordinal,targetDate){
 if(!verify(c))return lock('calendar-unverified');
 const slot=c.slots.find(x=>x.ordinal===ordinal);
 if(!slot)return lock('unplanned-day');
 if(sourceClosed(c,slot))return lock('session-already-started-or-logged');
 if(past(c,slot.date,slot.time))return lock('source-in-past');
 if(!ymd(targetDate)||targetDate<c.weekStart||targetDate>add(c.weekStart,6))return lock('other-week');
 if(past(c,targetDate,slot.time))return lock('target-in-past');
 if(targetDate===slot.date)return lock('unchanged');
 if(slot.time!==null)return lock('timed-slot-not-admitted');
 if(c.slots.some(s=>s.date===targetDate))return lock('occupied');
 // Preserve the ordinal order without renumbering or swapping actual prescriptions.
 const oldIndex=c.slots.indexOf(slot),previous=c.slots[oldIndex-1],next=c.slots[oldIndex+1];
 if(previous&&targetDate<=previous.date||next&&targetDate>=next.date)return lock('would-cross-session-order');
 return {status:'review',intent:{scope:'appearance-only-qarehearsal',profileId:c.profileId,programId:c.programId,
  expected:{programRevision:c.programRevision,restoreEpoch:c.restoreEpoch,calendarRevision:c.calendarRevision},
  weekKey:c.weekKey,weekStart:c.weekStart,weekTimeZone:c.timezone,weekWitness:JSON.stringify(c.slots.map(s=>[s.ordinal,s.kind,s.date,s.time])),ordinal,
  from:{date:slot.date,time:slot.time},to:{date:targetDate,time:slot.time},kind:slot.kind}};
}
function replay(c,intent){
 if(!intent||intent.scope!=='appearance-only-qarehearsal')return lock('invalid-intent');
 const fresh=proposal(c,intent.ordinal,intent.to?.date);
 if(fresh.status!=='review')return fresh;
 if(JSON.stringify(fresh.intent)!==JSON.stringify(intent))return lock('stale-review');
 return {status:'preview-only',notice:'Aperçu uniquement : aucun déplacement enregistré.',
  slots:c.slots.map(s=>s.ordinal===intent.ordinal?{...s,date:intent.to.date}:{...s})};
}
const cancel=()=>({status:'cancelled',notice:'Aperçu annulé : aucun déplacement enregistré.'});
function auditNative(a,project){
 // Evidence only. Pass the stock pure projection and date forecast outputs from an isolated profile.
 return {
  recurringCadenceChangesEveryWeek:JSON.stringify(a.beforeDays)!==JSON.stringify(project.afterDays),
  roleKeyInvalidated:a.beforeCalendarKey!==project.afterCalendarKey,
  dateForecastMovesWithClock:a.anchoredForecast!==project.nextDayForecast,
  ordinalKeyUnaffectedByDayOverride:a.beforeOrdinalKey===project.afterOrdinalKey,
  originalWeekUnchanged:JSON.stringify(a.beforeDays)===JSON.stringify(project.originalDaysAfter),
  candidateHasNoOccurrenceWriter:true
 };
}
root.OneStrideMoveQa={add,verify,proposal,replay,cancel,auditNative};
})(globalThis);

'use strict';
// Research-only, not imported by OneStride. Input is a normalized, explicitly
// observed variant ledger, NOT r233 performanceHistory or generic replacements.
const SOURCE={acsm:'https://pmc.ncbi.nlm.nih.gov/articles/PMC12965823/',pushup:'https://pubmed.ncbi.nlm.nih.gov/21873902/'};
const DAY=86400000;
function stop(reason){return {kind:'stay',reason,autoApply:false};}
function text(x){return typeof x==='string'&&x.trim().length>0;}
function scopeKey(x){return JSON.stringify([x.exercise,x.venue,x.setting,x.programId,x.goalRevision]);}
function isoDay(d){return /^\d{4}-\d{2}-\d{2}$/.test(d||'')&&Number.isFinite(Date.parse(d))&&new Date(Date.parse(d)).toISOString().slice(0,10)===d;}
function range(x,a,b){return Number.isInteger(x)&&x>=a&&x<=b;}
function assessVariant(input={}){
 const {context:c,items,edges,history,now}=input;
 if(!c||!items||!Array.isArray(edges)||!Array.isArray(history)||!Number.isFinite(now))return stop('missing-evidence');
 if(c.active!==false||c.optIn!==true||c.ageKnownAdult!==true||c.safetyClear!==true||
    c.recoveryClear!==true||!['gym','home'].includes(c.environment))return stop('context-guard');
 if(![c.exercise,c.venue,c.setting,c.programId,c.goalRevision].every(text))return stop('unmatched-context');
 const cur=Object.hasOwn(items,c.exercise)?items[c.exercise]:null;
 if(!cur||cur.active!==true||cur.reviewed!==true||!text(cur.pattern)||!text(cur.subtype))return stop('missing-source');
 if(c.anchor&&!c.allowAnchorChange)return stop('anchor');
 const assessed=new Set(),atScope=scopeKey(c);
 // Match exact movement, station/height, plan and objective revision. A known
 // higher effort in newest comparable data must not be discarded to cherry-pick.
 const candidates=history.filter(h=>h&&scopeKey(h)===atScope&&Number.isFinite(h.at)&&
   h.at<=now&&h.at>=now-42*DAY&&isoDay(h.day)&&h.planned===true)
   .slice().sort((a,b)=>a.at-b.at);
 const grouped=new Map();
 for(const h of candidates){const list=grouped.get(h.day)||[];list.push(h);grouped.set(h.day,list);}
 const recent=[...grouped.values()].slice(-2);
 if(recent.length!==2)return stop('two-distinct-sessions-needed');
 if(recent.some(records=>records.some(h=>h.complete!==true||h.modified===true||h.pain!==false||
   h.technique!=='controlled-self-report'||h.tempoConfirmed!==true||
   !range(h.targetSets,1,6)||!Array.isArray(h.series)||h.series.length!==h.targetSets||
   h.series.some(z=>!z||z.complete!==true||z.unit!==cur.unit||!range(z.rir,2,5)||
     !range(z.target,1,120)||!range(z.achieved,z.target,180)||!text(z.tempo)||
     z.tempo!==h.targetTempo))))return stop('recent-work-not-comparable');
 // Work at differing tempo, rep/time unit, dose, height or load is not
 // evidence of control at the current prescription; no load is transferred.
 const doseKey=h=>JSON.stringify([h.targetSets,h.targetTempo,h.series.map(z=>[z.unit,z.target,z.loadContext])]);
 const last=recent.flat();if(!c.dose||!Array.isArray(c.dose.series)||doseKey(c.dose)!==doseKey(last[0])||last.some(h=>h.series.some(z=>!text(z.loadContext))||doseKey(h)!==doseKey(last[0])))return stop('dose-changed');
 if(c.lastRelevantIssue===true||c.changedRecently===true)return stop('new-change-or-issue');
 const verified=[];
 for(const edge of edges){
  if(!edge||edge.from!==c.exercise||!text(edge.to)||assessed.has(edge.to))continue;
  const to=Object.hasOwn(items,edge.to)?items[edge.to]:null;
  if(!to||to.active!==true||to.reviewed!==true||to.mediaVerified!==true||to.available!==true||
     to.allowed!==true||!Array.isArray(to.environments)||!to.environments.includes(c.environment)||
     to.pattern!==cur.pattern||to.subtype!==cur.subtype||to.unit!==cur.unit||
     edge.reviewed!==true||edge.kind!=='one-step-hard'||
     !range(cur.rank,0,9)||!range(to.rank,0,9)||to.rank!==cur.rank+1||
     !Object.values(SOURCE).includes(edge.source)||!text(edge.explain)||
     !Number.isFinite(edge.deltaMinutes)||edge.deltaMinutes<0||
     !Number.isFinite(c.remainingMinutes)||edge.deltaMinutes>c.remainingMinutes)continue;
  assessed.add(edge.to);verified.push({exercise:edge.to,why:edge.explain,source:edge.source});
 }
 if(verified.length!==1)return stop(verified.length?'ambiguous-variant':'no-reviewed-available-variant');
 return {kind:'offer-only',autoApply:false,loadTransfer:false,requiresConsent:true,variant:verified[0]};
}
module.exports={SOURCE,assessVariant};

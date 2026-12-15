'use strict';
// A bounded, deterministic admission gate for optional work. Never mutates history.
// All capacity quantities are integer half-set units, never rounded.
function reserveHorizon({slots, usage=[], caps, windowDays=7, maxNodes=2048}){
 const natural=n=>Number.isSafeInteger(n)&&n>=0;
 const record=x=>x&&typeof x==='object'&&!Array.isArray(x);
 const units=x=>record(x)&&Object.entries(x).every(([k,n])=>Object.hasOwn(caps,k)&&natural(n));
 if(!record(caps)||!Object.values(caps).every(natural)||!Array.isArray(slots)||!slots.length||slots.length>14||!natural(windowDays)||!windowDays||!natural(maxNodes)||!maxNodes||!Array.isArray(usage))throw new Error('invalid horizon');
 if(usage.some(x=>!natural(x?.day)||x.day>=slots[0]?.day||!units(x.credits)))throw new Error('invalid factual credits');
 for(let i=0;i<slots.length;i++){
  const s=slots[i];
  if(!natural(s?.day)||(i&&s.day<=slots[i-1].day)||!natural(s.minutes)||!Array.isArray(s.required)||!Array.isArray(s.options)||!s.options.length||s.options.length>32||new Set(s.options.map(o=>o?.id)).size!==s.options.length)throw new Error('invalid slot');
  if(s.required.some(r=>typeof r?.role!=='string'||!r.role||!natural(r.sets)||!r.sets||!Array.isArray(r.ids)||!r.ids.length)||new Set(s.required.map(r=>r.role)).size!==s.required.length)throw new Error('invalid reserve');
  if(s.options.some(o=>typeof o?.id!=='string'||!o.id||typeof o.eligible!=='boolean'||!natural(o.minutes)||!units(o.credits)||!Array.isArray(o.anchors)||o.anchors.some(a=>typeof a?.role!=='string'||typeof a?.id!=='string'||!natural(a.sets)||!a.sets)||new Set(o.anchors.map(a=>a.role)).size!==o.anchors.length))throw new Error('invalid option');
 }
 if(slots.some(s=>!s.options.some(o=>o.eligible&&o.minutes<=s.minutes&&s.required.every(r=>o.anchors.some(a=>a.role===r.role&&r.ids.includes(a.id)&&a.sets>=r.sets)))))return {status:'no-eligible-primary-option',plan:null,nodes:0};
 // Caller orders options by user-facing value, not by volume. First complete plan wins.
 // A secondary consumes capacity only if the search still produces every later reserve.
 let nodes=0,limit=false;
 const allocations=[];
 function visit(i){
  if(i===slots.length)return allocations.map(({id})=>id);
  const s=slots[i];
  const loads=Object.fromEntries(Object.keys(caps).map(k=>[k,0]));
  for(const line of [...usage,...allocations])if(s.day-line.day<windowDays)for(const [k,n] of Object.entries(line.credits))loads[k]+=n;
  for(const o of s.options){
   if(++nodes>maxNodes){limit=true;return null;}
   if(!o.eligible||o.minutes>s.minutes||s.required.some(r=>!o.anchors.some(a=>a.role===r.role&&r.ids.includes(a.id)&&a.sets>=r.sets)))continue;
   if(Object.entries(caps).some(([k,n])=>loads[k]+(o.credits[k]||0)>n))continue;
   allocations.push({day:s.day,id:o.id,credits:o.credits});
   const plan=visit(i+1);
   if(plan)return plan;
   allocations.pop();
   if(limit)return null;
  }
  return null;
 }
 const plan=visit(0);
 return {status:plan?'reserved':limit?'search-limit':'insufficient-rolling-capacity',plan,nodes:Math.min(maxNodes,nodes)};
}
module.exports={reserveHorizon};

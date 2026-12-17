(function(){
'use strict';
// Explicit training days and local calendar estimates.
const names=Object.freeze(['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi']);
const labels=Object.freeze([1,2,3,4,5,6,0]);
const day='(?:'+names.join('|')+')(?:s)?';
const anchor=String.raw`(?:je\s+(?:peux\s+m'entrainer|m'entraine|veux\s+m'entrainer|m'entraine(?:rai)?|suis\s+disponible)|mes\s+(?:jours|creneaux)\s+(?:pour\s+m'entrainer|d'entrainement)\s*(?::|sont))`;
const prefix=new RegExp(String.raw`^\s*${anchor}\s+(?:(?:en salle|a la maison|a domicile)\s+)?(?:uniquement\s+|seulement\s+|plutot\s+)?`);
const exact=new RegExp(String.raw`^(?:(?:les?|tous\s+les)\s+)?${day}(?:(?:\s*[,]\s*(?:et\s+)?|\s+et\s+|\s*\/\s*)(?:(?:les?)\s+)?${day})*(?:\s+(?:en salle|a la maison|a domicile))?\s*$`);
const range=/^du\s+(lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)\s+au\s+(lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)(?:\s+(?:en salle|a la maison|a domicile))?\s*$/;
// Ignore weekday mentions in unrelated sport/work notes. A standalone availability
// clause needs a recognized structure, not merely a day somewhere in the sentence.
const dayToken=new RegExp(String.raw`\b${day}\b`);
const listAtom=String.raw`(?:(?:les?|tous\s+les)\s+)?${day}`;
const listRun=String.raw`${listAtom}(?:(?:\s*,\s*|\s*/\s*|\s+(?:et|ni)\s+)${listAtom})*`;
const unavailability=String.raw`(?:pas(?:\s+(?:possible|dispo(?:nible)?|libre|de\s+disponibilite))?|impossible|non|indispo(?:nible)?|ni|sauf|jamais)`;
const unavailableFragment=new RegExp(String.raw`^(?:exception\s*:\s*)?(?:${unavailability}\s*[:,-]?\s*${listRun}|${listRun}\s*[:,-]?\s*(?:(?:c'est|je\s+(?:suis|serai))\s+)?${unavailability})(?:\s+(?:en salle|a domicile|a la maison))?$`);
const alternativeFragment=new RegExp(String.raw`^(?:soit\s+)?${listAtom}(?:\s+(?:ou(?:\s+bien)?|soit)\s+${listAtom})+(?:\s+(?:en salle|a domicile|a la maison))?$`);
const bareDayFragment=new RegExp(String.raw`^${listRun}$`);
const negativeScheduling=new RegExp(String.raw`^(?:${listAtom}\s*[,:-]?\s+)?(?:je\s+|j')(?:ne\s+|n')?(?:(?:peux|pourrai|pourrais|suis|serai)\s+(?:pas|plus)(?:\s+(?:m'entrainer|disponible|libre|aller en salle))?|(?:m'entraine|m'entrainerai)\s+(?:pas|plus|jamais))(?:\s+${listRun})?(?:\s+(?:en salle|a domicile|a la maison))?$`);
const partialRange=new RegExp(String.raw`^du\s+${day}\s+au\s+${day}\b`);
function forwardRange(text){
 const m=range.exec(text);
 if(!m)return null;
 const first=labels.indexOf(names.indexOf(m[1])),last=labels.indexOf(names.indexOf(m[2]));
 // Equal endpoints and ranges wrapping to a new week require confirmation, not inference.
 return first>=0&&last>first?labels.slice(first,last+1):[];
}
const normalize=s=>String(s??'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[’‘]/g,"'").trim();
function parseWorkoutDays(input){
 const text=normalize(input);
 if(!text||text.length>750)return {status:'not_stated',days:[]};
 const sections=text.replace(/[—–]/g,',').split(/[.!?;…\n]+|\b(?:par contre|cependant|en revanche|mais)\b/).map(x=>x.trim()).filter(Boolean);
 const decisions=[];
 let hasBareDayFragment=false;
 for(const section of sections){
  const raw=section.replace(/^(?:en fait|finalement)\s*,?\s*/,'');
  const m=prefix.exec(raw);
  if(!m){
   if(!dayToken.test(raw))continue;
   const days=forwardRange(raw);
   if(days){
    if(!days.length)return {status:'clarify',days:[]};
    decisions.push(days);continue;
   }
   if(partialRange.test(raw)||unavailableFragment.test(raw)||alternativeFragment.test(raw)
      ||negativeScheduling.test(raw))return {status:'clarify',days:[]};
   const qualified=/\s+selon les semaines$/.test(raw)?raw.replace(/\s+selon les semaines$/,''):'';
   if(bareDayFragment.test(raw)||qualified&&alternativeFragment.test(qualified))hasBareDayFragment=true;
   continue;
  }
  const tail=raw.slice(m[0].length);
  if(!dayToken.test(tail))continue;
  const days=forwardRange(tail);
  if(days){
   if(!days.length)return {status:'clarify',days:[]};
   decisions.push(days);continue;
  }
  if(!exact.test(tail))return {status:'clarify',days:[]};
  const picks=[...new Set([...tail.matchAll(new RegExp('\\b('+names.join('|')+')s?\\b','g'))].map(m=>names.indexOf(m[1])))];
  if(!picks.length)return {status:'clarify',days:[]};
  decisions.push(labels.filter(k=>picks.includes(k)));
 }
 if(hasBareDayFragment&&decisions.length)return {status:'clarify',days:[]};
 if(!decisions.length)return {status:'not_stated',days:[]};
 if(decisions.some(x=>x.join()!==decisions[0].join()))return {status:'clarify',days:[]};
 return {status:'explicit',days:decisions[0]};
}
function estimateLocalDay(anchorDate,itemsAhead,days){
 if(!(anchorDate instanceof Date)||!Number.isFinite(+anchorDate)||!Number.isInteger(itemsAhead)||itemsAhead<0||itemsAhead>84||
    !Array.isArray(days)||!days.length||new Set(days).size!==days.length||days.some(d=>!Number.isInteger(d)||d<0||d>6))return null;
 const result=new Date(+anchorDate);
 if(itemsAhead===0)return result;
 let count=0;
 // Calendar days in the user's locale, not fixed 24-hour increments across DST.
 for(let j=0;j<600;j++){
  result.setDate(result.getDate()+1);
  if(days.includes(result.getDay())&&++count===itemsAhead)return result;
 }
 return null;
}
const api=Object.freeze({parseWorkoutDays,estimateLocalDay,names});
if(typeof module==='object'&&module.exports)module.exports=api;
else Object.defineProperty(globalThis,'OneStrideWorkoutDays',{value:api,writable:false});
})();

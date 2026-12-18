'use strict';
// Isolated proof: never attach an app reader, a writer, or a transport.
const stock=require('./stock.cjs');
const cap=220000, format='stride-demo-calendar-1';
const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const day=x=>Number.isSafeInteger(x)&&x>=0&&x<=6; // same numbering as Date.getDay
const distinct=(a,p)=>Array.isArray(a)&&a.every(p)&&new Set(a).size===a.length;
const range=(x,min,max)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
const empty=()=>({preferredDays:null,program:null});
const fail=()=>{throw Error('Planning incompatible : aucune donnée n’a été restaurée.');};
function checked(e,p,prior){
 if(!obj(e))fail();
 const a=e.preferredDays;
 if(a!==null&&(!distinct(a,day)||a.length===0||a.length>7))fail();
 if(e.program===null){if(prior?.size)fail();return {preferredDays:a===null?null:a.slice(),program:null};}
 const s=e.program;
 if(!obj(s)||!p||s.id!==p.id||s.frequency!==p.frequency||s.weeks!==p.weeks||
    typeof s.id!=='string'||!s.id||!range(s.frequency,1,7)||!range(s.weeks,1,52)||
    !range(p.total,(s.weeks-1)*s.frequency+1,s.weeks*s.frequency)||!range(p.completed,0,p.total))fail();
 const base=s.baseDays;
 if(!distinct(base,day)||base.length!==s.frequency||!Array.isArray(s.overrides)||s.overrides.length>s.weeks)fail();
 const usable=week=>Math.min(s.frequency,p.total-week*s.frequency);
 const used=new Set();
 const list=s.overrides.map(w=>{
   if(!obj(w)||!range(w.week,0,s.weeks-1)||used.has(w.week)||!Array.isArray(w.days)||w.days.length!==7)fail();
   used.add(w.week);
   const from=w.week*s.frequency;
   const picks=w.days.filter(x=>x!==null);
   if(picks.length!==usable(w.week)||!distinct(picks,x=>range(x,from,from+usable(w.week)-1)))fail();
   return {week:w.week,days:w.days.slice()};
 }).sort((x,y)=>x.week-y.week);
 // Compare proposed and existing placement for every trusted week, including a removed override.
 if(prior){
   const replacement=new Map(list.map(w=>[w.week,w.days]));
   for(const week of list)if(!prior.has(week.week))fail();
   for(const [week,old] of prior){
     if(!range(week,0,s.weeks-1)||!Array.isArray(old)||old.length!==7)fail();
     const from=week*s.frequency;
     const occupied=old.filter(x=>x!==null);
     if(occupied.length!==usable(week)||!distinct(occupied,x=>range(x,from,from+usable(week)-1)))fail();
     const next=replacement.get(week)??Array.from({length:7},(_,i)=>{const j=base.indexOf(i);return j>=0&&j<usable(week)?from+j:null;});
     for(const i of occupied)if((i<p.completed||i===prior.activeOrdinal)&&old.indexOf(i)!==next.indexOf(i))fail();
   }
 }
 return {preferredDays:a===null?null:a.slice(),program:{id:s.id,frequency:s.frequency,weeks:s.weeks,baseDays:base.slice(),overrides:list}};
}
function bounded(x){
 if(new TextEncoder().encode(JSON.stringify(x)).length>cap)throw Error('La sauvegarde complète est trop volumineuse.');
}
function snapshot(profile,calendar,now){
 const payload=stock.snapshot(profile,now);
 // A previously restored session may be parked; preserve the validated draft, never launch it.
 if(!profile.data.active&&profile.data.strideBackupRecovery){
   const d=profile.data.strideBackupRecovery;
   const safe=stock.restore({...payload,data:{...payload.data,strideBackupRecovery:d}}).data.strideBackupRecovery;
   if(!safe||(safe.state.programId&&safe.state.programId!==payload.data.program?.id))fail();
   payload.data.strideBackupRecovery=safe;
 }
 const result={format,payload,calendar:checked(calendar,payload.data.program)};
 bounded(result);
 return result;
}
function restore(raw){
 if(raw?.format==='stride-demo-1')return {profile:stock.restore(raw),calendar:empty()};
 if(raw?.format!==format||!obj(raw.payload))fail();
 bounded(raw);
 const profile=stock.restore(raw.payload);
 const calendar=checked(raw.calendar,profile.data.program);
 return {profile,calendar};
}
module.exports={checked,snapshot,restore};

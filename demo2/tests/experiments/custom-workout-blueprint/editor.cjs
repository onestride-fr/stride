'use strict';
const {validateDraft,nativeReadiness}=require('./blueprint.cjs');
const usable=new Set(['body','confirmed','assumed']);
const norm=s=>String(s??'').normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase().trim();
function findExercises(catalog,availability,query={}){
 return Object.entries(catalog).flatMap(([k,x])=>{
  const status=availability(k,query.venueId);
  if(!usable.has(status)||!['timed','reps'].includes(x.mode)||
     query.muscle&&query.muscle!==x.muscle||query.equipment&&!x.equipment.includes(query.equipment)||
     query.text&&!norm(x.title).includes(norm(query.text)))return [];
  return [{key:k,...x,status}];
 }).sort((a,b)=>a.title.localeCompare(b.title,'fr'));
}
function estimate(d){
 return d.exercises.reduce((total,x,i)=>total+x.series.reduce((sum,z,j)=>sum+
  (Number.isFinite(z.seconds)?z.seconds:(Number(z.reps)||0)*3)+(j<x.series.length-1?(Number(z.rest)||0):0),0)+
  (i<d.exercises.length-1?(Number(x.restAfter)||0):0),0);
}
function revise(d,cmd,catalog,availability,makeId){
 const next=structuredClone(d);
 const row=next.exercises.findIndex(x=>x.occurrence===cmd.occurrence),x=next.exercises[row];
 if(cmd.action==='venue'){next.venueId=cmd.venueId;return next;}
 if(cmd.action==='title'){if(typeof cmd.value!=='string'||cmd.value.length>80)throw Error('Nom trop long');next.title=cmd.value;return next;}
 if(cmd.action==='add'){
  const exercise=catalog[cmd.key];
  if(next.exercises.length>=24||!exercise||!usable.has(availability(cmd.key,d.venueId)))throw Error('Exercice indisponible');
  next.exercises.push({occurrence:makeId(),exercise:cmd.key,restAfter:60,series:[{rest:60,...exercise.mode==='timed'?{seconds:30}:{reps:10}}]});return next;
 }
 if(row<0)throw Error('Exercice introuvable');
 if(cmd.action==='duplicate'){
  if(next.exercises.length>=24)throw Error('Séance complète');
  next.exercises.splice(row+1,0,{...structuredClone(x),occurrence:makeId()});return next;
 }
 if(cmd.action==='remove'){next.exercises.splice(row,1);return next;}
 if(cmd.action==='move'){
  const to=row+cmd.direction;
  if((cmd.direction!==-1&&cmd.direction!==1)||to<0||to>=next.exercises.length)return next;
  [next.exercises[row],next.exercises[to]]=[next.exercises[to],next.exercises[row]];return next;
 }
 if(cmd.action==='after'){if(!Number.isInteger(cmd.value)||cmd.value<0||cmd.value>600)throw Error('Repos invalide');x.restAfter=cmd.value;return next;}
 if(cmd.action==='addSeries'){if(x.series.length>=10)throw Error('Nombre de séries maximal');x.series.push({...x.series.at(-1)});return next;}
 if(cmd.action==='series'||cmd.action==='removeSeries'){
  const i=cmd.series;if(!Number.isInteger(i)||i<0||i>=x.series.length)throw Error('Série introuvable');
  if(cmd.action==='removeSeries'){if(x.series.length<=1)throw Error('Garde au moins une série');x.series.splice(i,1);return next;}
  const f=cmd.field,m=catalog[x.exercise]?.mode,v=cmd.value;
  if(!['kg','rest',m==='timed'?'seconds':'reps'].includes(f)||
    (f==='kg'?v!==null&&(!Number.isFinite(v)||v<0||v>400):!Number.isInteger(v)||v<(f==='rest'?0:1)||v>{rest:600,reps:80,seconds:1800}[f]))throw Error('Valeur de série invalide');
  if(v===null)delete x.series[i][f];else x.series[i][f]=v;return next;
 }
 throw Error('Action introuvable');
}
function ready(d,catalog,status){const draft=validateDraft(d,catalog,(k,v)=>usable.has(status(k,v)));return {draft,...nativeReadiness(draft)};}
module.exports={findExercises,estimate,revise,ready,usable};

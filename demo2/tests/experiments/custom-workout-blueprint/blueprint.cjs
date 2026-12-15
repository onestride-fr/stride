'use strict';
// Local draft only. A copy becomes an independent blueprint, never live state.
const plain=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const integer=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b;
const id=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,60}$/.test(x);
function validateDraft(d,catalog,eligible){
 if(!plain(d)||d.version!==1||typeof d.title!=='string'||!d.title.trim()||d.title.length>80||!id(d.venueId)||
    !Array.isArray(d.exercises)||d.exercises.length<1||d.exercises.length>24||typeof eligible!=='function')throw Error('Séance non valide');
 const used=new Set();
 const exercises=d.exercises.map(x=>{
  if(!plain(x)||!id(x.occurrence)||used.has(x.occurrence)||!id(x.exercise)||!Object.hasOwn(catalog,x.exercise)||
     !eligible(x.exercise,d.venueId)||!Array.isArray(x.series)||!integer(x.series.length,1,10)||
     !integer(x.restAfter,0,600))throw Error('Exercice ou occurrence non valide');
  const mode=catalog[x.exercise]?.mode;used.add(x.occurrence);
  if(!['reps','timed'].includes(mode))throw Error('Type de mouvement non pris en charge');
  const series=x.series.map(s=>{
   if(!plain(s)||!integer(s.rest,0,600)||!integer(mode==='reps'?s.reps:s.seconds,1,mode==='reps'?80:1800)||
      (s.kg!=null&&(!Number.isFinite(s.kg)||s.kg<0||s.kg>400)))throw Error('Série non valide');
   return {rest:s.rest,...mode==='reps'?{reps:s.reps}:{seconds:s.seconds},...(s.kg==null?{}:{kg:s.kg})};
  });
  return {occurrence:x.occurrence,exercise:x.exercise,mode,restAfter:x.restAfter,series};
 });
 return {version:1,title:d.title.trim(),venueId:d.venueId,exercises};
}
function nativeReadiness(draft){
 // Existing native player/journal key on exercise, not on occurrence; a lossy
 // flatten would silently overwrite the second dose. Keep drafts editable.
 const seen=new Set();
 for(const x of draft.exercises){
  if(seen.has(x.exercise))return {launchable:false,reason:'occurrence_ids_required'};
  seen.add(x.exercise);
  if(x.series.some((s,i)=>i>0&&JSON.stringify(s)!==JSON.stringify(x.series[0])))
   return {launchable:false,reason:'per_set_dose_required'};
 }
 return {launchable:false,reason:'adapter_not_integrated'};
}
module.exports={validateDraft,nativeReadiness};

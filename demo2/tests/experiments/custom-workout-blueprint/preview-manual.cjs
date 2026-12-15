'use strict';
// Proof of admission only; never installs d.active or writes profile/storage.
const ID=/^[A-Za-z0-9_-]{1,60}$/;
const exactKeys=(o,keys)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k));
const has=(o,k)=>Object.hasOwn(o,k);
const stop=reason=>Object.freeze({admissible:false,launchEnabled:false,reason});
const freeze=o=>{for(const x of Object.values(o))if(x&&typeof x==='object')freeze(x);return Object.freeze(o);};

function previewManual({registry,owner,revision,modelId,venue,catalogue,eligible,active,adult,safetyClear}={}){
 if(typeof owner!=='string'||!ID.test(owner)||typeof modelId!=='string'||!ID.test(modelId)||
    !registry||registry.owner!==owner)return stop('profile');
 if(registry.version!==1)return stop('version');
 if(!Number.isSafeInteger(revision)||revision<1||registry.revision!==revision)return stop('revision');
 if(active!==null)return stop('active');
 if(adult!==true||safetyClear!==true)return stop('safety');
 if(!Array.isArray(registry.models)||registry.models.length>12)return stop('registry');
 const found=registry.models.filter(x=>x?.id===modelId);
 if(found.length!==1)return stop('model');
 const [{draft,venueRef}]=found;
 if(!exactKeys(draft,['version','title','venueId','exercises'])||draft.version!==1)return stop('shape_or_version');
 if(!venue||typeof venue.ref!=='string'||!venue.ref.trim()||venue.ref!==venueRef||
    typeof draft.venueId!=='string'||!ID.test(draft.venueId)||venue.id!==draft.venueId||
    venue.selectable!==true)return stop('venue');
 if(typeof draft.title!=='string'||!draft.title.trim()||draft.title.length>80||
    !Array.isArray(draft.exercises)||draft.exercises.length<1||draft.exercises.length>24)return stop('shape');
 if(!catalogue||typeof catalogue!=='object'||typeof eligible!=='function')return stop('catalogue');
 const occurrences=new Set(),seen=new Set(),plan=[],details=Object.create(null),manualRules=Object.create(null);
 for(let i=0;i<draft.exercises.length;i++){
  const x=draft.exercises[i];
  if(!exactKeys(x,['exercise','occurrence','mode','series','restAfter'])||typeof x.occurrence!=='string'||
     !ID.test(x.occurrence)||occurrences.has(x.occurrence)||typeof x.exercise!=='string'||!ID.test(x.exercise))return stop('shape');
  const k=x.exercise;
  if(seen.has(k))return stop('occurrence_ids_required');
  if(!has(catalogue,k))return stop('removed_exercise');
  const native=catalogue[k]?.native;
  if(!['reps','hold','cardio'].includes(native)||x.mode!==(native==='reps'?'reps':'timed'))return stop('exercise_mode');
  try{if(eligible(k,venue.ref)!==true)return stop('unavailable');}catch{return stop('unavailable');}
  const integer=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b;
  if(!Array.isArray(x.series)||!integer(x.series.length,1,10)||!integer(x.restAfter,0,600))return stop('dose');
  const durationKey=native==='reps'?'reps':'seconds',s=x.series[0],allowed=(v)=>exactKeys(v,has(v??{},'kg')?['rest',durationKey,'kg']:['rest',durationKey]);
  for(const z of x.series){
   if(!allowed(z)||!integer(z.rest,0,600)||!integer(z[durationKey],1,native==='reps'?50:1800)||
      (has(z,'kg')&&(native!=='reps'||!Number.isFinite(z.kg)||z.kg<0||z.kg>400)))return stop('dose');
   if(z.rest!==s.rest||z[durationKey]!==s[durationKey]||has(z,'kg')!==has(s,'kg')||z.kg!==s.kg)return stop('per_set_dose_required');
  }
  if(native==='cardio'&&x.series.length!==1)return stop('cardio_series_unsupported');
  occurrences.add(x.occurrence);seen.add(k);plan.push(k);
  details[k]={sets:x.series.length,rest:s.rest,...(native==='reps'?{reps:String(s.reps)}:
     native==='hold'?{holdSeconds:s.seconds}:{minutes:s.seconds/60})};
  // Separate explicit intent until shared player supports exact manual targets.
  manualRules[k]={restBetween:s.rest,restAfter:x.restAfter,...(has(s,'kg')?{plannedKg:s.kg}:{})};
 }
 return freeze({admissible:true,launchEnabled:false,owner,revision,modelId,venueRef,title:draft.title,plan,details,manualRules,
  report:'shared_player_manual_dose_not_connected'});
}

function recheckManual(before,args){
 const after=previewManual(args);
 if(!after.admissible)return after;
 if(!before?.admissible||JSON.stringify(before)!==JSON.stringify(after))return stop('snapshot_changed');
 return after;
}
module.exports={previewManual,recheckManual};

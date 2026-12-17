'use strict';
// QA model only. Call only with a fresh authoritative guarded writer snapshot.
const typed = new Set(['external_load_kg','assistance_kg','bodyweight']);
const bad = reason => ({ok:false,reason});
const own = (o,k) => Object.prototype.hasOwnProperty.call(o,k);
function pick(v) {
 const a=v?.active;
 if(!a || a.partial || a.closed || v.screen!=='rest' || !Number.isFinite(a.restUntil) || a.restUntil<=0) return bad('not_in_rest');
 if(a.resumedFrom||a.stoppedAt||a.shared||a.isSharedWorkout||a.sharedInviteId||a.sharedPeer)return bad('archived_or_shared_origin');
 if(!v.ownerId || !a.attemptId || typeof v.revision!=='string' || !v.revision) return bad('missing_writer_identity');
 if(!Array.isArray(a.logs)) return bad('missing_series');
 const entry=a.logs.at(-1);
 // Do not skip earlier incomplete/timed/rejected events or infer from the next exercise.
 if(!entry) return bad('missing_series');
 if(entry.status!=='complete'||entry.reason||entry.feel==='pain'||own(entry,'durationSeconds')||entry.source==='youtube') return bad('series_not_editable');
 if(typeof entry.setId!=='string'||!entry.setId||a.logs.filter(x=>x?.setId===entry.setId).length!==1) return bad('missing_or_ambiguous_series_identity');
 if(!typed.has(entry.loadKind)||!entry.k||!Number.isInteger(entry.reps)||entry.reps<1||entry.reps>50||!Number.isFinite(entry.kg)||entry.kg<0||(entry.loadKind==='bodyweight'&&entry.kg!==0))return bad('unknown_or_invalid_logged_load');
 return {ok:true,entry,a};
}
function open(v) {
 const p=pick(v); if(!p.ok)return p;
 const {entry:e,a}=p;
 return {ok:true,ticket:{ownerId:v.ownerId,attemptId:a.attemptId,expectedRevision:v.revision,restUntil:a.restUntil,i:a.i,s:a.s,setId:e.setId,k:e.k,kg:e.kg,reps:e.reps,loadKind:e.loadKind},form:{exercise:e.k,kg:e.kg,reps:e.reps,loadKind:e.loadKind}};
}
function amend(v,t,changes) {
 if(changes?.cancel===true) return {ok:true,mutated:false,view:v};
 if(!t||!v?.active||v.ownerId!==t.ownerId||v.active?.attemptId!==t.attemptId||v.revision!==t.expectedRevision||v.active.restUntil!==t.restUntil||v.active.i!==t.i||v.active.s!==t.s)return bad('stale');
 const p=pick(v);if(!p.ok)return p;
 const {entry:e,a}=p;
 if(e.setId!==t.setId||e.k!==t.k||e.loadKind!==t.loadKind||e.kg!==t.kg||e.reps!==t.reps)return bad('stale');
 if(!changes||typeof changes!=='object'||Object.keys(changes).some(k=>!['kg','reps'].includes(k)))return bad('invalid_fields');
 const kg=own(changes,'kg')?changes.kg:e.kg,reps=own(changes,'reps')?changes.reps:e.reps;
 if(!Number.isFinite(kg)||kg<0||!Number.isInteger(reps)||reps<1||reps>50||(e.loadKind==='bodyweight'&&kg!==0))return bad('invalid_dose');
 if(kg===e.kg&&reps===e.reps)return {ok:true,mutated:false,view:v};
 const logs=[...a.logs.slice(0,-1),{...e,kg,reps}];
 // Model returns the proposal only. The transactional writer must atomically CAS the original revision.
 return {ok:true,mutated:true,expectedRevision:t.expectedRevision,view:{...v,active:{...a,logs}}};
}
module.exports={open,amend};

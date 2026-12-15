(function(root){
'use strict';
// Experimental decision only. No UI, storage or network. A missed range and
// high fatigue twice are corroboration, not a medical assessment.
function localRecovery({sets,rest,reps,gym,now,programId,kind,goalSince=0,attempts}) {
  if (!Number.isInteger(sets) || sets < 3 || sets > 4 || !gym || !programId || !kind ||
      !Number.isInteger(rest) || rest < 0 || !Number.isFinite(now) ||
      !Array.isArray(attempts) || attempts.length !== 2) return null;
  const normalized = v => typeof v === 'string' ? v.trim().replace(/\s/g, '').replace('–','-') : '';
  const range = /^(\d+)-(\d+)$/.exec(normalized(reps));
  if (!range) return null;
  const [low,high] = range.slice(1).map(Number);
  if (low < 6 || high <= low || high > 20) return null;
  let previousAt = 0, load;
  for (const x of attempts) {
    if (!x || !Number.isFinite(x.at) || x.at < Math.max(goalSince, now-21*86400000) ||
        x.at >= now || (previousAt && x.at-previousAt < 12*3600000) ||
        x.gym !== gym || x.programId !== programId || x.kind !== kind ||
        x.interrupted || x.health || x.adjusted || x.fatigue !== 'high' ||
        x.baseline?.sets !== sets || normalized(x.baseline?.reps) !== normalized(reps) ||
        x.baseline?.rest !== rest || !Array.isArray(x.logs) || x.logs.length !== sets) return null;
    let misses = 0;
    for (const [i,z] of x.logs.entries()) {
      if (!z || z.gym !== gym || z.setNumber !== i+1 || z.status !== 'complete' || z.durationSeconds ||
          !['normal','hard'].includes(z.feel) || z.loadKind === 'assistance' ||
          !Number.isFinite(z.kg) || z.kg <= 0 ||
          !Number.isInteger(z.reps) || z.reps < 1 || z.reps > high) return null;
      if (load !== undefined && z.kg !== load) return null;
      load = z.kg;
      if (z.reps < low) misses++;
    }
    if (misses < 2) return null;
    previousAt = x.at;
  }
  return {sets:sets-1,reason:'repeated-dose-miss'};
}
const api = {localRecovery};
if(typeof module==="object"&&module.exports)module.exports=api;
else root.OneStrideCoachConsolidation=api;

})(typeof globalThis==='object'?globalThis:this);

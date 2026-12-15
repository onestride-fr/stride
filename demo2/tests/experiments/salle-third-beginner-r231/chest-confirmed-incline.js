// Only changes the sole direct pectoral movement in this prescription.
const STRIDE_CHEST_GYM_FALLBACK='chest-gym-confirmed-incline';
function strideConfirmedChestGymContext(p,now){
 const g=gyms[gymName()];
 return !!p&&[2,3].includes(p.frequency)&&p.focus==='chest'&&
  (p.secondary||[]).every(k=>['balanced','muscle','maintenance','fat'].includes(k))&&
  !p.trial&&!p.onceKind&&!strideAtHome()&&!strideProgramLayout(p)&&!p.stridePendingLayout&&
  d.level==='beginner'&&strideAge()>=18&&d.strideGymConfirmed===true&&
  (!p.gym||p.gym===gymName())&&g&&!g.archived&&g.absent?.includes('press')&&!exercisePresent('press')&&
  exercisePresent('incline')&&safeAvailable('incline')&&
  !['dbpress','barbench','cablepress','decline','trxpress'].some(k=>exercisePresent(k)&&safeAvailable(k))&&
  !String(p.sports||'').trim()&&!(p.sportFrequency>0)&&!p.eventName&&!p.eventDate&&(!p.sportPriority||p.sportPriority==='auto')&&
  coachScreenAllows(d.coachScreen)&&!(d.coachRestrictions||[]).length&&!(d.movementRestrictions||[]).length&&!(d.painExcluded||[]).length&&
  !hardFatigue(now)&&!strideRecentHealthSignal(now)&&readinessState(now).factor===1&&!externalExposure(now).muscles.size;
}
function strideConfirmedInclineFallback(p,kind,mins,now,opts,factor,tired,ext,ready,event,baseline,pool,allocate){
 if((p.strideWeekStrategy||strideRuntimeGymStrategy(p))!==STRIDE_CHEST_GYM_FALLBACK||
    !['fullA','fullB','upperA','upperB'].includes(kind)||mins<30||mins>60||
    d.active||opts.forceCheck||opts.chooseTraining||factor!==1||tired||ext.hard||ext.muscles.size||ready.factor!==1||event.factor!==1||
    !strideConfirmedChestGymContext(p,now))return null;
 const direct=baseline.filter(r=>muscleFor(r.k)==='chest');
 if(direct.length!==1)return null;
 const old=direct[0];
 if(!['dbpress','barbench','cablepress','decline','trxpress'].includes(old.k)||exercisePresent(old.k)||!pool.includes(old.k))return null;
 // Preserve a machine/implement with recorded comparable repetitions at this gym.
 if((d.history||[]).some(h=>(h.gym||'Pessac')===gymName()&&(h.logs||[]).some(z=>z?.k===old.k&&
   (z.gym||h.gym||'Pessac')===gymName()&&z.status==='complete'&&Number.isInteger(z.reps)&&z.reps>0)))return null;
 const proposed=allocate(pool.filter(k=>k!=='incline').map(k=>k===old.k?'incline':k)), row=proposed.find(x=>x.k==='incline');
 if(!row||row.sets!==old.sets||proposed.length!==baseline.length||proposed.some(r=>r.k===old.k))return null;
 if(baseline.some(b=>b!==old&&!proposed.some(x=>x.k===b.k&&x.sets===b.sets&&x.rest===b.rest&&x.reps===b.reps)))return null;
 const minutes=a=>a.reduce((n,r)=>n+r.minutes,0);
 return minutes(proposed)<=minutes(baseline)?proposed:null;
}


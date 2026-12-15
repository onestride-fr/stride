const fs=require('fs'),A=require('assert/strict'),crypto=require('crypto');
function adapt(s){
const once=(a,b)=>{if(s.split(a).length!==2)throw Error(a);s=s.replace(a,()=>b)};
once('function strideRuntimeGymStrategy(p){', `function strideGluteComplementContext(p,now=Date.now()){
 return ['beginner','regular','advanced'].includes(d.level)&&p?.focus==='glutes'&&p.frequency===2&&
  (p.secondary||[]).every(k=>['balanced','muscle','maintenance','upper'].includes(k))&&
  strideAge()>=18&&d.strideGymConfirmed===true&&!strideAtHome()&&!strideProgramLayout(p)&&
  !gyms[gymName()]?.archived&&(!p.gym||p.gym===gymName())&&
  (!p.sportPriority||p.sportPriority==='auto')&&!p.eventName&&!p.eventDate&&
  ((!String(p.sports||'').trim()&&!(p.sportFrequency>0))||strideFoundationSportContext(p))&&
  !d.eventName&&!d.eventDate&&(!d.sportPriority||d.sportPriority==='auto')&&
  coachScreenAllows(d.coachScreen)&&!((d.coachRestrictions||[]).length||(d.movementRestrictions||[]).length||(d.painExcluded||[]).length)&&
  readinessState(now).factor===1&&!hardFatigue(now)&&!externalExposure(now).muscles.size&&
  ['hip','leg','abduct'].every(k=>exercisePresent(k)&&safeAvailable(k));
}
function strideRuntimeGymStrategy(p){`);
once("if(strideRecommendBalancedFive(p))return 'balanced-five';","if(strideGluteComplementContext(p))return 'glute-two-complement';\n if(strideRecommendBalancedFive(p))return 'balanced-five';");
once("['balanced-five','full-paired','full-paired-foundation','full-paired-foundation-outside',STRIDE_PEC_MACHINE_WEEK].includes(strategyAtLaunch)", "['balanced-five','full-paired','full-paired-foundation','full-paired-foundation-outside',STRIDE_PEC_MACHINE_WEEK,'glute-two-complement'].includes(strategyAtLaunch)");
once("if(remaining>=8)warnings.push('Séance plus courte", `// Keep the first weekly Hip Thrust as anchor; complement the second lower-body dose with hip abduction.
if(kind==='fullB'&&mins>=45&&mins<=60&&strideRuntimeGymStrategy(p)==='glute-two-complement'&&
   strideGluteComplementContext(p,now)&&!chooseTraining&&details.hip&&['leg','hack','belt'].some(k=>details[k]&&exercisePresent(k)&&safeAvailable(k))&&!details.abduct&&
   !seriesPreferences.some(row=>row.k==='hip'&&row.preferenceN>row.sets)&&
   (opts.futurePreview||recordedSessions().some(h=>h.programId===p.id&&h.sessionNumber===p.completed&&
     h.gym===gymName()&&!h.partial&&!h.shortened&&!h.once&&!h.supplemental&&!h.isSharedWorkout&&
     Number.isInteger(h.originalPrescription?.hip?.sets)&&h.originalPrescription.hip.sets>0&&
     h.logs.filter(z=>z.k==='hip'&&strideSeriesLogged(z)&&z.feel!=='pain').length>=h.originalPrescription.hip.sets&&
     !h.logs.some(z=>z.k==='hip'&&z.feel==='pain')))){
 const {sets,rest,minutes,intensity}=details.hip;
 details.abduct={sets,rest,reps:'10–15',minutes,intensity};
 plan[plan.indexOf('hip')]='abduct';
 delete details.hip;
}
if(remaining>=8)warnings.push('Séance plus courte`);
return s;
}
const [source,dest]=process.argv.slice(2);
A.notEqual(source,dest);if(!dest.endsWith('/rehearsal-r78/index.html'))throw Error('Isolated path only');
const html=fs.readFileSync(source,'utf8');
A.equal(crypto.createHash('sha256').update(html).digest('hex'),'a9a7b61a5ed663b1b1b0f0b254eeae8f0f7b4333bb3a4b3072c2acd8562fe29d');
fs.writeFileSync(dest,adapt(html));
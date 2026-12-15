const cases=[];
const dday=(at,n)=>{const v=new Date(at);v.setDate(v.getDate()+n);return +v};
const nonTimed=s=>s.plan.filter(k=>!isTimed(k));
const upper=k=>({press:'push',incline:'push',dbpress:'push',barbench:'push',row:'pull',lowrow:'pull',lat:'pull',cablelatbar:'pull',dbrow:'pull'}[k]);
const muscles=['glutes','chest','back','shoulders','triceps','biceps','quads','hamstrings','calves','core'];
const lower=s=>['lowerA','lowerB','lowerFocus','lowerSplit','fullA','fullB'].includes(s.kind)&&nonTimed(s).some(k=>muscleFor(k)==='glutes');
const upperKind=s=>['upperA','upperB','upperSplit','upperFocus'].includes(s.kind);
const dose=(s,k)=>s.details[k]&&[s.details[k].sets,s.details[k].reps,s.details[k].rest];
const identical=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const calcWeek=(ss,m,indirect)=>ss.reduce((n,s)=>n+nonTimed(s).reduce((p,k)=>p+(indirect?(muscleCredits(k)[m]||0):Number(muscleFor(k)===m))*s.details[k].sets,0),0);
function choose(ctx,mins,slots){
 const Q=window.qaGlute,base=Q.simulate(ctx,mins,slots),f=ctx.program.frequency;
 const metrics={scope:0,structure:0,matching:0,calendar:0,proposed:0,rejectNative:0,rejectFollowon:0,dose:0,anchor:0,safety:0,duration:0,accepted:0,noPushDonor:0,noPullDonor:0,coreAbsentOnLower:0,coreAlreadyInDonor:0,sameCoreBoth:0,unmatchedDose:0,alreadyRecall:0,invalid:0,supplemental:0,changedKind:0,packetStation:0,invalidWithoutPacketStation:0,packetReasons:{}};
 const sig=JSON.stringify(ctx);
 if(!base)return {why:'stock_invalid',metrics};
 const plans=base.results,mask={plans,metrics};
 if(ctx.movementRestrictions?.length||ctx.painExcluded?.length||!ctx.strideGymConfirmed){metrics.scope++;return {...mask,why:'restrictions'};}
 if(!Q.chronology(ctx,slots)){metrics.calendar++;return {...mask,why:'calendar'};}
 const tx=plans.slice(0,f).findIndex(upperKind),low=plans.slice(0,f).map((s,i)=>lower(s)?i:-1).filter(i=>i>=0);
 if(tx<0||low.length<2){metrics.structure++;return {...mask,why:'not_two_lower_and_upper'};}
 const donor=plans[tx], first=(s,r)=>nonTimed(s).find(k=>upper(k)===r),confirmed=k=>gyms[ctx.gym].present.includes(k)&&!gyms[ctx.gym].absent.includes(k)&&safeAvailable(k);
 const extras=r=>nonTimed(donor).filter(k=>upper(k)===r&&k!==first(donor,r)&&confirmed(k));
 const accessories=i=>nonTimed(plans[i]).filter(k=>muscleFor(k)==='core'&&!strideCompound(k)&&confirmed(k));
 const proposals=[];
 if(!extras('push').length)metrics.noPushDonor++;
 if(!extras('pull').length)metrics.noPullDonor++;
 if(low.some(i=>accessories(i).length===0))metrics.coreAbsentOnLower++;
 for(const p of extras('push'))for(const q of extras('pull'))for(const rev of [0,1]){
  const a=low[rev],b=low[1-rev];
  if(nonTimed(plans[a]).some(k=>upper(k)==='push')||nonTimed(plans[b]).some(k=>upper(k)==='pull')){metrics.alreadyRecall++;continue;}
  for(const z of accessories(a))for(const w of accessories(b)){
   if(z===w){metrics.sameCoreBoth++;continue;} if(donor.plan.includes(z)||donor.plan.includes(w)){metrics.coreAlreadyInDonor++;continue;} if(dose(donor,p)[0]!==dose(plans[a],z)[0]||dose(donor,q)[0]!==dose(plans[b],w)[0]){metrics.unmatchedDose++;continue;}
   proposals.push({p,q,z,w,a,b});
  }
 }

 if(['single','existing'].includes(processStyle)){
  proposals.length=0;
  for(const receiver of low)for(const role of ['push','pull'])for(const exercise of extras(role)){
   const opposite=role==='push'?'pull':'push';
   if(nonTimed(plans[receiver]).some(k=>upper(k)===role)||!first(donor,opposite))continue;
   for(const accessory of accessories(receiver)){
    if(donor.plan.includes(accessory)||!confirmed(accessory))continue;
    proposals.push({simple:true,receiver,exercise,accessory,role});
   }
  }
 }
 if(!proposals.length){metrics.matching++;return {...mask,why:'no_confirmed_dose_matched_exchange'};}
 for(const v of proposals){
  metrics.proposed++;
  const recipes=plans.slice(0,f).map((s,i)=>{
   const map=new Map(nonTimed(s).map(k=>[k,dose(s,k)]));

   if(v.simple){
    if(i===tx){map.delete(v.exercise);map.set(v.accessory,[dose(plans[v.receiver],v.accessory)[0]]);}
    if(i===v.receiver){map.delete(v.accessory);map.set(v.exercise,[dose(donor,v.exercise)[0]]);}
    return map;
   }
   if(i===tx){map.delete(v.p);map.delete(v.q);map.set(v.z,dose(plans[v.a],v.z));map.set(v.w,dose(plans[v.b],v.w));}
   if(i===v.a){map.delete(v.z);map.set(v.p,dose(donor,v.p));}
   if(i===v.b){map.delete(v.w);map.set(v.q,dose(donor,v.q));}
   return map;
  });
  let state=ctx;const seq=[];
  for(let j=0;j<f;j++){
   const map=recipes[j];window.qaGlutePacketReject=null;const unchanged=processStyle==='existing'?nonTimed(plans[j]).filter(k=>map.has(k)&&identical(map.get(k),dose(plans[j],k))):[];const newer=Q.packet(state,mins,slots[j],{ids:[...map.keys()],doses:Object.fromEntries([...map].map(([k,v])=>[k,v[0]])),sameExisting:unchanged});
   if(!newer?.valid||newer.supplemental||newer.kind!==plans[j].kind){metrics.safety++;if(!newer?.valid)metrics.invalid++;if(newer?.supplemental)metrics.supplemental++;if(newer?.kind!==plans[j].kind)metrics.changedKind++;const x=window.qaGlutePacketReject;if(x){metrics.packetStation++;const reason=x.unsafe.length?'unsafe_station':'existing_or_required_station_unconfirmed';metrics.packetReasons[reason]=(metrics.packetReasons[reason]||0)+1;}else{metrics.invalidWithoutPacketStation++;const k=newer?.reason||'unknown';metrics.packetReasons[k]=(metrics.packetReasons[k]||0)+1;}break;}
   if(newer.remaining<0||mins-newer.remaining>mins){metrics.duration++;break;}
   if(nonTimed(newer).length!==map.size||!nonTimed(newer).every(k=>map.has(k)&&(map.get(k).length===1?dose(newer,k)[0]===map.get(k)[0]:identical(dose(newer,k),map.get(k))))){metrics.dose++;break;}
   if(plans[j].plan.some(k=>(isTimed(k)||muscleFor(k)==='glutes')&&!identical(dose(plans[j],k),dose(newer,k)))){metrics.anchor++;break;}
   seq.push(newer);state=Q.advance(state,slots[j],newer,mins);
  }
  if(seq.length!==f){metrics.rejectNative++;continue;}
  const tail=Q.simulate(state,mins,slots.slice(f));

  const future=tail?.results;
  const protectedFuture=v.simple?future&&future.every((s,i)=>{
   const old=plans[f+i];if(!s.valid||s.supplemental||s.kind!==old.kind||s.remaining<0)return false;
   if(nonTimed(old).some(k=>(muscleFor(k)==='glutes'||k===first(old,'push')||k===first(old,'pull'))&&!identical(dose(old,k),dose(s,k))))return false;
   if(nonTimed(s).some(k=>!old.plan.includes(k)&&!confirmed(k)))return false;
   return true;})&&muscles.some(m=>[true,false].some(mode=>calcWeek(future,m,mode)+1e-8<calcWeek(plans.slice(f),m,mode)))===false:
   future&&identical(plans.slice(f).map(s=>[s.plan,s.details]),future.map(s=>[s.plan,s.details]));
  if(!protectedFuture||muscles.some(m=>[false,true].some(mode=>calcWeek(seq,m,mode)+1e-8<calcWeek(plans.slice(0,f),m,mode)))){metrics.rejectFollowon++;continue;}
  if(JSON.stringify(ctx)!==sig)throw Error('unexpected source-state mutation');
  if(processStyle==='existing'&&seq.some((s,i)=>nonTimed(s).some(k=>!confirmed(k)&&!identical(dose(s,k),dose(plans[i],k)))))throw Error('unconfirmed movement changed');
  metrics.accepted++;return {...mask,why:'accepted_pair',result:{exchange:v,seq},metrics};
 }
 if(JSON.stringify(ctx)!==sig)throw Error('unexpected source-state mutation');
 return {...mask,why:'engine_refused_paired_recipe',metrics};
}
const pub=['bike','leg','ham','hip','press','row','lat','shoulder','tri','curl','pal','dead','calf','incline','pec','abduct','kick','lowrow','cablelatbar','dbpress','dbrow','barbench'];
for(const level of ['new','regular','advanced'])for(const mins of [30,45,60,75])for(const gear of ['complete','no_vertical','assumed','no_secondary_push'])for(const experience of ['new','returning','familiar'])for(const restricted of [false,true]){
 const venue='Fictif',start=+new Date(2026,2,23,19),days=[1,3,5];
 const omit=gear==='no_vertical'?['lat','cablelatbar']:gear==='assumed'?['row','lat','lowrow','cablelatbar','dbrow']:gear==='no_secondary_push'?['incline','dbpress','barbench']:[];gyms={[venue]:{present:pub.filter(k=>!omit.includes(k)).concat(gear==='assumed'?['eq_lat_bar']:[]),absent:gear==='assumed'?[]:omit}};
 const program={id:'pair',focus:'glutes',secondary:['upper'],frequency:3,strideWeekdays:days,weeks:8,total:24,completed:0,started:start,sessions:[],partialSessions:[],changes:[]};
 let ctx={birthDate:'1984-05-21',history:[],gym:venue,strideGymConfirmed:true,strideResistanceExperience:experience,coachScreen:'none',level,settings:{},lastDuration:mins,readiness:[],program,movementRestrictions:restricted?['push']:[]};
 d=ctx;program.strideWeekStrategy=strideRuntimeGymStrategy(program);
 const windows=[];
 for(let week=0;week<4;week++){
  const dates=[0,7].flatMap(o=>days.map(day=>dday(start,o+week*7+day-1))),snap=JSON.stringify(ctx);
  const trial=choose(ctx,mins,dates);
  if(snap!==JSON.stringify(ctx))throw Error('read-only boundary broken');
  windows.push(trial);
  const actual=window.qaGlute.simulate(ctx,mins,dates.slice(0,3));if(!actual)break;
  ctx=actual.ctx;d=ctx;
 }
 cases.push({level,mins,gear,experience,restricted,windows});
}
return cases;

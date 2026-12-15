const results=[];
const gluteUpper=['glutes','chest','back','shoulders','biceps','triceps'];
const directs=(spec,m)=>spec.plan.reduce((n,k)=>n+(!isTimed(k)&&muscleFor(k)===m?spec.details[k].sets:0),0);
const credit=(spec,m)=>spec.plan.reduce((n,k)=>n+(!isTimed(k)?(muscleCredits(k)[m]||0)*spec.details[k].sets:0),0);
const total=(spec,m)=>spec.reduce((n,s)=>n+directs(s,m),0);
const work=s=>s.plan.reduce((n,k)=>n+(!isTimed(k)?s.details[k].sets:0),0);
const roles={press:'push',dbpress:'push',incline:'push',row:'pull_h',lowrow:'pull_h',lat:'pull_v'};
const upper=s=>new Set(s.plan.map(k=>roles[k]).filter(Boolean));
const focus=s=>directs(s,'glutes')>0&&['lowerA','lowerB','lowerFocus','lowerSplit','fullA','fullB'].includes(s.kind);
const shifted=(ms,n)=>{const v=new Date(ms);v.setDate(v.getDate()+n);return +v;};
const availability=(spec,ctx)=>{const prior=d;try{d=ctx;return spec.plan.every(k=>safeAvailable(k)&&(exercisePresent(k)||isTimed(k)));}finally{d=prior}};
function sameRep(p,q,k){return p.plan.includes(k)&&q.plan.includes(k)&&p.details[k].sets===q.details[k].sets&&p.details[k].rest===q.details[k].rest&&p.details[k].reps===q.details[k].reps;}
function checked(old,newer,mins,ctx,redistribute=false){
 if(!newer?.valid||newer.supplemental||old.kind!==newer.kind||mins-newer.remaining>mins||work(newer)>work(old)||!availability(newer,ctx))return false;
 if(gluteUpper.some(m=>redistribute&&m!=='glutes'?directs(old,m)>0&&directs(newer,m)===0:directs(newer,m)<directs(old,m)))return false;
 // Guard every original compound dose, all timed phases, and any existing direct glute movement.
 if(old.plan.some(k=>{
  const muscle=muscleFor(k), flex=redistribute&&gluteUpper.includes(muscle)&&muscle!=='glutes'&&!isTimed(k);
  if(!(strideCompound(k)||isTimed(k)||muscle==='glutes'))return false;
  if(!flex)return !sameRep(old,newer,k);
  return !newer.plan.includes(k)||old.details[k].reps!==newer.details[k].reps||old.details[k].rest!==newer.details[k].rest;
 }))return false;
 // Removing a distinct knee, hamstrings or core stimulus to manufacture variety is not permitted.
 if(['quads','hamstrings','core'].some(m=>directs(old,m)>0&&directs(newer,m)===0))return false;
 return true;
}
function chooseGlute(ctx,mins,slots,allow){
 const F=ctx.program.frequency,h=window.qaGlute,stock=h.simulate(ctx,mins,slots);
 const diag={forecast:0,role:0,blocked:0,missing:0,primed:0,sessionFail:0,futureFail:0,accepted:0,timeCountOrSafety:0,roleOrAnchor:0,weekDirect:0,weekCredit:0,missingTail:0}; const snap=JSON.stringify(ctx);
 if(!stock){return {reason:'stock_incomplete',diag};}
 const common={stock:stock.results,diag};
 if(!allow)return {...common,reason:'observation'};
 if(!h.chronology(ctx,slots)||mins<30||ctx.active||ctx.painExcluded?.length||ctx.movementRestrictions?.length||ctx.coachRestrictions?.length||ctx.strideGymConfirmed!==true)return {...common,reason:'excluded'};
 let state=ctx;const arm=[]; const history=canonicalPrefix(stock.results.slice(0,F));
 const pushPull=history.has('push')&&(history.has('pull_h')||history.has('pull_v'));
 if(!pushPull)return {...common,reason:'baseline_no_upper_pair'};
 for(let i=0;i<F;i++){
  const base=stock.results[i];
  if(focus(base)){
   const current=upper(base),prior=stock.results.slice(0,F).filter((_,j)=>i!==j).map(upper);
   for(const k of ['press','row','lat','lowrow']){
    const role=roles[k];
    if(current.has(role)||!prior.some(x=>role==='push'?x.has('pull_h')||x.has('pull_v'):x.has('push'))){diag.role++;continue;}
    const station=gyms[ctx.gym]; if(!station.present.includes(k)||station.absent.includes(k)||!safeAvailable(k)){diag.blocked++;continue;}
    // Preserve the native base count and time. Every retained repère gets exactly its old dose.
    const locks=Object.fromEntries(base.plan.filter(k=>!isTimed(k)&&(strideCompound(k)||muscleFor(k)==='glutes')).map(k=>[k,base.details[k].sets]));
    diag.forecast++;
    const spec=h.calc(state,mins,slots[i],{k,locks,maxSets:work(base),gluteRecall:true});
    if(!spec.plan.includes(k)||spec.details[k].sets<2){diag.missing++;continue;}
    if(!checked(base,spec,mins,state)){diag.sessionFail++;continue;}
    diag.primed++;
    const next=h.simulate(h.advance(state,slots[i],spec,mins),mins,slots.slice(i+1));
    const full=next&&[...stock.results.slice(0,i),spec,...next.results];
    if(!full){diag.missingTail++;diag.futureFail++;continue;}
    const quality=full.some((s,j)=>!checked(stock.results[j],s,mins,ctx,processStyle==='weekly'&&j>i&&j<F));
    if(quality){
      if(full.some((s,j)=>!s.valid||s.supplemental||s.kind!==stock.results[j].kind||s.remaining<0||work(s)>work(stock.results[j])||!availability(s,ctx)))diag.timeCountOrSafety++;
      else diag.roleOrAnchor++;
    }
    const directLoss=gluteUpper.some(m=>total(full.slice(0,F),m)<total(stock.results.slice(0,F),m)||total(full.slice(F),m)<total(stock.results.slice(F),m));
    const creditLoss=gluteUpper.slice(1).some(m=>[0,F].some(j=>full.slice(j,j+F).reduce((n,s)=>n+credit(s,m),0)+1e-8<stock.results.slice(j,j+F).reduce((n,s)=>n+credit(s,m),0)));
    if(directLoss)diag.weekDirect++;
    if(creditLoss)diag.weekCredit++;
    if(quality||directLoss||creditLoss){diag.futureFail++;continue;}
    diag.accepted++;arm.push({slot:i,k,full});
   }
  }
  state=h.advance(state,slots[i],base,mins);
 }
 if(JSON.stringify(ctx)!==snap)throw Error('mutation of real input');
 arm.sort((a,b)=>a.slot-b.slot||a.k.localeCompare(b.k,'en'));return {...common,win:arm[0]||null,reason:arm.length?'positive':'no_gain_without_sacrifice'};
}
function canonicalPrefix(week){return new Set(week.flatMap(s=>[...upper(s)]));}
const gear=['bike','leg','ham','hip','press','row','lat','shoulder','tri','curl','pal','dead','calf','incline','pec','abduct','kick'];
for(const lvl of ['new','regular','advanced'])for(const freq of [2,3])for(const mins of [30,45,60])for(const inventory of ['full','narrow','assumed','alternate'])for(const experience of ['new','returning'])for(const safe of ['clear','limited']){
 const gym='Salle fictive',start=+new Date(2026,0,5,19),weekdays=freq===2?[1,4]:[1,3,5];
 const present=inventory==='full'?gear.slice():gear.filter(k=>!['lat','row'].includes(k)).concat(inventory==='alternate'?['lowrow']:inventory==='assumed'?['eq_lat_bar']:[]);
 gyms={[gym]:{present,absent:inventory==='alternate'?['lat','row']:[]}};
 const program={id:'fictif',focus:'glutes',secondary:['upper'],frequency:freq,strideWeekdays:weekdays,weeks:8,total:freq*8,completed:0,started:start,sessions:[],partialSessions:[],changes:[]};
 let ctx={birthDate:'1984-05-21',history:[],gym,strideGymConfirmed:true,strideResistanceExperience:experience,coachScreen:'none',level:lvl,settings:{},lastDuration:mins,readiness:[],program,movementRestrictions:safe==='limited'?['push']:[]};
 d=ctx;program.strideWeekStrategy=strideRuntimeGymStrategy(program);
 const windows=[];
 for(let w=0;w<4;w++){
  const s=[0,7].flatMap(o=>weekdays.map(day=>shifted(start,w*7+day-1+o))),snap=JSON.stringify(ctx);
  const out=chooseGlute(ctx,mins,s,true);
  if(snap!==JSON.stringify(ctx))throw Error('mutated profile');
  windows.push(out);
  const next=window.qaGlute.simulate(ctx,mins,s.slice(0,freq));
  if(!next)break;
  // Independent repeated comparison: use stock-only recorded simulation to seed each window.
  ctx=next.ctx;d=ctx;
 }
 results.push({lvl,freq,mins,inventory,experience,safe,windows});
}
return results;

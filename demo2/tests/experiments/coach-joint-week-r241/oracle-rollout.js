const shift=(at,days)=>{const dt=new Date(at);dt.setDate(dt.getDate()+days);return +dt};
const targets={chest:['chest'],back:['back'],glutes:['glutes'],legs:['quads','glutes','hamstrings','calves'],balanced:['chest','back','glutes','quads','hamstrings','shoulders','core']};
const reps=(s,k)=>Number(String(s.details[k]?.reps).match(/\d+/)?.[0])||8;
const keyList=s=>s.plan.filter(k=>!isTimed(k));
const direct=(s,m)=>keyList(s).reduce((sum,k)=>sum+(muscleFor(k)===m?s.details[k].sets:0),0);
const dose=s=>keyList(s).reduce((sum,k)=>sum+s.details[k].sets,0);
const total=(ss,m)=>ss.reduce((n,s)=>n+direct(s,m),0);
const invariant=(a,b,ms,mins)=> a.valid&&b.valid&&!a.supplemental&&!b.supplemental&&a.kind===b.kind&&b.remaining>=0&&b.remaining<=mins&&dose(b)<=dose(a)&&
  ms.every(m=>direct(a,m)===0||direct(b,m)>0)&&keyList(a).filter(strideCompound).every(k=>b.plan.includes(k)&&a.details[k].sets===b.details[k].sets&&a.details[k].rest===b.details[k].rest&&a.details[k].reps===b.details[k].reps);
function calc(ctx,s,at,anchor=null){
 const previous=d;try{d=ctx;return coachPrescription(s,ctx.program,at,anchor?{jointSlotReserve:anchor}:{});}finally{d=previous;}
}
function virtualAdvance(ctx,at,s,mins){
 const end=at+(mins-s.remaining)*60000,gym=ctx.gym,p=ctx.program;
 const logs=keyList(s).flatMap(k=>Array.from({length:s.details[k].sets},(_,i)=>({k,reps:reps(s,k),setNumber:i+1,status:'complete',date:end-30000,gym,feel:processStyle==='rupture'&&new Date(at).getDay()===3?'difficult':'normal'})));
 // Virtual exposures for a scenario only. Never persist or inject into live application or recommend load based on them.
 const h={programId:p.id,gym,originalGym:gym,sessionNumber:p.completed+1,start:at,end,sessionKind:s.kind,closureKind:'finished',originalPrescription:s.details,logs};
 return {...ctx,history:[...ctx.history,h],program:{...p,completed:p.completed+1,sessions:[...p.sessions,h]}};
}
function simulate(ctx,mins,slots,prior,results=[]){
 if(!slots.length)return {results,ctx};
 const [at,...tail]=slots,s=calc(ctx,mins,at,prior?.[0]);if(!s.valid||s.supplemental)return null;
 return simulate(virtualAdvance(ctx,at,s,mins),mins,tail,prior?.slice(1),[...results,s]);
}
function calendar(ctx,slots){
 const p=ctx.program, days=p.strideWeekdays;
 return [2,3].includes(p.frequency)&&days?.length===p.frequency&&slots.length===p.frequency*2&&
 slots.every((at,i)=>Number.isFinite(at)&&new Date(at).getDay()===days[i%p.frequency]&&(!i||at-slots[i-1]>=36*3600000))&&
 new Set(slots.map(x=>new Date(x).toDateString())).size===slots.length;
}
function realizedWeekMatches(ctx,slots){
 const p=ctx.program,F=p.frequency;
 if(p.completed===0)return true;
 const expected=slots.slice(0,F).map(at=>new Date(shift(at,-7)).toDateString());
 const recent=ctx.history.filter(h=>String(h.programId)===String(p.id)&&h.closureKind==='finished').slice(-F);
 return recent.length===F&&recent.every((h,i)=>
  h.sessionNumber===p.completed-F+1+i&&h.gym===ctx.gym&&Number.isFinite(h.start)&&
  new Date(h.start).toDateString()===expected[i]&&Number.isFinite(h.end)&&h.end>=h.start&&h.end<slots[0]);
}
function solve(ctx,mins,slots,ranks){
 const p=ctx.program,F=p.frequency, target=targets[p.focus], explicit=p.secondary.flatMap(k=>targets[k]||[]);
 if(!calendar(ctx,slots)||!realizedWeekMatches(ctx,slots)||!target||ctx.active||(ctx.movementRestrictions||[]).length||!(mins>=30&&mins<=60)||p.completed%F||p.total-p.completed<F*2)return {reason:'ambiguous'};
 diag.formats++;const base=simulate(ctx,mins,slots);
 if(!base)return {reason:'incomplete'};
 const ms=[...new Set([...target,...explicit])];
 const role=k=>({row:'pull_h',lowrow:'pull_h',lat:'pull_v',press:'push_h',incline:'push_h',hip:'hinge',leg:'knee',ham:'hinge'}[k]);
 const roles=ss=>new Set(ss.flatMap(s=>keyList(s).map(role).filter(Boolean)));
 const originalRoles=roles(base.results.slice(0,F));
 const score=(ss)=>{
  const rr=roles(ss.slice(0,F));if([...originalRoles].some(r=>!rr.has(r)))return 0;
  return ss.slice(0,F).reduce((v,s,i)=>v+target.filter(m=>direct(s,m)>0&&!direct(base.results[i],m)).length,0)
   +[...rr].filter(r=>!originalRoles.has(r)).length;
 };
 const confirmed=ranks.filter(k=>gyms[ctx.gym]?.present.includes(k)&&!gyms[ctx.gym]?.absent.includes(k)&&target.includes(muscleFor(k)));
 const plans=[];
 function candidates(i,state,chosen=[],ss=[]){
  if(i===F){
   const tail=simulate(state,mins,slots.slice(F));
   if(!tail)return;
   const all=[...ss,...tail.results];
   if(!all.every((s,j)=>invariant(base.results[j],s,ms,mins))){if(chosen.some(Boolean)){diag.rejectTail++;if(misses.length<5)misses.push({w:p.completed/F,mins,focus:p.focus,chosen,old:base.results.map(x=>[x.plan,dose(x)]),next:all.map(x=>[x.plan,dose(x)]),slots});}return;}
   if(!ms.every(m=>total(all.slice(0,F),m)>=total(base.results.slice(0,F),m)&&total(all.slice(F),m)>=total(base.results.slice(F),m)))return;
   diag.validWeekly++;const gained=score(all);if(gained)plans.push({gained,chosen,all,completedWeek:state});
   return;
  }
  const at=slots[i],old=calc(state,mins,at);
  
  const unique=new Set();for(const k of [null,...confirmed]){
   if(k&&(old.plan.includes(k)||originalRoles.has(role(k))&&direct(old,muscleFor(k))>0))continue;
   if(k)diag.attempts++; const y=k?calc(state,mins,at,{k,maxSets:dose(old),locks:Object.fromEntries(keyList(old).filter(strideCompound).map(x=>[x,old.details[x].sets]))}):old;
   if(k&&(!y.plan.includes(k)||y.details[k].sets<2))continue;
   if(k){diag.reservations++;if(direct(old,muscleFor(k))===0)diag.directGain++;}
   if(!invariant(base.results[i],y,ms,mins)){if(k)diag.rejectSlot++;continue;}
   const signature=JSON.stringify([y.plan,y.details]);
   if(unique.has(signature))continue;unique.add(signature);
   candidates(i+1,virtualAdvance(state,at,y,mins),[...chosen,k],[...ss,y]);
  }
 }
 candidates(0,ctx);
 plans.sort((a,b)=>b.gained-a.gained||a.chosen.filter(Boolean).length-b.chosen.filter(Boolean).length||JSON.stringify(a.chosen).localeCompare(JSON.stringify(b.chosen),'en'));
 return {base:base.results,win:plans[0]||null,examined:plans.length};
}
const diag={attempts:0,reservations:0,validWeekly:0,withoutCheck:0,rejectSlot:0,rejectTail:0,directGain:0,formats:0};const misses=[];const track=[];const out=[];const gym='Fictif',start=+new Date(2026,0,5,19);
const profiles=['back','chest','glutes','balanced'],minsList=[30,45,60],freqList=[2,3],levels=['beginner','regular'], gearSets=[
 ['bike','press','incline','pec','row','lat','leg','ham','hip','shoulder','tri','curl','pal','dead','calf','cablefly','dbpress','impossible'],
 ['bike','press','incline','pec','lowrow','lat','leg','ham','hip','shoulder','tri','curl','pal','dead','calf','cablefly','dbpress','impossible'],
 ['bike','press','incline','pec','eq_lat_bar','leg','ham','hip','shoulder','tri','curl','pal','dead','calf','cablefly','dbpress','impossible']];
for(const focus of profiles)for(const level of levels)for(const F of freqList)for(const mins of minsList)for(const present of gearSets){
 const days=F===3?[1,3,5]:[1,4];
 gyms={[gym]:{present,absent:present.includes('lowrow')?['row']:[]}};
 let p={id:'fictional',gym,focus,secondary:focus==='glutes'?['balanced']:[],frequency:F,strideWeekdays:days,weeks:8,total:F*8,completed:0,started:start,sessions:[],partialSessions:[],changes:[]};
 let ctx={birthDate:'1984-05-21',history:[],gym,strideGymConfirmed:true,strideResistanceExperience:'new',coachScreen:'none',level,settings:{},lastDuration:mins,readiness:[],program:p};
 d=ctx;p.strideWeekStrategy=strideRuntimeGymStrategy(p);
 let reference=ctx;let deltaWeeks=0,below=0,changedSlots=0,lateOrMoved=0,minChange=0,zeroLoss=0;
 for(let w=0;w<7;w++){
  const actualDays=(processStyle==='moved'&&w===2&&F===3)?[1,2,5]:(processStyle==='rupture'&&w===2)?days.map(x=>x+7):days;
  const slots=[0,7].flatMap(delta=>(delta===0?actualDays:days).map(day=>shift(start,w*7+delta+day-1+(processStyle==='rupture'&&w>2?7:0))));
  const rs=solve(ctx,mins,slots,['row','lowrow','lat','press','incline','hip','leg','ham']);
  const manualBefore=JSON.stringify(ctx);
  if(w===1&&F===3){
   const edited=slots.map((x,i)=>i===1?shift(x,-1):x);
   if(solve(ctx,mins,edited,['row','lat','press']).reason!=='ambiguous')throw Error('moved slot accepted');
   if(JSON.stringify(ctx)!==manualBefore)throw Error('mutation');
  }
  if(processStyle==='rupture'&&w===2&&rs.reason!=='ambiguous')throw Error('uncertain week admitted');
  const advance=simulate(ctx,mins,slots.slice(0,F));if(!advance)break;
  if(processStyle==='rupture'&&w===3&&rs.reason!=='ambiguous')throw Error('skip followup wrongly admitted');
  if(processStyle==='rupture'&&w===2){lateOrMoved++;continue;}
  const control=simulate(reference,mins,slots.slice(0,F)),actual=rs.win?.all.slice(0,F)||advance.results;
  if(!control)throw Error('invalid stock trace');
  const target=targets[focus], missing=target.some(m=>total(actual,m)<total(control.results,m));
  if(missing)below++;
  for(let j=0;j<F;j++){if(JSON.stringify(actual[j])!==JSON.stringify(control.results[j]))changedSlots++;
   if(target.some(m=>direct(actual[j],m)<direct(control.results[j],m)))minChange++;
   if(target.some(m=>direct(control.results[j],m)>0&&direct(actual[j],m)===0))zeroLoss++;
  }
  if(actualDays!==days){if(rs.reason!=='ambiguous')throw Error('unexpected calendar promotion');lateOrMoved++}
  if(rs.win)deltaWeeks++;
  reference=control.ctx;ctx=rs.win?.completedWeek||advance.ctx;
  if(!rs.win)continue;
  const m=targets[focus];
  out.push({focus,level,F,mins,gear:gearSets.indexOf(present),w,slots,gain:rs.win.gained,reserve:rs.win.chosen,
  before:rs.base.map(s=>[s.plan,dose(s),mins-s.remaining,m.map(v=>direct(s,v))]),
  after:rs.win.all.map(s=>[s.plan,dose(s),mins-s.remaining,m.map(v=>direct(s,v))])});
 }
 track.push({focus,level,F,mins,gear:gearSets.indexOf(present),deltaWeeks,below,changedSlots,lateOrMoved,minChange,zeroLoss});
}
return {positive:out,diag,misses,track};

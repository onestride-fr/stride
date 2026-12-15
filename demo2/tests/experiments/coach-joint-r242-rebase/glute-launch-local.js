
let record=null, current=null;
const on=()=>location.hostname==='127.0.0.1'&&window.qaGluteNativeOptIn===true;
const schedule=(p,now)=>{
 const days=p.strideWeekdays;
 if(!Array.isArray(days)||days.length!==3||new Date(now).getDay()!==days[0])return null;
 const at=new Date(now);at.setSeconds(0,0);
 return [0,7].flatMap(o=>days.map(day=>dday(+at,o+(day-days[0]+7)%7)));
};
const inventory=()=>JSON.stringify(gyms[gymName()]);
const context=()=>JSON.stringify([profiles.current,gymName(),d.strideGymConfirmed,d.birthDate,d.level,d.strideResistanceExperience,d.coachScreen,d.movementRestrictions,d.coachRestrictions,d.painExcluded,d.readiness,d.sports]);
const viewSpec=s=>({plan:s.plan,details:s.details,kind:s.kind,remaining:s.remaining});
const safety=(p,mins)=>on()&&!d.active&&!d.strideOnce&&p?.focus==='glutes'&&JSON.stringify(p.secondary)===JSON.stringify(['upper'])&&p.frequency===3&&!p.onceKind&&!p.trial&&d.strideGymConfirmed&&!gyms[gymName()]?.archived&&d.coachScreen==='none'&&!d.movementRestrictions?.length&&!d.painExcluded?.length&&!d.coachRestrictions?.length&&!hardFatigue(Date.now())&&readinessState(Date.now()).factor===1&&eventContext(p,Date.now()).stage==='none'&&mins===d.lastDuration;
function display(s,i){
 return '<details '+(i===d.program.completed?'open':'')+'><summary>Séance '+(i+1)+'</summary>'+s.plan.map(k=>'<p>'+esc(strideExerciseTitle(k))+' · '+esc(strideRouteDose(k,s))+'</p>').join('')+'</details>';
}
function open(dlg,mins){
 current=null;
 const p=d.program;
 if(!safety(p,mins))return;
 if(!record&&p.completed===0){
  const slots=schedule(p,Date.now());if(!slots)return;
  const v=choose(d,mins,slots);if(!v.result)return;
  record={id:p.id,ctx:context(),slots,seq:v.result.seq,tail:v.plans.slice(3),stock:v.plans.slice(0,3),swap:v.result.exchange,next:0};
 }
 const r=record;
 if(!r||r.id!==p.id||r.ctx!==context()||r.next!==p.completed||p.completed>=3||new Date(Date.now()).toDateString()!==new Date(r.slots[p.completed]).toDateString()){window.qaGluteOpenVeto={mode:'calendar-or-profile',hasRecord:!!r,p:p.completed,next:r?.next,ctx:r?.ctx===context()};record=null;return;}
 const relevant=d.history.filter(h=>String(h.programId)===String(p.id)&&h.closureKind==='finished');
 if(p.completed&&(relevant.length!==p.completed||relevant.some((h,i)=>!identical(h.originalPrescription,r.seq[i].details)))){
  window.qaGluteOpenVeto={mode:'history',p:p.completed,relevant:relevant.map(h=>[h.sessionNumber,h.closureKind,!!h.originalPrescription]),exact:relevant.map((h,i)=>identical(h.originalPrescription,r.seq[i].details))};record=null;return;
 }
 if([r.swap.exercise,r.swap.accessory].some(k=>!exercisePresent(k)||!safeAvailable(k))){window.qaGluteOpenVeto={mode:'station'};record=null;return;}
 const wrap=document.createElement('section');wrap.dataset.qaPairedPreview='';
 wrap.innerHTML='<h3>Aperçu de l’alternative Fessiers et rappel Haut</h3><p>Repères fessiers conservés. Le rappel se répartit sur la semaine.</p><h4>Cette semaine</h4>'+r.seq.map(display).join('')+'<h4>Semaine suivante, estimation</h4>'+r.tail.map((s,i)=>display(s,i+3)).join('');
 const status=document.createElement('p');status.setAttribute('role','status');
 const button=document.createElement('button');button.type='button';button.textContent='Démarrer la séance affichée';
 wrap.append(status,button);
 dlg.insertBefore(wrap,dlg.lastElementChild);
 const req={button,status,dlg,id:p.id,i:p.completed,history:JSON.stringify(d.history),ctx:context(),inv:inventory(),spec:r.seq[p.completed]};
 current=req;
 window.qaGluteSeen={shown:r.seq.map(viewSpec),next:r.tail.map(viewSpec),baseline:r.stock.map(viewSpec),index:p.completed};
 button.onclick=()=>{if(req===current&&dlg.open)void start(false,null,null,null,req);};
 dlg.addEventListener('close',()=>{if(current===req)current=null;},{once:true});
}
function take(req,mins,p){
 const r=record;
 if(!safety(p,mins)||!r||req!==current||!req.dlg.open||req.ctx!==context()||req.inv!==inventory()||req.history!==JSON.stringify(d.history)||p.id!==req.id||p.completed!==req.i){
  current=null;record=null;return null;
 }
 const s=req.spec,old=r.stock[req.i],unchanged=nonTimed(old).filter(k=>s.plan.includes(k)&&identical(dose(old,k),dose(s,k)));
 const ids=nonTimed(s),doses=Object.fromEntries(ids.map(k=>[k,s.details[k].sets]));
 const sameDay=new Date(Date.now()).toDateString()===new Date(r.slots[req.i]).toDateString();
 if(!sameDay){current=null;record=null;return null;}
 const fresh=window.qaGlute.packet(d,mins,Date.now(),{ids,doses,sameExisting:unchanged});
 if(!fresh?.valid||fresh.supplemental||!identical(viewSpec(fresh),viewSpec(s))){current=null;record=null;window.qaGluteNativeDifference={expectedPlan:s.plan,freshPlan:fresh?.plan,reason:fresh?.reason,expectedRemaining:s.remaining,freshRemaining:fresh?.remaining,changedDose:[...new Set([...s.plan,...(fresh?.plan||[])])].filter(k=>!identical(dose(s,k),dose(fresh,k))).map(k=>[k,dose(s,k),dose(fresh,k)]),changedGuide:s.plan.filter(k=>s.details[k]?.intensity!==fresh?.details?.[k]?.intensity)};return null;}
 r.next++;
 current=null;return fresh;
}
return {open,take};
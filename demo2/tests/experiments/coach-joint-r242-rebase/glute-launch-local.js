
let record=null, current=null;
const on=()=>location.hostname==='127.0.0.1'&&window.qaGluteNativeOptIn===true;
const schedule=(p,now)=>{
 const days=p.strideWeekdays;
 if(!Array.isArray(days)||days.length!==3||new Date(now).getDay()!==days[0])return null;
 const at=new Date(now);at.setSeconds(0,0);
 return [0,7].flatMap(o=>days.map(day=>dday(+at,o+(day-days[0]+7)%7)));
};
const context=()=>JSON.stringify([profiles.current,gymName(),gyms[gymName()],d.strideGymConfirmed,d.birthDate,d.level,d.strideResistanceExperience,d.coachScreen,d.movementRestrictions,d.coachRestrictions,d.painExcluded,d.readiness,d.sports]);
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
  record={id:p.id,ctx:context(),slots,seq:v.result.seq,tail:v.plans.slice(3),stock:v.plans.slice(0,3),next:0};
 }
 const r=record;
 if(!r||r.id!==p.id||r.ctx!==context()||r.next!==p.completed||p.completed>=3||new Date(Date.now()).toDateString()!==new Date(r.slots[p.completed]).toDateString()){record=null;return;}
 if(p.completed&&d.history.filter(h=>h.programId===p.id&&h.closureKind==='finished').length!==p.completed){record=null;return;}
 const wrap=document.createElement('section');wrap.dataset.qaPairedPreview='';
 wrap.innerHTML='<h3>Aperçu de l’alternative Fessiers et rappel Haut</h3><p>Repères fessiers conservés. Le rappel se répartit sur la semaine.</p><h4>Cette semaine</h4>'+r.seq.map(display).join('')+'<h4>Semaine suivante, estimation</h4>'+r.tail.map((s,i)=>display(s,i+3)).join('');
 const status=document.createElement('p');status.setAttribute('role','status');
 const button=document.createElement('button');button.type='button';button.textContent='Démarrer la séance affichée';
 wrap.append(status,button);
 dlg.insertBefore(wrap,dlg.lastElementChild);
 const req={button,status,dlg,id:p.id,i:p.completed,history:JSON.stringify(d.history),ctx:context(),spec:r.seq[p.completed]};
 current=req;
 window.qaGluteSeen={shown:r.seq.map(viewSpec),next:r.tail.map(viewSpec),baseline:r.stock.map(viewSpec),index:p.completed};
 button.onclick=()=>{if(req===current&&dlg.open)void start(false,null,null,null,req);};
 dlg.addEventListener('close',()=>{if(current===req)current=null;},{once:true});
}
function take(req,mins,p){
 const r=record;
 if(!safety(p,mins)||!r||req!==current||!req.dlg.open||req.ctx!==context()||req.history!==JSON.stringify(d.history)||p.id!==req.id||p.completed!==req.i){
  current=null;record=null;return null;
 }
 const s=req.spec,old=r.stock[req.i],unchanged=nonTimed(old).filter(k=>s.plan.includes(k)&&identical(dose(old,k),dose(s,k)));
 const ids=nonTimed(s),doses=Object.fromEntries(ids.map(k=>[k,s.details[k].sets]));
 const sameDay=new Date(Date.now()).toDateString()===new Date(r.slots[req.i]).toDateString();
 if(!sameDay){current=null;record=null;return null;}
 const fresh=window.qaGlute.packet(d,mins,Date.now(),{ids,doses,sameExisting:unchanged});
 if(!fresh?.valid||fresh.supplemental||!identical(viewSpec(fresh),viewSpec(s))){current=null;record=null;window.qaGluteNativeDifference={expected:viewSpec(s),fresh:viewSpec(fresh),reason:fresh?.reason};return null;}
 r.next++;
 current=null;return fresh;
}
return {open,take};

let enrolled=null,current=null;
const on=()=>location.hostname==='127.0.0.1'&&window.qaGluteNativeOptIn===true;
const full=()=>JSON.stringify([profiles.current,gymName(),gyms[gymName()],d.program,d.history,d.active,d.coachScreen,d.coachRestrictions,d.movementRestrictions,d.painExcluded,d.readiness]);
const sameDose=(a,b)=>identical(a&&[a.sets,a.reps,a.rest],b&&[b.sets,b.reps,b.rest]);
const isSafe=(p,mins)=>on()&&p?.focus==='glutes'&&JSON.stringify(p.secondary)===JSON.stringify(['upper'])&&p.frequency===3&&!p.onceKind&&!p.trial&&!d.active&&!d.strideOnce&&d.strideGymConfirmed&&d.coachScreen==='none'&&!d.coachRestrictions?.length&&!d.movementRestrictions?.length&&!d.painExcluded?.length&&!hardFatigue(Date.now())&&readinessState(Date.now()).factor===1&&eventContext(p,Date.now()).stage==='none'&&mins===d.lastDuration;
function merelyRotate(p,mins){
 const raw=coachPrescription(mins,p),stock=nonTimed(raw);if(!raw.valid||raw.supplemental||!upperKind(raw))return null;
 const from='incline',to='dbpress'; 
 // Alternate only a confirmed accessory; the first push repère and all other stock work stay.
 if(!stock.includes(from)||stock.includes(to)||!stock.includes('press')||!exercisePresent(from)||!exercisePresent(to)||!safeAvailable(from)||!safeAvailable(to)||!identical(muscleCredits(from),muscleCredits(to)))return null;
 const ids=stock.map(k=>k===from?to:k),doses=Object.fromEntries(ids.map(k=>[k,raw.details[k===to?from:k].sets]));
 const packet={ids,doses,sameExisting:stock.filter(k=>k!==from)};
 const planned=window.qaGlute.packet(d,mins,Date.now(),packet);
 if(!planned?.valid||planned.supplemental||planned.kind!==raw.kind||planned.remaining<0||planned.remaining<raw.remaining||
  planned.plan.length!==raw.plan.length||planned.plan.some(k=>!ids.includes(k)&&!raw.plan.includes(k))||
  !planned.plan.includes(to)||planned.plan.includes(from)||!sameDose(raw.details[from],planned.details[to])||
  raw.plan.some(k=>k!==from&&!sameDose(raw.details[k],planned.details[k])))return null;
 return {old:raw,planned,from,to};
}
function open(dlg,mins){
 current=null;
 const p=d.program;if(!isSafe(p,mins))return;
 if(p.completed===0)enrolled={id:p.id,slot:profiles.current,venue:gymName()};
 if(!enrolled||enrolled.id!==p.id||enrolled.slot!==profiles.current||enrolled.venue!==gymName()||p.completed!==1)return;
 const r=merelyRotate(p,mins);
 if(!r){window.qaGluteProtectedProof={offered:false};return;}
 const status=document.createElement('p');
 status.setAttribute('role','status');
 status.textContent='Rotation locale sur le Haut : tes séries sont conservées ici, sans attendre la prochaine séance.';
 const note=document.createElement('p');note.textContent=strideExerciseTitle(r.to)+' remplace '+strideExerciseTitle(r.from)+'.';
 const button=document.createElement('button');button.type='button';button.textContent='Essayer cette rotation';
 const wrap=document.createElement('section');wrap.dataset.qaPairedPreview='';wrap.append(status,note,button);dlg.insertBefore(wrap,dlg.lastElementChild);
 const req={button,status,dlg,r,stamp:full()};
 window.qaGluteProtectedProof={offered:true,old:r.old,planned:r.planned,from:r.from,to:r.to};
 current=req;button.onclick=()=>{if(current===req&&dlg.open)void start(false,null,null,null,req);};
 dlg.addEventListener('close',()=>{if(current===req)current=null;},{once:true});
}
function take(req,mins,p){
 if(!isSafe(p,mins)||current!==req||!req.dlg.open||req.stamp!==full()){current=null;return null;}
 const r=merelyRotate(p,mins);
 current=null;
 return r&&identical(r,req.r)?r.planned:null;
}
return {open,take};
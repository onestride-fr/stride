/* Candidate for a local, opt-in program-occurrence supplement.
   Catalog, exclusion and dose logic remain the native end-of-workout rules.
   The reader consumes the ordinary final prescription; it is not changed. */
const stridePlannedExtraPrefix='onestride-planned-extras:v1:';
function stridePlannedExtraKey(program,i){
 if(!profiles.current||!program?.id||!Number.isFinite(program.started)||!Number.isInteger(i)||i<0)return null;
 return stridePlannedExtraPrefix+JSON.stringify([profiles.current,program.id,program.started,i,gymName()]);
}
function stridePlannedExtraOpen(program,i,spec){
 const now=Date.now();
 return !!(program&&d.program===program&&spec?.valid&&Array.isArray(spec.plan)&&spec.plan.length>0&&
  Number.isInteger(i)&&i>=program.completed&&i<program.total&&!d.active&&!program.closed&&!program.trial&&!program.onceKind&&
  !spec.supplemental&&!spec.videoOnly&&!['recovery','mobility'].includes(spec.kind)&&!stridePlannedRecovery(program,i)&&
  !strideJunior()&&coachScreenAllows(d.coachScreen)&&readinessState(now).level!=='stop'&&!strideRecentHealthSignal(now));
}
function stridePlannedExtraRead(key){
 if(!key)return null;
 try{
  const raw=localStorage.getItem(key), data=raw===null?[]:JSON.parse(raw);
  if(!Array.isArray(data)||data.length>80||new Set(data.map(x=>x?.k)).size!==data.length||
   data.some(x=>!Object.hasOwn(strideBonusGroups,x?.group)||!Object.hasOwn(E,x?.k)))return null;
  return {raw,data};
 }catch{return null;}
}
function stridePlannedExtraRows(program,spec,group,preceding=[],wanted=null,outcome={}){
 const a={plan:spec.plan,originalPlan:spec.plan,prescription:spec.details,logs:[],skips:[]};
 return strideEndBonusCandidates(a,group,preceding,wanted,outcome,{program});
}
function stridePlannedExtraRemove(spec,extras){
 if(!extras.length)return {...spec,stridePlannedExtra:[]};
 return {...spec,details:Object.fromEntries(Object.entries(spec.details).filter(([k])=>!extras.includes(k))),
  plan:spec.plan.filter(k=>!extras.includes(k)),
  duration:Number.isFinite(spec.stridePlannedBaseDuration)?spec.stridePlannedBaseDuration:spec.duration,
  stridePlannedExtra:[]};
}
function stridePlannedExtrasApply(spec,key){
 let slot;
 try{slot=JSON.parse(key);}catch{return spec;}
 const p=d.program,i=slot?.[2];
 if(!Array.isArray(slot)||slot[0]!=='program'||slot[1]!==p?.id||slot[4]!==gymName()||!stridePlannedExtraOpen(p,i,spec))return spec;
 const kept=stridePlannedExtraRead(stridePlannedExtraKey(p,i))?.data;
 if(!kept?.length)return spec;
 const base=stridePlannedExtraRemove(spec,spec.stridePlannedExtra||[]);
 const rows=[];
 for(const item of kept){
  const [row]=stridePlannedExtraRows(p,base,item.group,rows,item.k);
  if(row)rows.push(row);
 }
 if(!rows.length)return base;
 const plan=[...base.plan], details={...base.details};
 let insert=plan.length;
 // Keep an existing cool-down last.
 while(insert>0&&strideRouteFixed(plan[insert-1]))insert--;
 plan.splice(insert,0,...rows.map(row=>row.k));
 for(const {k,sets,reps,rest,minutes,intensity} of rows)details[k]={sets,reps,rest,minutes,intensity};
 return {...base,plan,details,stridePlannedExtra:rows.map(x=>x.k),stridePlannedBaseDuration:base.duration,
  duration:(Number.isFinite(base.duration)?base.duration:0)+rows.reduce((n,x)=>n+x.minutes,0)};
}
function strideBindPlannedExtras(host,program,slot,target,spec,source){
 if(!stridePlannedExtraOpen(program,slot,spec)||!navigator.locks?.request)return;
 const owner=profiles.current,key=stridePlannedExtraKey(program,slot),snapshot=stridePlannedExtraRead(key),gymRevision=localStorage.getItem(gymKey);
 if(!snapshot)return;
 const button=document.createElement('button');
 button.type='button';button.className='stride-planned-extras-button';
 button.textContent='+ Ajouter un exercice';
 const content=host.querySelector('.os-sheet-layout');if(!content)return;
 const foot=document.createElement('footer');foot.className='stride-planned-extras-footer';
 foot.append(button);content.after(foot);host.classList.add('stride-planned-extras-sheet');
 const valid=()=>host.isConnected&&host.open&&profiles.current===owner&&key===stridePlannedExtraKey(program,slot)&&
  stridePlannedExtraOpen(program,slot,spec);
 const base=stridePlannedExtraRemove(spec,spec.stridePlannedExtra||[]);
 const groups=strideBonusGroups;
 const dlg=document.createElement('dialog');dlg.id='stridePlannedExtraPicker';
 dlg.className='stride-active-rest-dialog stride-end-bonus-compact';
 dlg.setAttribute('aria-labelledby','stridePlannedExtraTitle');
 const makeHead=(title,back)=>'<div class="programheader stride-exercise-info-header"><button type="button" aria-label="'+
   (back?'Retour aux groupes musculaires':'Retour à la séance')+'" data-planned-extra-back>‹</button><h2 tabindex="-1" id="stridePlannedExtraTitle">'+esc(title)+'</h2></div>';
 const prepare=(title,html,back)=>{
  dlg.innerHTML=makeHead(title,back)+html;
  dlg.querySelector('[data-planned-extra-back]').onclick=back||(()=>dlg.close());
  dlg.querySelector('h2').focus({preventScroll:true});
 };
 const groupScreen=()=>prepare('Choisis un groupe musculaire',
  '<p>Pour cette séance seulement. Choix gardés sur cet appareil.</p>'+
  Object.entries(groups).map(([k,label])=>'<button type="button" data-planned-extra-group="'+k+'">'+esc(label)+'</button>').join(''));
 function picker(group){
  const prev=snapshot.data.filter(x=>x.group===group),others=snapshot.data.filter(x=>x.group!==group);
  const loaded=others.flatMap(x=>stridePlannedExtraRows(program,base,x.group,[],x.k));
  const result={},rows=stridePlannedExtraRows(program,base,group,loaded,null,result);
  const saved=new Set(prev.map(x=>x.k));
  const cap=80-base.plan.length-others.length;
  const empty=({equipment:'Aucun autre exercice de ce groupe avec le matériel confirmé.',
   duplicate:'Les exercices compatibles de ce groupe sont déjà prévus.',
   unavailable:'Les autres exercices du groupe sont indisponibles ou exclus par tes restrictions.'})[result.reason]||
   'Aucun autre exercice compatible pour ce groupe.';
  const groupButtons=()=>{
   groupScreen();
   dlg.querySelectorAll('[data-planned-extra-group]').forEach(x=>x.onclick=()=>{if(valid())picker(x.dataset.plannedExtraGroup);});
  };
  prepare(groups[group],(rows.length?'<div class="stride-end-bonus-list">'+rows.map((row,i)=>{
    const checked=saved.has(row.k),planned={...base,details:{...base.details,[row.k]:row}};
    const label='Choisir '+strideExerciseTitle(row.k);
    return '<section class="stride-exercise-picker-row">'+stridePickerArtwork(row.k)+
      '<button class="stride-planned-extra-info" type="button" data-planned-extra-info="'+i+'"'+
      strideConsultPlannedAttrs(row.k,planned,strideRouteDose(row.k,planned))+'><b>'+esc(strideExerciseTitle(row.k))+'</b>'+strideMuscleBadge(row.k)+'</button>'+
      '<label class="stride-exercise-picker-label stride-planned-extra-check"><input type="checkbox" aria-label="'+esc(label)+
      '" data-planned-extra-choice="'+i+'"'+(checked?' checked':'')+'></label></section>';
  }).join('')+'</div>':'<p role="status">'+esc(empty)+'</p>')+
  (rows.some(row=>row.advisory)?'<p>Volume conseillé atteint. N’ajoute que si tu te sens bien, sans douleur ni symptôme inhabituel.</p>':'')+
  '<div class="stride-end-bonus-footer"><p role="status" aria-live="polite" data-planned-extra-status></p>'+
  '<button class="primary stride-exercise-picker-confirm" type="button" data-planned-extra-save disabled>Valider</button></div>',groupButtons);
  const keep=dlg.querySelector('[data-planned-extra-save]'), status=dlg.querySelector('[data-planned-extra-status]');
  const choices=[...dlg.querySelectorAll('[data-planned-extra-choice]')];
  let pending=false;
  const chosen=()=>choices.filter(x=>x.checked).map(x=>({k:rows[Number(x.dataset.plannedExtraChoice)].k,group}));
  const changed=()=>choices.some(x=>x.checked!==x.defaultChecked);
  const update=()=>{
   const jobs=chosen().length;
   for(const x of choices)x.disabled=pending||(!x.checked&&jobs>=cap);
   keep.disabled=pending||!changed();
   keep.textContent=jobs?'Valider ('+jobs+')':'Valider';
  };
  choices.forEach(x=>x.onchange=update);
  dlg.querySelectorAll('[data-planned-extra-info]').forEach(b=>b.onclick=()=>{
   if(valid()&&dlg.open)strideExerciseInfo(rows[Number(b.dataset.plannedExtraInfo)].k,b);
  });
  strideBindPickerArtwork(dlg,()=>valid()&&dlg.open);
  update();
  keep.onclick=async()=>{
   if(pending||!dlg.open||!valid()||!changed())return;
   const picks=chosen(),jobs=[...others,...picks];
   if(jobs.length>80-base.plan.length)return;
   pending=true;update();status.textContent='';
   try{
    await navigator.locks.request(key,()=>{
     const canonical=JSON.parse(localStorage.getItem(profileKey)||'{}');
     const stored=canonical.items?.[owner]?.data;
     if(!valid()||!dlg.open||stridePlannedExtraRead(key)?.raw!==snapshot.raw||gymRevision!==localStorage.getItem(gymKey)||
      !stored||stored.active||stored.program?.id!==program.id||stored.program?.started!==program.started||
      stored.program?.completed!==program.completed||stored.gym!==d.gym)
      throw Error('Cette séance a changé. Rouvre-la avant de valider.');
     const nowSpec=strideRouteProgramAt(program,slot,target), current=stridePlannedExtraRemove(nowSpec,nowSpec.stridePlannedExtra||[]);
     const checked=[];
     for(const x of jobs){
      const [row]=stridePlannedExtraRows(program,current,x.group,checked,x.k);
      if(!row)throw Error('Un choix n’est plus compatible. Rouvre la séance pour actualiser la liste.');
      checked.push(row);
     }
     if(!stridePlannedExtraOpen(program,slot,current)||jobs.length>80-current.plan.length)
      throw Error('La séance n’est plus modifiable.');
     const raw=JSON.stringify(jobs);
     localStorage.setItem(key,raw);
     if(localStorage.getItem(key)!==raw)throw Error('Impossible de garder les choix.');
    });
    const restore=()=>{
     host.remove();
     strideUpcomingSession(slot,source);
     document.getElementById('strideUpcomingSession')?.querySelector('.stride-planned-extras-button')?.focus({preventScroll:true});
    };
    dlg.close();restore();
   }catch(error){status.textContent=error instanceof Error?error.message:'Impossible de garder les choix.';}
   finally{pending=false;update();}
  };
 }
 button.onclick=()=>{
  if(!valid()||dlg.isConnected)return;
  document.body.append(dlg);dlg.showModal();groupScreen();
  dlg.querySelectorAll('[data-planned-extra-group]').forEach(b=>b.onclick=()=>{if(valid())picker(b.dataset.plannedExtraGroup);});
 };
 dlg.addEventListener('close',()=>{dlg.remove();if(button.isConnected)button.focus({preventScroll:true});});
}

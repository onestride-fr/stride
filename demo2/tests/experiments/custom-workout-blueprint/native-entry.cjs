'use strict';
// Local fixture, executable solely on loopback and on its synthetic profile.
// This reuses the inventory predicates in their selected venue context; no
// profile object is modified and no async work is scheduled in the context.
const {findExercises,estimate,revise,ready,usable}=require('./editor.cjs');
const allowed=()=>profiles.current==='manual-editor-fixture';
const create=(tag,text)=>{const a=document.createElement(tag);if(text!=null)a.textContent=text;return a;};
function editor(){
 if(!allowed()||d.active)return;
 const owner=profiles.current;
 const places=[...new Set([d.gym,strideHome,...Object.keys(gyms).filter(k=>!gyms[k]?.archived)])].filter(Boolean).map((name,i)=>({name,id:'venue-'+i}));
 const catalogue=Object.fromEntries(Object.keys(E).filter(k=>!k.startsWith('strideVid_')).map(k=>[k,{
  mode:isTimed(k)?'timed':'reps',title:E[k][0],muscle:E[k][1],
  equipment:[...new Set([...(equipmentDeps[k]||[]),...(strideHomeDeps[k]||[])])],
 }]));
 const availability=(k,id)=>{
  const loc=places.find(x=>x.id===id);if(!loc||!catalogue[k]||!allowed()||d.active||owner!==profiles.current||gyms[loc.name]?.archived)return 'absent';
  const original=d;
  d={...original,gym:loc.name,active:null};
  try{
   if(!safeAvailable(k))return 'absent';
   if(loc.name===strideHome){
    const requires=strideHomeDeps[k]||[];
    return requires.length?requires.every(strideGear)?'confirmed':'absent':'body';
   }
   if(exercisePresent(k))return 'confirmed';
   return catalogue[k].equipment.length?'assumed':'body';
  }finally{d=original;}
 };
 let draft={version:1,title:'',venueId:places[0].id,exercises:[]},seq=0;
 const dialog=create('dialog');dialog.id='strideCustomEditorFixture';
 dialog.style.maxWidth='min(94vw,44rem)';
 dialog.append(create('h2','Séance personnalisée'),create('p','Prépare ta séance. Ce brouillon de test ne lance pas et ne modifie aucun programme.'));
 const label=(title,field)=>{const out=create('label',title);out.append(field);return out;};
 const pick=(ids,entries)=>{const el=create('select');el.id=ids;for(const [v,t] of entries){const opt=create('option',t);opt.value=v;el.append(opt);}return el;};
 const title=create('input');title.id='custom-title';title.maxLength=80;
 const loc=pick('custom-location',places.map(x=>[x.id,strideGymLabel(x.name)]));
 const search=create('input');search.id='custom-filter';search.type='search';
 const selector=pick('custom-exercise',[]);
 const muscles=pick('custom-muscle',[['','Tous'],...Array.from(new Set(Object.values(catalogue).map(v=>v.muscle))).filter(Boolean).sort().map(v=>[v,v])]);
 const equip=pick('custom-equipment',[['','Tous'],...Array.from(new Set(Object.values(catalogue).flatMap(v=>v.equipment))).sort().map(v=>[v,v])]);
 const rows=create('section');rows.id='custom-rows';
 const illustration=create('section');illustration.id='custom-illustration';
 // One native visual at a time; don't inflate the draft or duplicate assets.
 function drawIllustration(){
  const k=selector.value;
  illustration.replaceChildren();
  if(!catalogue[k]||!usable.has(availability(k,draft.venueId)))return;
  illustration.innerHTML=art(k);
 }
 selector.onchange=drawIllustration;
 const status=create('p');status.role='status';status.id='custom-status';
 const timer=create('p');timer.id='custom-estimate';
 const button=(t,cmd)=>{const el=create('button',t);el.type='button';el.onclick=cmd;return el;};
 const indications={body:'Poids du corps',confirmed:'Confirmé',assumed:'Présumé'};
 function apply(x,refresh=true){
  if(!allowed()||owner!==profiles.current||d.active){dialog.close();return;}
  try{draft=revise(draft,x,catalogue,availability,()=>String(++seq));status.textContent='';if(refresh)render();else duration();}
  catch(e){status.textContent=e.message;if(refresh)render();}
 }
 function duration(){const s=estimate(draft);timer.textContent='Durée estimée, hors installation : '+Math.floor(s/60)+' min '+s%60+' s';}
 function render(){
  const old=selector.value;
  selector.replaceChildren(...findExercises(catalogue,availability,{venueId:draft.venueId,text:search.value,muscle:muscles.value,equipment:equip.value}).map(x=>{
   const opt=create('option',x.title+' · '+indications[x.status]);opt.value=x.key;return opt;
  }));
  if([...selector.options].some(o=>o.value===old))selector.value=old;
  add.disabled=!selector.value;drawIllustration();
  rows.replaceChildren();
  for(const [i,x] of draft.exercises.entries()){
   const c=catalogue[x.exercise], row=create('fieldset');row.dataset.customOccurrence=x.occurrence;row.dataset.customExercise=x.exercise;
   const move=(direction)=>apply({action:'move',occurrence:x.occurrence,direction});
   const act=action=>apply({action,occurrence:x.occurrence});
   const ok=usable.has(availability(x.exercise,draft.venueId));
   row.append(create('legend',c.title+' · '+c.muscle));
   if(!ok){const warn=create('p','Non disponible dans ce lieu. Garde ce mouvement dans le brouillon ou retire-le.');warn.dataset.customUnavailable='';row.append(warn);}
   if(i>0)row.append(button('Monter',()=>move(-1)));
   if(i<draft.exercises.length-1)row.append(button('Descendre',()=>move(1)));
   row.append(button('Dupliquer',()=>act('duplicate')),button('Retirer',()=>act('remove')));
   const dose=(name,f,value,cmd)=>{
    const el=create('input');el.type='number';el.min=f==='seconds'||f==='reps'?1:0;el.step=f==='kg'?'any':'1';el.value=value??'';el.dataset.customField=f;
    el.onchange=()=>apply({...cmd,occurrence:x.occurrence,value:f==='kg'&&el.value===''?null:el.valueAsNumber},false);
    return label(name,el);
   };
   x.series.forEach((s,j)=>{
     const g=create('div');g.dataset.customSeries=String(j);
     const f=c.mode==='timed'?'seconds':'reps';
     g.append(create('h4','Série '+(j+1)),dose(f==='seconds'?'Durée en secondes':'Répétitions',f,s[f],{action:'series',field:f,series:j}),
      dose('Charge en kg (facultative)','kg',s.kg,{action:'series',field:'kg',series:j}),
      dose('Repos après la série (secondes)','rest',s.rest,{action:'series',field:'rest',series:j}));
     if(x.series.length>1)g.append(button('Retirer la série',()=>apply({action:'removeSeries',occurrence:x.occurrence,series:j})));
     row.append(g);
   });
   row.append(dose('Repos avant l’exercice suivant (secondes)','restAfter',x.restAfter,{action:'after'}),button('Ajouter une série',()=>act('addSeries')));
   rows.append(row);
  }
  duration();
 }
 const add=button('Ajouter l’exercice',()=>apply({action:'add',key:selector.value}));
 title.oninput=()=>apply({action:'title',value:title.value},false);
 loc.onchange=()=>apply({action:'venue',venueId:loc.value});
 search.oninput=muscles.onchange=equip.onchange=render;
 const check=button('Vérifier le brouillon',()=>{
  try{const x=ready(draft,catalogue,availability);status.textContent=x.launchable?'Prêt':'Brouillon vérifié. Le lecteur ne prend pas encore ce format en charge.';}
  catch(e){status.textContent=e.message;}
 });
 dialog.append(label('Nom de la séance',title),label('Lieu',loc),label('Rechercher par nom',search),
  label('Groupe musculaire',muscles),label('Matériel',equip),label('Exercice',selector),illustration,
  add,rows,timer,check,status,button('Fermer',()=>dialog.close()));
 dialog.addEventListener('close',()=>dialog.remove(),{once:true});
 document.body.append(dialog);render();dialog.showModal();
}
const stock=goalEditor;
goalEditor=function(onboarding=false){
 const result=stock(onboarding);
 if(!allowed()||onboarding||d.active)return result;
 const target=document.getElementById('goaldialog');if(!target)return result;
 const trigger=create('button','Préparer une séance personnalisée');trigger.type='button';trigger.dataset.manualEditorFixture='';
 trigger.onclick=()=>editor();
 target.querySelector('h2')?.after(trigger);
 return result;
};

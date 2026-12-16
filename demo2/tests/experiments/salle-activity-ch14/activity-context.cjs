'use strict';
/* CH14 optional context. Habits describe ordinary activity, not present readiness. */
(function (root) {
 const contextChoices={work:['work-seated','work-standing','work-physical'],walk:['walk'],bike:['bike'],ebike:['ebike']};
 const itemName={'work-seated':'journée surtout assise','work-standing':'journée surtout debout','work-physical':'travail physique',walk:'marche',bike:'vélo musculaire',ebike:'vélo électrique'};
 const efforts=['easy','moderate','hard'], assists=['off','low','medium','high'], regions=['legs','upper','whole'];
 const lower=new Set(['quads','hamstrings','glutes','calves','adductors']), upper=new Set(['chest','back','shoulders','biceps','triceps']);
 const DAY=86400000;
 const object=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
 const one=(x,choices)=>choices.includes(x)?x:null;
 const number=(x,l,h)=>Number.isInteger(x)&&x>=l&&x<=h?x:null;
 const contexts=Object.values(contextChoices).flat();
 function read(value) {
  const out={version:1,habits:{}};
  if(!object(value)||value.version!==1)return out;
  const all=object(value.habits)?value.habits:{};
  for(const [key,allowed] of Object.entries(contextChoices)){
   const x=object(all[key])?all[key]:null,context=one(x?.context,allowed);
   if(!context)continue;
   const daysPerWeek=number(x.daysPerWeek,1,7),minutes=number(x.minutes,1,960),effort=one(x.effort,efforts),assistance=context==='ebike'?one(x.assistance,assists):null;
   out.habits[key]={context,daysPerWeek,minutes,effort,...(assistance?{assistance}:{})};
  }
  const x=object(value.event)?value.event:null,context=one(x?.context,contexts),affected=one(x?.affected,regions);
  if(context&&affected&&x.effort==='hard'&&x.usualComparison==='more-than-usual'&&Number.isFinite(x.endedAt)&&x.endedAt>0)
   out.event={context,affected,effort:'hard',usualComparison:'more-than-usual',endedAt:x.endedAt};
  return out;
 }
 // A newer or unrecognized record is preserved, not silently normalized on edit.
 function compatible(value){
  if(value==null)return true;
  const known=(o,allowed)=>object(o)&&Object.keys(o).every(k=>allowed.includes(k));
  if(!known(value,['version','habits','event'])||value.version!==1||!known(value.habits,Object.keys(contextChoices)))return false;
  for(const [key,x] of Object.entries(value.habits)){
   if(!known(x,['context','daysPerWeek','minutes','effort',...(key==='ebike'?['assistance']:[])])||
     !contextChoices[key].includes(x.context)||
     x.daysPerWeek!=null&&number(x.daysPerWeek,1,7)==null||x.minutes!=null&&number(x.minutes,1,960)==null||
     x.effort!=null&&!efforts.includes(x.effort)||x.assistance!=null&&!assists.includes(x.assistance))return false;
  }
  if(value.event==null)return true;
  return known(value.event,['context','affected','effort','usualComparison','endedAt'])&&
   contexts.includes(value.event.context)&&regions.includes(value.event.affected)&&value.event.effort==='hard'&&
   value.event.usualComparison==='more-than-usual'&&Number.isFinite(value.event.endedAt)&&value.event.endedAt>0;
 }
 function advice(value,targets,now=Date.now()){
  if(!compatible(value))return null;
  const {event}=read(value);
  if(!event||!Array.isArray(targets)||!Number.isFinite(now)||event.endedAt>now||now-event.endedAt>DAY)return null;
  if(!targets.some(m=>event.affected==='legs'?lower.has(m):event.affected==='upper'?upper.has(m):lower.has(m)||upper.has(m)||m==='core'))return null;
  const area={legs:'les jambes',upper:'le haut du corps',whole:'le corps'}[event.affected];
  return 'Tu as signalé un effort inhabituellement difficile ('+itemName[event.context]+') qui a sollicité '+area+'. Si tu te sens fatigué, garde une marge. Ce signal ne modifie pas ta séance.';
 }
 const options=(values,current)=>values.map(([key,text])=>'<option value="'+key+'"'+(key===(current??'')?' selected':'')+'>'+text+'</option>').join('');
 const effort=[['','Ne pas préciser'],['easy','Facile'],['moderate','Modéré'],['hard','Soutenu']];
 const assistance=[['','Ne pas préciser'],['off','Sans assistance'],['low','Faible'],['medium','Moyenne'],['high','Forte']];
 const labels={work:'Mon travail',walk:'Marche régulière',bike:'Trajets à vélo musculaire',ebike:'Trajets à vélo électrique'};
 const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function fields(value,now=Date.now()){
  const {habits,event}=read(value),newEnough=event&&event.endedAt<=now&&now-event.endedAt<=DAY;
  const habit=Object.entries(contextChoices).map(([k,choices])=>{
   const x=habits[k]||{},control=k==='work'?
    '<label>Mon travail<select data-context="'+k+'">'+options([['','Ne pas préciser'],...choices.map(x=>[x,itemName[x]])],x.context)+'</select></label>':
    '<label><input type="checkbox" data-context="'+k+'"'+(x.context?' checked':'')+'> '+labels[k]+'</label>';
   return '<fieldset>'+control+'<div data-activity-fields="'+k+'"'+(x.context?'':' hidden')+'>'+
    '<label>Jours habituels par semaine<input data-days="'+k+'" type="number" inputmode="numeric" min="1" max="7" step="1" value="'+esc(x.daysPerWeek)+'"></label>'+
    '<label>Minutes par jour d’activité<input data-mins="'+k+'" type="number" inputmode="numeric" min="1" max="960" step="1" value="'+esc(x.minutes)+'"></label>'+
    '<label>Effort physique habituel<select data-effort="'+k+'">'+options(effort,x.effort)+'</select></label>'+
    (k==='ebike'?'<label>Assistance habituelle<select data-assistance="ebike">'+options(assistance,x.assistance)+'</select></label>':'')+'</div></fieldset>';
  }).join('');
  return '<h2 id="strideDailyContextTitle">Mon activité quotidienne</h2><p>Facultatif. Travail et déplacements sont distincts de tes sports et de ton expérience en musculation. Tes habitudes ne réduisent pas automatiquement tes séances. Ces réglages sont conservés sur cet appareil ; ne compte pas sur une sauvegarde en ligne pour les retrouver.</p>'+
   '<form data-activity-form>'+habit+
   '<details><summary>Effort exceptionnel aujourd’hui</summary><p>À renseigner seulement si un effort quotidien a été nettement plus difficile que d’habitude. Ne le compte pas de nouveau s’il est déjà déclaré dans tes sports.</p>'+
   (event?'<p data-activity-event-current>'+(newEnough?'Un effort inhabituel est déjà signalé.':'Le dernier signalement n’est plus affiché dans l’aperçu.')+'</p><label><input type="checkbox" data-activity-clear> Retirer ce signalement</label>':'')+
   '<label><input type="checkbox" data-activity-new> Je viens de terminer un effort inhabituellement difficile</label>'+
   '<div data-activity-event hidden><label>Activité<select data-activity-event-type>'+options([['','Choisir l’activité'],...contexts.map(x=>[x,itemName[x]])])+'</select></label>'+
   '<label>Zone sollicitée<select data-activity-event-region>'+options([['','Choisir la zone'],['legs','Jambes'],['upper','Haut du corps'],['whole','Corps entier']])+'</select></label></div></details>'+
   '<p role="status" data-activity-status></p><button class="primary" type="submit">Enregistrer mon activité</button><button type="button" data-activity-cancel>Annuler</button></form>';
 }
 function wire(dialog,previous,{now=Date.now,commit,cancel}){
  const q=s=>dialog.querySelector(s),form=q('[data-activity-form]'),err=q('[data-activity-status]');
  const control=k=>q('[data-context="'+k+'"]');
  const selected=k=>k==='work'?control(k).value:control(k).checked?k:'';
  const toggle=()=>{
   for(const k of Object.keys(contextChoices)){
    const panel=q('[data-activity-fields="'+k+'"]'),on=!!selected(k);panel.hidden=!on;
    for(const el of panel.querySelectorAll('input,select'))el.disabled=!on;
   }
   const event=q('[data-activity-event]'),on=q('[data-activity-new]').checked;event.hidden=!on;
   for(const el of event.querySelectorAll('select')){el.required=on;el.disabled=!on}
  };
  form.addEventListener('change',toggle);toggle();
  q('[data-activity-cancel]').addEventListener('click',cancel);
  const val=(attr,k)=>q('[data-'+attr+'="'+k+'"]')?.value||'';
  const int=(attr,k)=>{const x=val(attr,k);return /^\d+$/.test(x)?Number(x):null};
  form.addEventListener('submit',e=>{
   e.preventDefault();const draft=read(previous),habits={};
   for(const k of Object.keys(contextChoices)){
    const context=selected(k);if(context)habits[k]={context,daysPerWeek:int('days',k),minutes:int('mins',k),effort:val('effort',k),assistance:val('assistance',k)};
   }
   let event=draft.event;
   if(q('[data-activity-clear]')?.checked)event=undefined;
   if(q('[data-activity-new]').checked)event={context:q('[data-activity-event-type]').value,affected:q('[data-activity-event-region]').value,effort:'hard',usualComparison:'more-than-usual',endedAt:now()};
   err.textContent=commit(read({version:1,habits,event}))||'';
  });
 }
 const api={read,advice,fields,wire,compatible};
 if(typeof module==='object'&&module.exports)module.exports=api;else root.StrideSalleDailyContext=api;
})(typeof globalThis==='undefined'?this:globalThis);

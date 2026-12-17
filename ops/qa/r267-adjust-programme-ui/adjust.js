window.openAdjustQA=(p,active,trigger)=>{
 const old={...p,days:[...new Set(p.strideWeekdays||[])]};
 if(!Number.isInteger(old.weeks)||old.weeks<4||old.weeks>12||!Number.isInteger(old.frequency)||old.frequency<1||old.frequency>7||old.completed>=old.total)return;
 const d=document.createElement('dialog');d.className='qa-adjust';d.setAttribute('aria-labelledby','qa-adjust-heading');d.innerHTML='<header><button type="button" aria-label="Annuler et revenir">‹</button><div><h2 id="qa-adjust-heading">Ajuster mon programme</h2><p class="name"></p></div></header><div class="qa-choices"><label>Durée totale du programme (en semaines)<select></select></label><fieldset><legend>Séances par semaine</legend><div class="freq"></div></fieldset></div><section><small>Nouveaux paramètres</small><div class="nums"><span><strong class="weeks"></strong>Semaines</span><span><strong class="sessions"></strong>Séances par semaine</span></div><p class="rest"></p><p class="note" role="status"></p></section><footer><button type="button" disabled aria-describedby="qa-hold">Ajuster mon programme</button><small id="qa-hold">Application indisponible : sauvegarde sécurisée en attente.</small></footer>';
 const q=s=>d.querySelector(s);q('.name').textContent=old.name||'Ton programme';q('.name').title=q('.name').textContent;
 for(let i=4;i<=12;i++)q('select').append(new Option(i+' semaines',i,i===old.weeks,i===old.weeks));
 for(let i=1;i<=7;i++){const l=document.createElement('label');l.innerHTML='<input type="radio" name="frequency" value="'+i+'"'+(i===old.frequency?' checked':'')+'><span>'+i+'</span>';q('.freq').append(l);}
 const render=()=>{
  const w=+q('select').value,f=+q('input:checked').value,week=Math.floor(old.completed/old.frequency)+1;
  const pair=(a,b)=>a===b?String(a):a+' → '+b;
  q('.weeks').textContent=pair(old.weeks,w);q('.sessions').textContent=pair(old.frequency,f);
  q('.rest').textContent=old.completed+' / '+old.total+' créneaux parcourus · '+(old.total-old.completed)+' restants actuellement.';
  q('.note').textContent=w<week?'Semaine '+week+' déjà atteinte : choisis au moins '+week+' semaines.':
   old.days.length&&f>old.frequency&&f>old.days.length?'Tu as '+old.days.length+' jours déclarés. Précise d’abord tes disponibilités.':
   active?'La séance ouverte reste intacte. Aucun ajustement appliqué.':old.completed?'Semaine '+week+' en cours. Le plan futur n’est pas recalculé.':'Programme non commencé. Aucun recalcul ni enregistrement.';
 };
 d.addEventListener('input',render);d.addEventListener('change',render);
 q('header button').onclick=()=>d.close();d.addEventListener('close',()=>{d.remove();trigger?.focus()},{once:true});document.body.append(d);d.showModal();render();
};
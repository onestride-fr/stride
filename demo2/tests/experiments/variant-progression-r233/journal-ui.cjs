'use strict';
function mountJournalExperiment(host,h,items,nativeBridge,adapter){
 const provenance=nativeBridge.readContext(h);
 if(!provenance||typeof provenance!=='object')return null;
 const eligible=items.filter(row=>adapter.rowMetadata(nativeBridge.input(h,row)).ok);
 if(!eligible.length)return null;
 const create=(tag,text)=>{const a=document.createElement(tag);if(text)a.textContent=text;return a;};
 const block=create('details');block.dataset.variantEvidenceExperiment='1';
 block.append(create('summary','Noter l’exécution (facultatif)'),create('p','Un repère pour toi. Ce brouillon ne modifie ni la séance ni le programme.'));
 const form=create('form'),select=create('select'),setup=create('input'),check=create('input'),rir=create('select'),status=create('p'),save=create('button','Vérifier mon repère');
 for(const row of eligible){const o=create('option',nativeBridge.exerciseName(row.k));o.value=row.k;select.append(o);}
 const none=create('option','Je ne sais pas');none.value='';rir.append(none);
 for(const n of [2,3,4,5]){const e=create('option',String(n));e.value=String(n);rir.append(e);}
 check.type='checkbox';setup.maxLength=40;save.type='submit';status.setAttribute('role','status');
 for(const [caption,control] of [
  ['Exercice',select],['Même matériel et même réglage (ex. banc-position-3)',setup],
  ['Le geste est resté contrôlé, avec la même amplitude et le même rythme',check],
  ['Répétitions qui restaient possibles sur la série la plus difficile',rir]
 ]){const label=create('label',caption+' ');label.append(control);form.append(label);}
 form.append(save,status);block.append(form);host.append(block);
 form.addEventListener('submit',e=>{
  e.preventDefault();
  const r=eligible.find(row=>row.k===select.value);
  const x=nativeBridge.input(h,r);
  if(!x||!nativeBridge.isCurrent(h)||x.context.currentOwner!==provenance.owner){status.textContent='Ce brouillon concernait une ancienne séance ou un autre profil.';return;}
  const ans=adapter.evidence(x,{owner:provenance.owner,workoutEnd:h.end,exercise:r.k,
   setup:setup.value.trim().toLowerCase().replace(/\s+/g,'-'),technique:check.checked?'controlled-self-report':null,
   tempo:check.checked?'controlled-self-report':null,rir:Number(rir.value)});
  status.textContent=ans.ok?'Repère déclaratif vérifié pour ce brouillon. Rien n’a été enregistré.':
   'Repère insuffisant. Rien n’a été enregistré et aucun exercice ne change.';
  nativeBridge.observe(ans);
 });
 return block;
}
module.exports={mountJournalExperiment};

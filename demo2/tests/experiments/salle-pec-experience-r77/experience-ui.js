// Explicit profile declaration; never inferred from sport frequency or current level.
const strideResistanceChoices=Object.freeze({
 unknown:"Ne pas renseigner",new:"Je débute en musculation",returning:"Je reprends la musculation",practiced:"Je pratique déjà la musculation"
});
function strideResistanceValue(value){
 return typeof value==='string'&&Object.hasOwn(strideResistanceChoices,value)?value:'unknown';
}
function strideResistanceExperienceField(){
 if(!(strideAge()>=18))return '';
 const current=strideResistanceValue(d.strideResistanceExperience);
 return '<label>Expérience en musculation (facultatif)<select id="strideResistanceExperience" aria-describedby="strideResistanceExperienceHelp" onchange="strideSaveResistanceChoice(this)" data-profile="'+esc(profiles.current)+'"'+(d.active?' disabled':'')+'>'+
  Object.entries(strideResistanceChoices).map(([k,label])=>'<option value="'+k+'" '+(current===k?'selected':'')+'>'+label+'</option>').join('')+
  '</select><small id="strideResistanceExperienceHelp">Le sport en dehors de la salle et le niveau général sont indépendants. Cette réponse reste sur cet appareil et dans tes exports manuels. Elle n’est pas incluse dans la sauvegarde connectée.</small><small id="strideResistanceExperienceStatus" role="status"></small></label>';
}
function strideSaveResistanceChoice(select){
 const dlg=document.getElementById('profilepicker'),id=profiles.current;
 if(!id||select?.dataset.profile!==id||select!==dlg?.querySelector('#strideResistanceExperience')||select.disabled||d.active||!(strideAge()>=18))return;
 const prev=strideResistanceValue(d.strideResistanceExperience),requested=strideResistanceValue(select.value),record=profiles.items[id],status=dlg.querySelector('#strideResistanceExperienceStatus');
 if(!record||record.data!==d)return;
 const data={...d};
 if(requested==='unknown')delete data.strideResistanceExperience;else data.strideResistanceExperience=requested;
 try{
  localStorage.setItem(profileKey,JSON.stringify({...profiles,items:{...profiles.items,[id]:{...record,data}}}));
 }catch(e){select.value=prev;status.textContent='Non enregistré : vérifie le stockage disponible.';return;}
 if(requested==='unknown')delete d.strideResistanceExperience;else d.strideResistanceExperience=requested;
 status.textContent='Enregistré sur cet appareil.';
}

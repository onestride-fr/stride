'use strict';
let strideReporterSession=null,strideSharedReportsReady=false;
async function strideReportRequest(path,body,access){
 const auth=path.startsWith('auth/');
 const url=(auth?syncURL.replace('/rest/v1/','/') :syncURL)+path;
 const response=await fetch(url,{method:'POST',signal:AbortSignal.timeout(12000),headers:{apikey:syncKey,'Content-Type':'application/json',...(access?{Authorization:'Bearer '+access}:{})},body:JSON.stringify(body)});
 if(!response.ok){const error=Error('Signalement indisponible');error.status=response.status;throw error;}
 return response.json().catch(()=>null);
}
function strideReportAbsenceDialog(gym,equipment){
 if(!gyms[gym]?.shared||gyms[gym]?.archived)return;
 document.getElementById('strideAbsenceReport')?.remove();
 const dialog=document.createElement('dialog');dialog.id='strideAbsenceReport';
 const item=equipment.startsWith('eq_')?(equipmentCatalog.find(e=>e[0]===equipment.slice(3))?.[1]||equipment):strideExerciseTitle(equipment);
 dialog.innerHTML='<h2>Signaler une absence</h2><p>'+esc(item)+' · '+esc(strideGymLabel(gym))+'</p><p>Ta séance a déjà été adaptée. Le premier signalement affiche « À vérifier » ; il faut deux comptes vérifiés différents pour confirmer l’absence.</p><div data-report-form></div><p role="status"></p><button type="button" data-close>Fermer</button>';
 const area=dialog.querySelector('[data-report-form]'),status=dialog.querySelector('[role=status]');
 dialog.querySelector('[data-close]').onclick=()=>dialog.close();
 dialog.addEventListener('close',()=>dialog.remove(),{once:true});
 function form(markup,onSubmit){
  area.innerHTML='<form>'+markup+'</form>';const f=area.firstElementChild;
  f.addEventListener('submit',async e=>{e.preventDefault();const button=f.querySelector('button');if(button.disabled)return;button.disabled=true;status.textContent='';try{await onSubmit(new FormData(f))}catch(e){if(!dialog.isConnected)return;if(e.status===401){strideReporterSession=null;showEmail();status.textContent='Connexion expirée. Redemande un code.';}else{status.textContent='Action non confirmée. Ta séance reste adaptée. Tu peux réessayer.';}}finally{button.disabled=false;}});
 }
 function confirmReport(){
  form('<button type="submit">Envoyer le signalement</button><button type="button" data-account>Changer de compte</button>',async()=>{
   let result=await strideReportRequest('rpc/stride_report_equipment_absent',{p_gym:gym,p_equipment:equipment},strideReporterSession?.access_token);
   if(!['review','absent'].includes(result))throw Error('État non reconnu');
   if(!dialog.isConnected)return;area.replaceChildren();status.textContent=result==='absent'?'Absence confirmée dans cette salle.':'Signalement enregistré : à vérifier. La machine reste au catalogue.';
   await syncGyms();
  });
  area.querySelector('[data-account]').onclick=()=>{strideReporterSession=null;showEmail();};
 }
 function showEmail(){
  form('<label>E-mail pour le signalement <input name="email" type="email" autocomplete="email" maxlength="254" required></label><p>Facultatif. Ton e-mail ne sera pas affiché dans le catalogue et n’est pas lié à ton profil de sport.</p><button type="submit">Recevoir un code</button>',async fields=>{
   const email=String(fields.get('email')).trim();await strideReportRequest('auth/v1/otp',{email,create_user:true});
   if(!dialog.isConnected)return;
   status.textContent='Saisis le code reçu par e-mail.';
   form('<label>Code reçu <input name="code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6,8}" required></label><button type="submit">Vérifier le code</button>',async values=>{
    const verified=await strideReportRequest('auth/v1/verify',{email,token:String(values.get('code')),type:'email'});
    if(typeof verified?.access_token!=='string')throw Error('Connexion non confirmée');
    if(!dialog.isConnected)return;
    strideReporterSession={access_token:verified.access_token,expires:Date.now()+1000*(Number(verified.expires_in)||1200)};
    status.textContent='Compte vérifié. Confirme maintenant le signalement.';confirmReport();
   });
  });
 }
 document.body.append(dialog);dialog.showModal();
 if(strideReporterSession?.expires>Date.now()+30000)confirmReport();else showEmail();
}
function strideApplyReportedAbsence(facilities,rows){
 if(!Array.isArray(rows))return;
 for(const row of rows){
  const g=facilities.get(row?.gym),key=row?.equipment_key;
  if(!g||g.archived||typeof key!=='string'||!['review','absent'].includes(row.status))continue;
  if(row.status==='review'&&!g.absent.includes(key))(g.reportReview??=[]).push(key);
  if(row.status==='absent'){if(!g.absent.includes(key))g.absent.push(key);g.present=g.present.filter(k=>k!==key);}
 }
}

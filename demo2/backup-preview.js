/* Démo design preview only. No credentials, account creation or network calls. */
(()=>{
'use strict';
 if(!location.pathname.includes('/demo2/')||window.StrideBackupPilot)return;
 const key=window.StrideGooglePilot?'stride-demo-account-google-live-v1':'stride-demo-account-preview-v2';
 const seen=new Set();
 const dismiss=id=>{seen.add(id);try{localStorage.setItem(key+'-'+id,'1')}catch{}};
 const forgetDeviceProfile=id=>{seen.delete(id);try{localStorage.removeItem(key+'-'+id)}catch{}};
 const dismissed=id=>{try{return seen.has(id)||localStorage.getItem(key+'-'+id)==='1'}catch{return seen.has(id)}};
 const label={link:'Associer mon profil à un compte',create:'Créer mon compte STRIDE',restore:'Récupérer mon profil','finish-create':'Terminer la création de mon profil','finish-link':'Terminer l’association de mon profil'};
 const choices={google:'Google',apple:'Apple',email:'E-mail et mot de passe'};
 const button=(name,action,cl='')=>'<button type="button" class="'+cl+'" data-account-action="'+action+'">'+name+'</button>';
 function show(mode='link',auto=false){
  const id=profiles.current;
  if((mode==='link'&&!profiles.items[id])||document.getElementById('strideBackupPreview'))return;
  const dialog=document.createElement('dialog');dialog.id='strideBackupPreview';dialog.className='stride-faq stride-account-preview';dialog.setAttribute('aria-labelledby','strideBackupPreviewTitle');
  let chosen=null;
  const livePassword=window.StrideGooglePilot?.passwordPilot===true;
  function draw(step='select'){
   const heading=step==='success'?(mode==='link'?'Sauvegarde activée':mode==='create'?'Compte créé':'Profil récupéré'):step==='exists'?'Un profil existe déjà':label[mode];
   const finishing=mode==='finish-create'||mode==='finish-link', usePasswordOnly=mode==='restore'||finishing;
   let body='';
   if(step==='select'){
    body=mode==='link'?'<p><strong>Ton profil est déjà sur cet appareil.</strong> Associe-le à un compte pour retrouver ton programme, tes séances et ta progression si tu changes de téléphone. Rien à recréer.</p>':mode==='create'?'<p>Choisis comment te connecter. Tu configureras ton profil, ton avatar et tes objectifs ensuite.</p>':'<p>Utilise le même moyen de connexion que sur ton ancien téléphone. Seul ton propre profil sera récupéré.</p>';
    body+='<div class="stride-account-choices">'+button('Continuer avec Google','google')+button('Continuer avec Apple','apple')+button(mode==='restore'?'Se connecter avec mon e-mail':'Utiliser mon e-mail et un mot de passe','email')+'</div>';
    body+=button(mode==='link'?'Plus tard':'Annuler','close','stride-account-secondary');
    if(mode==='create')body+=button('J’ai déjà un profil à récupérer','recover','stride-account-secondary');
   }else if(step==='email'){
    body='<p>'+(mode==='restore'?'Connecte-toi avec l’adresse associée au profil à récupérer.':'L’e-mail sert à vérifier ton compte et à te rendre l’accès si tu oublies ton mot de passe.')+'</p>'+
      '<label>Adresse e-mail<input type="email" placeholder="exemple@exemple.fr" disabled></label><label>Mot de passe<input type="password" placeholder="••••••••••" disabled></label>'+
      button(mode==='restore'?'Simuler la connexion':'Simuler avec une adresse de test','success');
    if(livePassword){
     const eye='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" width="21" height="21"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="2.5"/></svg>';
     const secret=(name,title,autocomplete)=>'<label for="stride-secret-'+name+'">'+title+'</label><div class="stride-secret-row" style="display:grid;grid-template-columns:minmax(0,1fr) auto;gap:.45rem;align-items:center"><input id="stride-secret-'+name+'" name="'+name+'" type="password" autocomplete="'+autocomplete+'" required maxlength="72" '+(usePasswordOnly?'':'minlength="12"')+'><button type="button" class="stride-secret-toggle" data-secret="'+name+'" aria-label="Afficher '+title.toLowerCase()+'" aria-controls="stride-secret-'+name+'" aria-pressed="false" style="margin:0;min-width:44px;padding:.45rem">'+eye+'</button></div>';
     body='<form data-stride-password><p>'+(finishing?'Utilise l’adresse que tu as déjà confirmée et ton mot de passe.':mode==='restore'?'Utilise l’adresse du profil à récupérer.':'STRIDE t’enverra un lien pour confirmer ton adresse.')+'</p>'+
      '<label>Adresse e-mail<input name="email" type="email" autocomplete="email" required maxlength="254"></label>'+
      secret('password','Mot de passe',usePasswordOnly?'current-password':'new-password')+
      (usePasswordOnly?'':secret('confirmation','Confirmer le mot de passe','new-password'))+
      '<p data-stride-password-message aria-live="polite" hidden></p>'+
      '<button type="submit">'+(usePasswordOnly?'Se connecter':'Envoyer le mail de confirmation')+'</button></form>';
    }

    if(!livePassword&&mode==='create')body+=button('Simuler une adresse déjà associée','exists','stride-account-secondary');
    if(!livePassword&&mode==='restore')body+=button('Mot de passe oublié ?','reset','stride-account-secondary');
    if(livePassword&&(mode==='create'||mode==='link'))body+=button('J’ai déjà confirmé mon adresse','finish','stride-account-secondary');
    body+=button('Autre moyen de connexion','back','stride-account-secondary');
   }else if(step==='provider'){
    body='<p>Dans la vraie version, '+choices[chosen]+' te demanderait de confirmer ton identité. STRIDE ne te demande pas le mot de passe de ce compte.</p>'+button('Simuler la connexion '+choices[chosen],'success')+button('Autre moyen de connexion','back','stride-account-secondary');
   }else if(step==='exists'){
    body='<p>Cette adresse est déjà associée à un profil STRIDE. La vérification a lieu avant de demander ton prénom, ta salle ou tes objectifs.</p>'+button('Récupérer ce profil','recover')+button('Revenir aux choix','back','stride-account-secondary');
   }else if(step==='reset'){
    body='<p>Dans la vraie version, un lien te serait envoyé pour choisir un nouveau mot de passe.</p>'+button('Retour à la connexion','email');
   }else{
    if(mode==='link')body='<p>Dans la vraie version, cet écran s’affiche une fois le compte associé <strong>et la première copie terminée</strong>.</p><p><strong>Dernière sauvegarde :</strong> aujourd’hui à 13 h 50 (exemple). Tu retrouveras cet état dans Modifier mon profil.</p>'+button('Retour à mon profil','close');
    else if(mode==='create')body='<p>Dans cet essai, le compte est fictif. Tu peux maintenant créer un <strong>deuxième profil local</strong> dans la Démo, sans modifier l’autre.</p>'+button('Configurer mon profil local','local')+button('Annuler','close','stride-account-secondary');
    else body='<p>Dans la vraie version, ton programme, ton Journal et ta progression s’affichent ici. L’aperçu ne charge aucune donnée et ne remplace aucun profil de cet appareil.</p>'+button('Terminer l’aperçu','close');
    body+=button('Revoir les choix','back','stride-account-secondary');
   }
   dialog.innerHTML='<header class="stride-faq-head"><h2 id="strideBackupPreviewTitle">'+heading+'</h2><button class="stride-faq-close" type="button" aria-label="Fermer" data-account-action="close">×</button></header>'+
    '<div class="stride-faq-list"><p class="stride-account-banner">'+(livePassword?'<strong>Essai Démo.</strong> Google et e-mail sont testables sur les comptes autorisés. Apple est un aperçu.':window.StrideGooglePilot?'<strong>Essai Démo.</strong> Google est la seule connexion réelle. Apple et e-mail restent des aperçus.':'<strong>Simulation Démo.</strong> Aucun vrai compte n’est créé, aucune donnée n’est envoyée.')+'</p>'+body+'</div>';
   dialog.querySelector('.stride-faq-list').scrollTop=0;
   dialog.querySelector('.stride-faq-close').focus({preventScroll:true});
  }
  dialog.addEventListener('click',e=>{
   const toggle=e.target.closest('[data-secret]');
   if(toggle){
    const input=toggle.form?.elements[toggle.dataset.secret];
    if(!input)return;
    const show=input.type==='password';input.type=show?'text':'password';
    toggle.setAttribute('aria-pressed',String(show));
    return;
   }
   const action=e.target.closest('[data-account-action]')?.dataset.accountAction;
   if(action==='close')dialog.close();
   if(['google','apple','email'].includes(action)){
    if(action==='google'&&window.StrideGooglePilot){dialog.close();window.StrideGooglePilot.start(mode);return;}
    chosen=action;draw(action==='email'?'email':'provider')}
   if(action==='finish'){mode=mode==='link'?'finish-link':'finish-create';draw('email');}
   if(action==='back'&&mode.startsWith('finish-'))mode=mode==='finish-link'?'link':'create';
   if(['success','exists','reset','back'].includes(action))draw(action==='back'?'select':action);
   if(action==='recover'){mode='restore';draw();}
   if(action==='local'){dialog.remove();document.getElementById('profilepicker')?.remove();newProfile();}
  });
  dialog.addEventListener('input',e=>{
   const note=dialog.querySelector('[data-stride-password-message]');
   if(note&&!e.target.form?.dataset.sending){note.hidden=true;note.textContent='';}
  });
  dialog.addEventListener('submit',async e=>{
   const form=e.target;
   if(!livePassword||!form.matches('[data-stride-password]'))return;
   e.preventDefault();
   if(form.dataset.sending)return;
   const email=form.elements.email.value.trim().toLowerCase();
   const password=form.elements.password.value;
   const confirmation=form.elements.confirmation;
   const note=form.querySelector('[data-stride-password-message]'),submit=form.querySelector('[type=submit]');
   const say=t=>{note.textContent=t;note.hidden=false;};
   if(confirmation&&confirmation.value!==password){say('Les deux mots de passe ne correspondent pas.');confirmation.focus();return;}
   form.dataset.sending='1';submit.disabled=true;
   say(mode==='restore'||mode.startsWith('finish-')?'Connexion en cours…':'Demande d’envoi en cours…');
   form.elements.password.value='';if(confirmation)confirmation.value='';
   for(const input of form.querySelectorAll('input'))input.disabled=true;
   for(const control of dialog.querySelectorAll('button'))if(control!==submit)control.disabled=true;
   try{
    if(await window.StrideGooglePilot.startPassword(mode,email,password))dialog.close();
   }catch(error){if(form.isConnected)say(error?.message||'Réessaie dans un instant. Ton profil local n’a pas été modifié.');}
   finally{
    delete form.dataset.sending;
    for(const input of form.querySelectorAll('input'))input.disabled=false;
    for(const control of dialog.querySelectorAll('button'))control.disabled=false;
   }
  });
  dialog.addEventListener('cancel',e=>{if(dialog.querySelector('[data-sending]'))e.preventDefault();});
  const initialMode=mode;
  dialog.addEventListener('close',()=>{if(auto&&initialMode==='link')dismiss(id);dialog.remove()},{once:true});
  document.body.append(dialog);dialog.showModal();draw(mode.startsWith('finish-')?'email':'select');
 }
 function check(){
  const id=profiles.current;
  if(!id||dismissed(id)||page!=='home'||document.body.dataset.page!=='home'||d.active||document.querySelector('dialog[open]'))return;
  if(!profiles.items[id]?.name||profiles.items[id]?.email||window.StrideGooglePilot?.linked(id))return;
  show('link',true);
 }
 window.StrideBackupPreview={forgetDeviceProfile,show,check};
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()});
 addEventListener('pageshow',check);
 if(!profiles.current)bootProfile();else check();
})();

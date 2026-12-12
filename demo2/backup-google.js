/* Live Google pilot restricted to STRIDE Démo. Off until both provider and exact callback are verified. */
(()=>{
'use strict';
 const passwordPilot=true; // Turn on only after validating relay, SMTP, confirmation and restricted signup.
 const ready=true; // Google Démo, restricted server-side to the two approved testers.
 if(!ready||location.origin!=='https://kamikazzev2.github.io'||!location.pathname.startsWith('/stride/demo2/'))return;
 const core=window.StrideBackupCore, client=core.client({base:new URL(syncURL).origin,key:syncKey});
 const pendingKey='stride-demo-google-pending-v1',prefix='stride-demo-google-backup-v1-', key=id=>prefix+id;
 const read=(k,f=null)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}};
 const put=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
 let busy=false, syncing=false, saveTimer=null, retry=null, awaitingNew=null;
 function dialog(title,lines,actions=[],force=false){
  document.getElementById('strideGooglePilotDialog')?.remove();
  const dlg=document.createElement('dialog');dlg.id='strideGooglePilotDialog';dlg.className='stride-faq stride-account-preview';dlg.setAttribute('aria-labelledby','strideGoogleHeading');
  dlg.innerHTML='<header class="stride-faq-head"><h2 id="strideGoogleHeading"></h2></header><div class="stride-faq-list"></div>';
  dlg.querySelector('h2').textContent=title;
  const body=dlg.querySelector('.stride-faq-list');
  for(const line of lines){const p=document.createElement('p');p.textContent=line;body.append(p);}
  for(const [text,callback] of actions){
   const b=document.createElement('button');b.type='button';b.textContent=text;
   b.onclick=()=>{b.disabled=true;Promise.resolve().then(callback).catch(failure).finally(()=>{b.disabled=false});};body.append(b);
  }
  if(!force){
   const b=document.createElement('button');b.type='button';b.textContent='Fermer';b.onclick=()=>dlg.close();body.append(b);
  }
  dlg.addEventListener('close',()=>dlg.remove(),{once:true});
  document.body.append(dlg);dlg.showModal();
 }
 function readPending(){try{const p=JSON.parse(sessionStorage.getItem(pendingKey)||'null');if(p)return p;}catch{}return read(pendingKey);}
 function stop(){clearInterval(retry);localStorage.removeItem(pendingKey);try{sessionStorage.removeItem(pendingKey)}catch{}}
 function failure(e){const detail=e?.status===429?'Réessaie un peu plus tard.':e?.message||'Réessaie depuis la Démo.';
  dialog('La sauvegarde n’a pas abouti',[detail,'Ton profil local n’a pas été effacé.']);}
 async function start(mode){
  if(busy)return;
  if(mode==='link'&&!profiles.items[profiles.current])return;
  const id=mode==='link'?profiles.current:null;
  if(id)core.snapshot(profiles.items[id]);
  busy=true;
  try{
   const standalone=window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
   const launch=await client.prepareGoogle(new URL('backup-return.html',location.href),!standalone);
   const pending={...launch.pending,id,mode};
   put(pendingKey,pending);
   try{sessionStorage.setItem(pendingKey,JSON.stringify(pending));}catch{}
   clearInterval(retry);retry=setInterval(resume,2300);
   if(standalone){
    location.assign(launch.url);
   }else{
    // Private Safari can isolate a replacement tab. Keep the initiating page open.
    dialog('Connexion Google',['Ouvre Google pour choisir ton compte. STRIDE reprendra la connexion ici après la confirmation.']);
    const body=document.querySelector('#strideGooglePilotDialog .stride-faq-list');
    const anchor=document.createElement('a');anchor.className='stride-google-launch';
    anchor.href=launch.url;anchor.target='_blank';anchor.rel='noopener noreferrer';
    anchor.textContent='Ouvrir Google';
    anchor.addEventListener('click',e=>{
     e.preventDefault();
     // A window opened from this explicit tap can close itself after confirmation.
     window.open(anchor.href,'_blank','noopener,popup');
     anchor.textContent='Rouvrir Google';
    });
    body.insertBefore(anchor,body.lastElementChild);
    anchor.focus({preventScroll:true});
   }
  }finally{busy=false}
 }
 function checkRestoreRow(auth,row){if(!row||row.profile_id!==auth.user.id)throw Error('Sauvegarde incompatible avec le compte confirmé.');return core.restore(row.snapshot);}
 async function backup(id,auth,revision){
  const person=profiles.items[id];
  if(!person)throw Error('Profil introuvable.');
  const owner=auth.user.id;
  const other=Object.keys(profiles.items).find(k=>k!==id&&read(key(k))?.auth?.user?.id===owner);
  if(other)throw Error('Ce compte est déjà lié à un autre profil sur cet appareil.');
  const snapshot=core.snapshot(person);
  const row=await client.write(owner,person,revision,auth.access_token);
  put(key(id),{auth,revision:row.revision,savedAt:row.updated_at,hash:JSON.stringify(snapshot)});
  return row;
 }
 function savedStatus(id){
  const s=read(key(id));return s?.problem|| (s?.revision?'Sauvegarde active · dernière copie le '+new Date(s.savedAt).toLocaleString('fr-FR'):'Sauvegarde non activée');
 }
 function updateStatus(){
  const el=document.querySelector('[data-stride-live-backup]');
  if(el)el.textContent=savedStatus(profiles.current);
 }
 function success(id){updateStatus();dialog('Sauvegarde activée',[savedStatus(id),'Profil, programme et séances pris en compte pour ce test Démo.']);}
 function restore(auth,row){
  const restored=checkRestoreRow(auth,row);
  const existing=Object.keys(profiles.items).find(id=>read(key(id))?.auth?.user?.id===auth.user.id);
  if(existing){dialog('Profil déjà présent',[restored.name+' est déjà sur cet appareil. Rien n’a été remplacé.']);return;}
  if(d.active){dialog('Séance en cours',['Termine ta séance avant de récupérer un autre profil.']);return;}
  const id=crypto.randomUUID(),next={items:{...profiles.items,[id]:restored},current:id};
  // Persist the added profile before revealing it. Do not overwrite any local profile.
  localStorage.setItem(profileKey,JSON.stringify(next));profiles=next;d=next.items[id].data;
  put(key(id),{auth,revision:row.revision,savedAt:row.updated_at,hash:JSON.stringify(core.snapshot(restored))});
  document.getElementById('strideGooglePilotDialog')?.remove();
  document.getElementById('profilepicker')?.remove();
  bootProfile();
  const draft=restored.data.strideBackupRecovery;
  dialog('Profil récupéré',[restored.name+' a été ajouté à cet appareil. Ses séances et son programme sont disponibles.',savedStatus(id),...(draft?['Une séance était en cours lors de la dernière copie. Elle est en pause sur cet appareil.']:[])],
    draft?[['Reprendre la séance ici',()=>resumeWorkout(id)]]:[]);
 }
 function resumeWorkout(id=profiles.current){
  if(profiles.current!==id||d.active||!d.strideBackupRecovery)return;
  const draft=d.strideBackupRecovery;
  const a=core.unpackWorkout(draft);
  if(!a)throw Error('État de séance non récupérable.');
  if(!coachScreenAllows(d.coachScreen)||readinessState().level==='stop')
   throw Error('Vérifie tes restrictions avant de reprendre.');
  if(a.partial||a.feedback?.stopReason==='pain'||a.logs.some(row=>row.feel==='pain'))
   throw Error('Cette séance a déjà été interrompue. Vérifie le Journal et la raison de l’arrêt avant de reprendre.');
  if(a.plan.slice(a.i).some(k=>!safeAvailable(k)))
   throw Error('Des exercices ne sont plus disponibles dans la salle sélectionnée. La copie de la séance est conservée.');
  if(!confirm('Reprendre cette séance sur cet appareil ? Ne la poursuis pas en même temps sur l’autre téléphone.'))return;
  d.active=a;delete d.strideBackupRecovery;
  document.getElementById('strideGooglePilotDialog')?.remove();
  save();show('train');
 }
 async function startPassword(mode,email,password){
  if(!passwordPilot||busy)throw Error('Une connexion est déjà en cours.');
  if(mode==='link'&&!profiles.items[profiles.current])return;
  const id=mode==='link'||mode==='finish-link'?profiles.current:null;
  const login=['restore','finish-create','finish-link'].includes(mode);
  busy=true;
  try{
   if(login){
    const auth=await client.signInPassword(email,password);
    await complete({kind:'password',id,mode:mode==='finish-create'?'create':mode==='finish-link'?'link':mode},auth);return true;
   }
   const launch=await client.preparePassword(email,password,new URL('backup-return.html',location.href));
   const pending={...launch,id,mode};
   put(pendingKey,pending);
   try{sessionStorage.setItem(pendingKey,JSON.stringify(pending));}catch{}
   clearInterval(retry);retry=setInterval(resume,2300);
   dialog('Vérifie ta boîte mail',['La demande de confirmation a été acceptée. Ouvre le lien reçu, puis reviens ici si ton navigateur ne te ramène pas à STRIDE.','Si tu ne vois rien, regarde aussi dans les spams.']);
   return true;
  }catch(e){
   if(e?.code==='invalid_credentials')throw Error('Adresse ou mot de passe incorrect.');
   if(e?.code==='email_not_confirmed')throw Error('Confirme d’abord ton adresse depuis le mail de STRIDE.');
   if(e?.code==='weak_password')throw Error('Choisis un mot de passe plus solide.');
   if(e?.status>=500&&!login)throw Error('Le service n’a pas pu envoyer le mail de confirmation. Réessaie plus tard.');
   throw e;
  }finally{busy=false}
 }
 async function complete(p,auth){
  const provider=p.kind==='password'?'e-mail':'Google';
  if(!auth.user?.id)throw Error('Compte non confirmé.');
  if(await client.allowed(auth.access_token)!==true)throw Error('Ce compte ne fait pas partie des comptes autorisés pour cet essai.');
  const list=await client.list(auth.access_token);
  const old=list.find(r=>r.profile_id===auth.user.id);
  if(list.length>1||(list.length&&!old))throw Error('Les sauvegardes de ce compte doivent être vérifiées avant de continuer.');
  if(old&&p.mode!=='link'){
   const existing=checkRestoreRow(auth,old);
   dialog(p.mode==='create'?'Un profil existe déjà':'Récupérer mon profil',
    ['Compte confirmé : '+auth.user.email,'Profil disponible : '+existing.name+'.'],
    [['Récupérer ce profil',()=>restore(auth,old)]]);
   return;
  }
  if(p.mode==='restore'){
   dialog('Aucune sauvegarde Démo',['Compte confirmé : '+auth.user.email,'Vérifie que c’est le compte utilisé sur ton autre appareil.']);return;
  }
  if(p.mode==='create'){
   dialog(p.kind==='password'?'Compte STRIDE confirmé':'Compte Google confirmé',['Adresse : '+auth.user.email,'Tu peux maintenant créer ton profil Démo.'],
    [['Configurer mon profil',()=>{
     awaitingNew={auth,ids:new Set(Object.keys(profiles.items)),expires:Date.now()+600000};
     document.getElementById('strideGooglePilotDialog')?.remove();document.getElementById('profilepicker')?.remove();
     const attempt=awaitingNew;
     return newProfile().then(()=>{attempt.form=document.getElementById('createprofile');
      if(!attempt.form){awaitingNew=null;return;}
      attempt.form.addEventListener('close',()=>{if(awaitingNew===attempt)awaitingNew=null;});
     });
    }]]);
   return;
  }
  if(profiles.current!==p.id||!profiles.items[p.id]||d.active)throw Error('Reviens sur le profil d’origine, sans séance en cours, pour relancer l’association.');
  const local=read(key(p.id));
  if(local?.revision&&local.auth.user.id!==auth.user.id)throw Error('Ce profil est déjà associé à un autre compte.');
  if(old&&!local?.revision){
   dialog('Ce compte a déjà une sauvegarde',['Ton profil local n’a pas été modifié. Tu peux récupérer le profil lié sans écraser celui-ci.'],
    [['Voir le profil associé',()=>restore(auth,old)]]);
   return;
  }
  if(old&&local?.revision!==old.revision)throw Error('Une sauvegarde plus récente existe. Rien n’a été écrasé.');
  const who=profiles.items[p.id].name;
  dialog('Confirmer l’association',['Compte '+provider+' : '+auth.user.email,'Profil local : '+who,'L’essai copie le programme et le Journal dans la Démo. Pas de photos, de mesures, ni de notes libres.'],
   [['Sauvegarder ce profil',async()=>{
    if(profiles.current!==p.id)throw Error('Le profil a changé.');
    await backup(p.id,auth,old?.revision);success(p.id);
   }]]);
 }
 async function resume(){
  const p=readPending();
  if(!p||document.hidden||busy)return;
  busy=true;
  const expired=()=>{
   stop();
   if(p.kind==='password')dialog('Terminer la confirmation',['Si tu as déjà ouvert le lien reçu par e-mail, utilise ton mot de passe pour continuer. Sinon, ouvre le dernier mail de confirmation.'],[['Continuer avec mon mot de passe',()=>{document.getElementById('strideGooglePilotDialog')?.remove();window.StrideBackupPreview?.show(p.mode==='link'?'finish-link':'finish-create');}]]);
   else failure(Error('La confirmation a expiré. Relance la connexion dans STRIDE.'));
  };
  try{
   if(Date.now()>p.expires){expired();return;}
   const auth=await client.finish(p);
   if(!auth)return;
   stop();await complete(p,auth);
  }catch(e){if(p.kind==='password'&&(e.status===422||e.code==='flow_state_expired')){expired();return;}if(e.status===400||e.status===401)stop();failure(e);}
  finally{busy=false;}
 }
 async function refreshBackup(id){
  let s=read(key(id));const person=profiles.items[id];
  if(!s?.revision||!person||person.data?.strideBackupRecovery||!navigator.onLine||busy||syncing||s.problem)return;
  syncing=true;
  try{
   if(JSON.stringify(core.snapshot(person))===s.hash)return;
   if(!s.auth.expires_at||Date.now()/1000+60>=s.auth.expires_at){
    const fresh=await client.refresh(s.auth);
    if(fresh.user?.id!==s.auth.user.id||!fresh.access_token||!fresh.refresh_token)throw Error('Reconnecte ce compte pour reprendre la sauvegarde.');
    s={...s,auth:{access_token:fresh.access_token,refresh_token:fresh.refresh_token,expires_at:fresh.expires_at,user:s.auth.user}};put(key(id),s);
   }
   await backup(id,s.auth,s.revision);
  }catch(e){if(e.status===401||e.status===409||/plus récente|volumineuse/.test(e.message))put(key(id),{...s,problem:e.message});}
  finally{syncing=false;updateStatus();}
 }
 function queue(){const id=profiles.current;clearTimeout(saveTimer);saveTimer=setTimeout(()=>refreshBackup(id),2600);}
 const original=createNamedProfile;
 createNamedProfile=async function(){
  const attempt=awaitingNew?.form&&awaitingNew.form===document.getElementById('createprofile')?awaitingNew:null;
  if(!attempt)awaitingNew=null;
  await original();
  if(!attempt||attempt!==awaitingNew||attempt.expires<Date.now())return;
  const ids=Object.keys(profiles.items).filter(k=>!attempt.ids.has(k));
  if(ids.length!==1||ids[0]!==profiles.current||document.getElementById('createprofile'))return;
  awaitingNew=null;
  try{const id=ids[0];await backup(id,attempt.auth,null);success(id);}catch(e){failure(e)}
 };
 function forgetDeviceProfile(id){
  // Forget only this device's stored credentials; leave the account, cloud copy
  // and sessions on any other device untouched.
  if(readPending()?.id===id)stop();
  localStorage.removeItem(key(id));
 }
 window.StrideGooglePilot={forgetDeviceProfile,profileRemovalBusy:()=>busy||syncing,passwordPilot,startPassword,start:mode=>start(mode).catch(failure),queue,savedStatus,resumeWorkout:()=>{try{resumeWorkout();}catch(e){failure(e);}},linked:id=>!!read(key(id))?.revision};
 if(readPending()){retry=setInterval(resume,2300);resume();}
 // Clock ticks are not local save() events. Checkpoint the running effort at a bounded cadence.
 setInterval(()=>{if(!document.hidden&&d.active&&!d.active.partial&&(d.active.cardioTimer||d.active.rest>Date.now()))queue();},30000);
 addEventListener('focus',()=>{resume();queue()});addEventListener('online',queue);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){resume();queue();}});
})();

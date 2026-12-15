/* Temporary STRIDE Démo backup pilot. This file must never be enabled in /app/. */
(()=>{
'use strict';
 const flag='stride-demo-backup-pilot', deferred='stride-demo-backup-reminders', pendingKey=flag+'-pending';
 const demoEmailRedirectReady=false; // Enable only after Supabase accepts the exact callback path.
 if(!location.pathname.includes('/demo2/')||!demoEmailRedirectReady)return;
 const query=new URLSearchParams(location.search);
 if(query.get('sauvegarde-test')==='1')localStorage.setItem(flag,'1');
 window.strideEnableBackupPilot=()=>{localStorage.setItem(flag,'1');location.reload()};
 if(localStorage.getItem(flag)!=='1')return;
 const core=window.StrideBackupCore, client=core.client({base:new URL(syncURL).origin,key:syncKey});
 const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}};
 const put=(key,o)=>localStorage.setItem(key,JSON.stringify(o));
 let busy=false, upload, poll;
 const stateKey=id=>flag+'-profile-'+id;
 const current=()=>profiles.items[profiles.current];
 const modal=()=>document.getElementById('strideBackupPilot');
 const dialogMessage=s=>{const el=modal()?.querySelector('[role=status]');if(el)el.textContent=s;};
 const close=()=>modal()?.close();
 const stop=()=>{clearInterval(poll);localStorage.removeItem(pendingKey)};
 const msg=e=>e.code==='over_email_send_rate_limit'?'Trop de liens demandés. Réessaie plus tard.':e.code==='email_address_not_authorized'?'Cette adresse ne peut pas recevoir de lien sur la Démo.':e.message||'La sauvegarde n’a pas abouti.';
 function updateStatus(){
  const el=document.querySelector('#profilepicker [data-cloud-state]'), state=read(stateKey(profiles.current),null);
  if(el)el.textContent=state?.problem|| (state?.revision?'Sauvegarde activée · dernière copie '+new Date(state.savedAt).toLocaleString('fr-FR'):'Sauvegarde non activée');
 }
 function form(mode='enable',auto=false){
  if(mode==='enable'&&!current())return;
  if(mode==='enable'){try{core.snapshot(current());}catch(e){window.alert(e.message);return;}}
  modal()?.remove();const dlg=document.createElement('dialog');dlg.id='strideBackupPilot';dlg.className='stride-faq';dlg.setAttribute('aria-labelledby','strideBackupHeading');
  let title=mode==='restore'?'Récupérer mon profil':'Sauvegarder mon profil';
  let text=mode==='restore'?'Entre l’e-mail utilisé pour la sauvegarde Démo. La récupération ne remplace aucun profil de ce téléphone.':'Confirme ton adresse pour sauvegarder ton profil, ton programme, tes séances et ta progression dans la Démo. Réservé aux profils adultes. L’essai inclut tes réglages d’entraînement, mais pas les photos, les mesures ni les notes libres. Cette copie reste dans la Démo.';
  dlg.innerHTML='<header class="stride-faq-head"><h2 id="strideBackupHeading">'+title+'</h2><button class="stride-faq-close" type="button" aria-label="Fermer">×</button></header><form class="stride-faq-list"><p>'+text+'</p><label>Adresse e-mail<input name="email" type="email" maxlength="254" autocomplete="email" required></label><p role="status" aria-live="polite"></p><button type="submit">Recevoir le lien de confirmation</button><button type="button" name="later">Plus tard</button></form>';
  const id=mode==='enable'?profiles.current:null;
  const defer=()=>{if(auto&&id)put(deferred,{...read(deferred,{}),[id]:Date.now()+86400000});};
  dlg.querySelector('.stride-faq-close').onclick=close;
  dlg.querySelector('[name=later]').onclick=close;
  dlg.addEventListener('close',()=>{defer();dlg.remove()},{once:true});
  dlg.querySelector('form').onsubmit=async ev=>{
   ev.preventDefault();if(busy)return;
   const f=ev.currentTarget, email=f.elements.email.value.trim().toLowerCase(), submit=f.querySelector('[type=submit]');
   submit.disabled=true;busy=true;dialogMessage('Envoi du lien…');
   try{
    const p=await client.prepare(email,new URL('backup-return.html',location.href));
    put(pendingKey,{...p,mode,id});
    dialogMessage('Ouvre le lien reçu par e-mail, puis reviens ici.');arm();
   }catch(e){dialogMessage(msg(e));}finally{busy=false;submit.disabled=false;}
  };
  document.body.append(dlg);dlg.showModal();
 }
 async function resume(){
  const p=read(pendingKey,null);if(!p||busy||document.visibilityState==='hidden')return;
  busy=true;
  try{
   if(p.expires<=Date.now()){stop();throw Error('Ce lien a expiré. Demande un nouveau lien.');}
   const auth=await client.finish(p);if(!auth)return;
   stop();
   if(p.mode==='restore'){
    const rows=await client.list(auth.access_token);
    if(!Array.isArray(rows)||!rows.length)throw Error('Aucune sauvegarde de la Démo pour cette adresse.');
    const formEl=modal()?.querySelector('form');
    if(!formEl)throw Error('Ouvre à nouveau la récupération pour choisir ton profil.');
    formEl.replaceChildren();
    const h=document.createElement('p');h.textContent='Choisis le profil à récupérer. Aucun profil local ne sera écrasé.';formEl.append(h);
    for(const row of rows){
     const result=core.restore(row.snapshot),b=document.createElement('button');b.type='button';b.textContent=result.name;
     b.onclick=()=>{
      const linked=Object.keys(profiles.items).find(id=>read(stateKey(id),null)?.cloud===row.profile_id);
      if(linked){b.disabled=true;h.textContent='Ce profil est déjà sur cet appareil. Rien n’a été écrasé.';return;}
      const id=crypto.randomUUID();
      const items={...profiles.items,[id]:result},next={items,current:id};
      localStorage.setItem(profileKey,JSON.stringify(next));profiles=next;d=items[id].data;
      put(stateKey(id),{auth,cloud:row.profile_id,revision:row.revision,savedAt:row.updated_at,hash:JSON.stringify(row.snapshot)});
      close();bootProfile();
     };formEl.append(b);
    }
    return;
   }
   if(!profiles.items[p.id]||profiles.current!==p.id)throw Error('Le profil a changé. Relance la sauvegarde depuis le bon profil.');
   const old=read(stateKey(p.id),null);
   if(old?.revision&&old.auth?.user?.id!==auth.user?.id)throw Error('Cette sauvegarde est déjà liée à une autre adresse. Aucune donnée remplacée.');
   const cloud=old?.cloud||crypto.randomUUID();
   const person=profiles.items[p.id], payload=core.snapshot(person);
   const row=await client.write(cloud,person,old?.revision,auth.access_token);
   put(stateKey(p.id),{auth,cloud,revision:row.revision,savedAt:row.updated_at,hash:JSON.stringify(payload)});
   dialogMessage('Sauvegarde activée. Ton profil Démo a été copié.');updateStatus();
  }catch(e){if(e.status===400||e.status===401)stop();dialogMessage(msg(e));}finally{busy=false;}
 }
 function arm(){clearInterval(poll);if(read(pendingKey,null))poll=setInterval(resume,3000);}
 async function sync(id){
  const state=read(stateKey(id),null), person=profiles.items[id];if(!state?.revision||!person||!navigator.onLine||busy||state.conflict)return;
  busy=true;
  try{
   const payload=core.snapshot(person), hash=JSON.stringify(payload);
   if(hash===state.hash)return;
   if(!state.auth.expires_at||state.auth.expires_at<Math.floor(Date.now()/1000)+60){
    state.auth=await client.refresh(state.auth);put(stateKey(id),state);
   }
   const row=await client.write(state.cloud,person,state.revision,state.auth.access_token);
   put(stateKey(id),{...state,hash,revision:row.revision,savedAt:row.updated_at,problem:null});
  }catch(e){put(stateKey(id),{...state,problem:e.status===401?'Reconnecte-toi pour reprendre la sauvegarde.':msg(e),conflict:e.status===409||/plus récente/.test(e.message)});}
  finally{busy=false;updateStatus();}
 }
 function queue(){const id=profiles.current;clearTimeout(upload);upload=setTimeout(()=>sync(id),2500);}
 function prompt(){
  const id=profiles.current, p=current();if(!id||!p||d.active||page!=='home'||document.body.dataset.page!=='home'||document.querySelector('dialog[open]')||read(stateKey(id),null)?.revision||read(deferred,{})[id]>Date.now())return;
  if(d.birthDate && new Date(d.birthDate+'T00:00:00')>new Date(new Date().setFullYear(new Date().getFullYear()-18)))return;
  window.StrideBackupPreview?.dismiss();form('enable',true);
 }
 window.StrideBackupPilot={form,queue,prompt,profileField(){
  const state=read(stateKey(profiles.current),null);
  const label=state?.auth?.user?.email;
  return '<p data-cloud-state>'+esc(state?.revision?'Sauvegarde activée':'Sauvegarde non activée')+'</p>'+
   '<label>E-mail de sauvegarde<input id="strideBackupProfileEmail" type="email" autocomplete="email" maxlength="254" value="'+esc(label||'')+'"></label>'+
   '<p>Pour récupérer ce profil, ses séances et sa progression.</p><button type="button" onclick="StrideBackupPilot.enableFromProfile()">'+(state?.revision?'Confirmer à nouveau l’e-mail':'Activer la sauvegarde')+'</button>';
 },enableFromProfile(){
  const email=document.getElementById('strideBackupProfileEmail')?.value||'';
  form('enable');modal().querySelector('[name=email]').value=email;
 }};
 addEventListener('focus',()=>{resume();queue()});addEventListener('online',queue);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){resume();queue();}});
 window.StrideBackupPreview?.dismiss();
 arm();
})();

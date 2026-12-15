(async()=>{
'use strict';
 const el=document.getElementById('backup-return'), fallback=document.getElementById('backup-return-fallback');
 const u=new URL(location.href),state=u.searchParams.get('s'),code=u.searchParams.get('code'),popup=u.searchParams.get('popup')==='1';
 history.replaceState(null,'',u.pathname);
 if(!state||!code){el.textContent='Ce lien est invalide ou a expiré. Retourne dans STRIDE Démo pour en demander un nouveau.';fallback.hidden=false;return;}
 const client=window.StrideBackupCore.client({base:'https://oukcdxjjwanfdzjertqv.supabase.co',key:'sb_publishable_3tmS3i-EhZZx301ahLRLuQ_VoFO8KY3'});
 try{
  if(!await client.deliver(state,code)){el.textContent='Ce lien a déjà été utilisé ou a expiré. Retourne dans STRIDE Démo.';fallback.hidden=false;return;}
  el.textContent='Adresse confirmée. Retour à STRIDE Démo…';
  let sameTab=false;
  try{const p=JSON.parse(sessionStorage.getItem('stride-demo-google-pending-v1')||'null');sameTab=p?.state===state&&p.expires>Date.now();}catch{}
  if(sameTab){location.replace('./');return;}
  if(popup)window.close();
  // Some browser/app containers prevent script-closing or do not share tab storage.
  setTimeout(()=>{if(!window.closed){el.textContent='Adresse confirmée.';fallback.hidden=false;}},450);
 }catch{
  el.textContent='Confirmation indisponible. Retourne dans STRIDE Démo et demande un nouveau lien.';
  fallback.hidden=false;
 }
})();

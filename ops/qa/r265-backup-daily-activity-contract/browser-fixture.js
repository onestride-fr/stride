/* QA browser fixture only: appended in a test to the actual local backup dialog. */
(function(){
 const statusText=r=>({ 'no-change':'Ce fichier ne déclare aucun changement d’activité.','unknown-local':'Réglage local d’une autre version conservé.','confirm':'Vérifie puis applique au profil actif.' })[r.kind];
 window.mountActivityFixture=function(dlg,codec,adapter){
  if(dlg.querySelector('[data-qa-field]'))return;
  const pane=document.createElement('section');pane.dataset.qaField='';
  pane.innerHTML='<h3>Recette locale, activité quotidienne</h3><button type="button" data-qa-export>Exporter uniquement l’activité</button><label><input type="checkbox" data-qa-clear> Déclarer un retrait volontaire</label><input type="file" hidden data-qa-input accept=".json,application/json"><button type="button" data-qa-import>Lire le fichier activité</button><button type="button" data-qa-apply disabled>Appliquer au profil actif</button><button type="button" data-qa-cancel>Annuler la restauration activité</button><p data-qa-status role="status"></p>';
  dlg.prepend(pane);
  const q=s=>pane.querySelector(s),set=s=>q('[data-qa-status]').textContent=s,raw=()=>localStorage.getItem(profileKey);
  const apply=q('[data-qa-apply]'),input=q('[data-qa-input]');
  let ticket=null;
  function reset(){ticket=null;apply.disabled=true;}
  q('[data-qa-cancel]').onclick=()=>{reset();set('Restauration annulée. Aucun changement.');};
  q('[data-qa-export]').onclick=async()=>{
   try{
    const before=raw(),owner=profiles.current;
    const file=await adapter.encodeField(d,{explicitClear:q('[data-qa-clear]').checked});
    if(owner!==profiles.current||raw()!==before)throw Error('Profil changé. Aucun fichier créé.');
    const url=URL.createObjectURL(new Blob([JSON.stringify(file)],{type:'application/json'}));
    try{const a=document.createElement('a');a.href=url;a.download='onestride-activite-qa.json';a.click();}
    finally{setTimeout(()=>URL.revokeObjectURL(url),2000);}
   }catch(e){set(e.message);}
  };
  q('[data-qa-import]').onclick=()=>input.click();
  input.onchange=async()=>{
   reset();
   const f=input.files?.[0];if(!f)return;
   set('Lecture du fichier…');
   const owner=profiles.current,expected=raw();
   try{
    const op=await adapter.readField(JSON.parse(await f.text())),actual=raw(),current=JSON.parse(actual);
    if(!adapter.sameOwner({owner,expected,actual,actualOwner:current?.current})||d.active){set('Profil ou séance modifié. Rien restauré.');return;}
    const p=adapter.plan(current.items[owner].data,op);
    set(statusText(p));
    if(p.kind==='confirm'){ticket={owner,expected,op};apply.disabled=false;}
   }catch(e){set('Fichier non restauré. '+e.message);}
   finally{input.value='';}
  };
  apply.onclick=()=>{
   const t=ticket;reset();if(!t)return;
   try{
    const actual=raw(),current=JSON.parse(actual);
    if(!adapter.sameOwner({...t,actual,actualOwner:current?.current})||profiles.current!==t.owner||d.active){set('Une autre modification a été observée. Aucun réglage écrasé.');return;}
    const item=current.items[t.owner],p=adapter.plan(item.data,t.op);
    if(p.kind!=='confirm'){set(statusText(p));return;}
    const next={...current,items:{...current.items,[t.owner]:{...item,data:p.data}}};
    localStorage.setItem(profileKey,JSON.stringify(next));profiles=next;d=p.data;
    set('Réglage appliqué au profil actif uniquement.');
   }catch{set('Stockage indisponible. Aucun réglage écrit.');}
  };
 };
})();

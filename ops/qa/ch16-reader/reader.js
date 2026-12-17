'use strict';
const el=id=>document.getElementById(id);
let token,reviewed;
const reasons={JOURNAL_DIVERGED:'Le Journal hérité a changé. Comparer les séances avant toute reprise.',OWNER_DIVERGED:'Autre profil ou bibliothèque modifié. Résolution séparée requise.',LIBRARY_DIVERGED:'Bibliothèque externe modifiée. Résolution séparée requise.',CONFLICT:'Séance modifiée dans un autre onglet. Relire avant de décider.',STALE_JS:'Version obsolète. Recharger cette page.',LEGACY_CONFLICT:'Écriture ancienne détectée. Comparer les copies avant de poursuivre.',QuotaExceededError:'Écriture refusée. Version précédente conservée.',ConstraintError:'Transaction annulée. Relire la dernière révision.'};
async function refresh(){
 const {h,f}=await QA.read();
 const seen=QA.readLegacy(),current=f?.build===BUILD;
 token=QA.ticket({h,f},BUILD,seen);
 const conflict=h&&!QA.equal(h.accepted,seen);
 el('status').textContent='Version '+BUILD+' · Techniques '+(current&&f.enabled?'actives en recette':'désactivées')+' · Révision '+(h?.rev||0);
 el('message').textContent=!current?reasons.STALE_JS:conflict?reasons.LEGACY_CONFLICT:'';
 el('import').disabled=!current||!!h;
 el('keep').disabled=!current||!conflict||!QA.equal(reviewed,seen);
 const d=h&&QA.data(h);
 el('active').textContent=JSON.stringify(d?.active??'Aucune séance',null,2);
 el('journal').textContent=JSON.stringify(d?.history||[],null,2);
 for(const cmd of ['B1','RESET','EXTRA','CLOSE'])el(cmd).disabled=!current||!!conflict||!d?.active||(cmd==='B1'&&!f.enabled);
 el('backup').disabled=!h;
}
function bind(id,fn){
 el(id).onclick=async()=>{
  try{await fn();await refresh()}
  catch(e){el('message').textContent=reasons[e.message]||reasons[e.name]||'Opération refusée · '+e.message}
 };
}
bind('refresh',()=>{});
bind('import',()=>QA.importOnce(BUILD));
for(const id of ['B1','RESET','EXTRA','CLOSE','keep'])bind(id,()=>QA.commit(token,id==='keep'?'KEEP':id));
bind('inspect',async()=>{
 const {h}=await QA.read();
 reviewed=QA.readLegacy();
 el('legacy').textContent=JSON.stringify({original:h?.raw,current:reviewed},null,2);
});
bind('backup',async()=>{
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([await QA.backup()],{type:'application/json'}));
 a.download='ch16-qa.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
});
window.addEventListener('storage',()=>{reviewed=undefined;el('keep').disabled=true;el('message').textContent=reasons.LEGACY_CONFLICT});
navigator.serviceWorker.addEventListener('controllerchange',()=>{el('message').textContent=reasons.STALE_JS});
navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(()=>{});
refresh().catch(e=>{el('message').textContent='Lecture indisponible · '+e.name});

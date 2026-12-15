import {mergeImageReviews,syncImageReviews} from '../exercise-images/review-sync.js?v=1.84';
import {bindReviewGestures} from '../exercise-images/review-gestures.js?v=1.86';

export const STORAGE_KEY='stride-lab-silhouette-reviews-v1';
const OWNER=STORAGE_KEY+':paired-owner',TOKEN='stride-animation-lab-private-token';
const reviewShape=/^[a-z]+-[hf]:silhouette:r[1-9][0-9]{0,5}$/;
const onlySilhouettes=rows=>Object.fromEntries(Object.entries(rows||{}).filter(([k])=>reviewShape.test(k)));
const labels={ok:'Validé',bad:'Incorrect',fix:'À reprendre',ready:'À vérifier'};
const symbols={ok:'✓',bad:'✕',fix:'✎',ready:''};
const controls=['bad','fix','ok'];
const category={ok:'Validées',fix:'À reprendre',bad:'Refusées',ready:'À vérifier'};
const style=`
body:has(#labSilhouettes:not([hidden]) .zone-review-deck){box-sizing:border-box;padding:calc(6px + env(safe-area-inset-top)) max(8px,env(safe-area-inset-right)) calc(7px + env(safe-area-inset-bottom)) max(8px,env(safe-area-inset-left))}
body:has(#labSilhouettes:not([hidden]) .zone-review-deck)>.top{margin:0 0 5px}
body:has(#labSilhouettes:not([hidden]) .zone-review-deck)>.top h1{font-size:clamp(16px,5vw,22px);margin:0}
body:has(#labSilhouettes:not([hidden]) .zone-review-deck)>.top :is(.tag,#animationVersion,small[aria-hidden]),body:has(#labSilhouettes:not([hidden]) .zone-review-deck) :is(#labInstallHelp,body>.foot){display:none}
body:has(#labSilhouettes:not([hidden]) .zone-review-deck)>.top #refresh{min-height:36px;padding:5px 12px}
body:has(#labSilhouettes:not([hidden]) .zone-review-deck) .lab-module-tabs{grid-template-columns:repeat(4,minmax(0,1fr));gap:3px;margin:0;padding:3px}
body:has(#labSilhouettes:not([hidden]) .zone-review-deck) .lab-module-tab{min-height:36px;font-size:clamp(.65rem,2.7vw,.85rem);line-height:1.04;padding:3px 1px}
#labSilhouettes:not([hidden]){margin:5px 0 0;padding:6px;min-width:0}
#labSilhouettes .zone-review-deck{display:grid;gap:6px;max-width:560px;margin:auto;min-width:0}
#labSilhouettes .zone-review-deck p,#labSilhouettes .zone-review-deck h2,#labSilhouettes .zone-review-deck h3{margin:0}
#labSilhouettes .zone-review-head{display:flex;align-items:center;justify-content:space-between;gap:6px}
#labSilhouettes .zone-review-head h2{margin-right:auto;font-size:clamp(1rem,5vw,1.3rem)}
#labSilhouettes .zone-review-cardTitle{font-size:clamp(.8rem,4vw,1rem);min-width:0}
#labSilhouettes .zone-review-actions,#labSilhouettes .zone-review-nav{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px}
#labSilhouettes .zone-review-nav{grid-template-columns:repeat(2,minmax(0,1fr))}
#labSilhouettes .zone-review-deck button{padding:3px;min-height:38px;min-width:0;font-size:clamp(.66rem,3.3vw,.89rem)}
#labSilhouettes .zone-review-index{white-space:nowrap;font-variant-numeric:tabular-nums}
#labSilhouettes .zone-review-stats{font-size:clamp(.65rem,3.1vw,.8rem);min-height:18px}
#labSilhouettes .zone-review-counts{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px}
#labSilhouettes .zone-review-counts button{display:grid;align-content:center;line-height:1.04;font-size:clamp(.61rem,2.7vw,.82rem)}
#labSilhouettes .zone-review-counts button[aria-pressed=true]{color:var(--zone-vote,#c4f9d8);border-color:currentColor;background:var(--zone-tint,#233d33)}
#labSilhouettes .zone-review-cardHead{display:flex;align-items:center;justify-content:space-between;gap:4px}
#labSilhouettes .zone-review-cardState{background:var(--zone-tint,#253b34);color:var(--zone-vote,#d2e6dd);padding:3px 6px;border-radius:99px;white-space:nowrap;font-size:.73rem}
#labSilhouettes .zone-filter-strip{display:flex;align-items:center;justify-content:space-between;gap:4px;font-size:.75rem}
#labSilhouettes .zone-filter-strip[hidden]{display:none}
#labSilhouettes .zone-filter-strip button{min-height:28px;padding:2px 6px}
#labSilhouettes .zone-review-stage{overflow:hidden;isolation:isolate;border-radius:12px}
#labSilhouettes .zone-review-frame{position:relative;touch-action:none;transform:translate3d(var(--gesture-x,0px),var(--gesture-y,0px),0) rotate(var(--gesture-z,0deg));transition:transform 155ms ease-out}
#labSilhouettes .zone-review-frame.dragging{transition:none}
#labSilhouettes .zone-review-frame.flying{transition:transform 225ms cubic-bezier(.16,.76,.35,1)}
#labSilhouettes .zone-lab-pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;max-width:380px;margin:2px auto;text-align:center}
#labSilhouettes .zone-lab-pair figure{margin:0;min-width:0}
#labSilhouettes .zone-lab-pair svg{display:block;width:auto;max-width:100%;height:min(33dvh,290px);aspect-ratio:205/500;margin-inline:auto;overflow:hidden;pointer-events:none}
#labSilhouettes .zone-lab-pair figcaption{font-size:clamp(.65rem,3.4vw,.83rem)}
#labSilhouettes .zone-review-feedback{display:flex;align-items:center;justify-content:space-between;min-height:38px;gap:4px;font-size:clamp(.65rem,3.2vw,.82rem)}
#labSilhouettes .zone-review-feedback[hidden]{visibility:hidden;pointer-events:none}
#labSilhouettes [data-action=ok]{--zone-vote:#a1efb7;--zone-tint:#1d3b2a}
#labSilhouettes [data-action=bad]{--zone-vote:#ffacb4;--zone-tint:#47232c}
#labSilhouettes [data-action=fix]{--zone-vote:#fbd88a;--zone-tint:#493718}
#labSilhouettes .zone-review-actions button:is([aria-pressed=true],[data-preview=true]),#labSilhouettes .zone-review-feedback[data-action],#labSilhouettes .img-review-gesture-cue{color:var(--zone-vote);background:var(--zone-tint);border-color:var(--zone-vote)}
#labSilhouettes .zone-review-actions button[data-confirming=true]{background:var(--zone-vote);color:#15231d}
#labSilhouettes .img-review-gesture-cue:not([hidden]){display:block;position:absolute;z-index:2;inset:5px auto auto 50%;transform:translateX(-50%);white-space:nowrap;border:1px solid;padding:4px 8px;border-radius:8px;pointer-events:none}
#labSilhouettes .zone-review-deck details{font-size:.77rem}
#labSilhouettes .zone-review-deck details select{width:100%;max-width:100%}
#labSilhouettes dialog{box-sizing:border-box;max-width:calc(100vw - 24px);width:340px}
#labSilhouettes dialog textarea{box-sizing:border-box;width:100%;min-height:5rem}
@media (max-height:600px){#labSilhouettes .zone-lab-pair svg{height:min(29dvh,210px)}}
@media (prefers-reduced-motion:reduce){#labSilhouettes .zone-review-frame{transition:none!important}}
`;

export function mountSilhouetteReview(panel,{roster,ready,art}){
 const css=document.createElement('style');css.textContent=style;panel.replaceChildren(css);
 let reviews={},undo=null,done=false,syncTimer=0,syncing=false,syncAgain=false,firstSync=true,filter='';
 const dirty=new Set();
 try{const x=JSON.parse(localStorage.getItem(STORAGE_KEY)||'{}');if(x&&typeof x==='object'&&!Array.isArray(x))reviews=onlySilhouettes(x)}catch{}
 const key=id=>id+':silhouette:r'+(ready[id]?.reviewRevision??1);
 const state=id=>Object.hasOwn(labels,reviews[key(id)]?.status)?reviews[key(id)].status:'ready';
 const deck=document.createElement('div');deck.className='zone-review-deck';panel.append(deck);
 deck.innerHTML=`
 <div class="zone-review-head"><h2>Silhouettes</h2><strong class="zone-review-index" data-zone-position role="status"></strong><button type="button" data-zone-open-sync>Synchro</button></div>
 <p data-zone-status class="muted zone-review-stats" aria-live="polite"></p>
 <div data-zone-count class="zone-review-counts" aria-label="Filtrer par décision">${Object.entries(category).map(([k,label])=>'<button type="button" data-zone-filter="'+k+'" data-action="'+k+'" aria-pressed="false"><strong>0</strong><span>'+label+'</span></button>').join('')}</div>
 <div class="zone-filter-strip" hidden><span data-zone-filter-label></span><button type="button" data-zone-show-all>Toutes les silhouettes</button></div>
 <div class="zone-review-cardHead"><h3 data-zone-name class="zone-review-cardTitle"></h3><span data-zone-card-state class="zone-review-cardState"></span></div>
 <div data-zone-views class="zone-review-stage"></div>
 <div class="zone-review-actions">${controls.map(k=>'<button type="button" data-action="'+k+'">'+symbols[k]+' '+labels[k]+'</button>').join('')}</div>
 <div class="zone-review-nav"><button type="button" data-zone-step="-1">← Précédent</button><button type="button" data-zone-step="1">Suivant →</button></div>
 <div class="zone-review-feedback" hidden><span data-zone-feedback role="status"></span><button type="button" data-zone-undo>Annuler</button></div>
 <p class="muted zone-review-stats">Valide le rendu, pas l’anatomie. Droite ✓ · Gauche ✕ · Bas ✎</p>
 <details><summary>Aller à un avatar</summary><label>Avatar<select id="lab-zone-avatar"></select></label></details>
 <dialog data-zone-sync-dialog class="img-fix-dialog"><form method="dialog" class="zone-review-head"><h3>Synchro des silhouettes</h3><button value="close">Fermer</button></form><p class="muted" data-zone-sync-status role="status">Avis enregistrés sur cet appareil.</p><div class="zone-review-nav"><button type="button" data-zone-sync>Synchroniser mes avis</button><button type="button" data-zone-export>Exporter mes avis</button></div></dialog>
 <dialog data-zone-comment class="img-fix-dialog"><form><h3>À reprendre</h3><label>Qu’est-ce qui ne va pas ?<textarea aria-label="Commentaire" required maxlength="1600" placeholder="Ex. Les couleurs ressortent mal."></textarea></label><div class="zone-review-nav"><button type="button" data-zone-cancel>Annuler</button><button type="submit" class="primary">Enregistrer</button></div></form></dialog>`;
 const q=x=>deck.querySelector(x),select=q('#lab-zone-avatar'),comment=q('[data-zone-comment]'),views=q('[data-zone-views]'),feedback=q('.zone-review-feedback');
 const actions=[...deck.querySelectorAll('.zone-review-actions button')],prev=q('[data-zone-step="-1"]'),next=q('[data-zone-step="1"]');
 const available=roster.filter(([id])=>ready[id]).length;
 for(const [id,label] of roster)select.add(new Option(label,id));
 select.value=roster.find(([id])=>ready[id]&&state(id)==='ready')?.[0]??roster[0][0];
 let nav=0;
 const index=id=>roster.findIndex(([a])=>id===a);
 const rows=()=>filter?roster.filter(([id])=>ready[id]&&state(id)===filter):roster;
 function choose(id){done=!id;if(id)select.value=id;nav++;draw();}
 function changeFilter(status){filter=status;choose(rows()[0]?.[0]);}
 for(const button of deck.querySelectorAll('[data-zone-filter]'))button.onclick=()=>changeFilter(filter===button.dataset.zoneFilter?'':button.dataset.zoneFilter);
 q('[data-zone-show-all]').onclick=()=>changeFilter('');
 select.onchange=()=>{if(filter&&state(select.value)!==filter)filter='';choose(select.value);};
 prev.onclick=()=>{const list=rows(),i=list.findIndex(([id])=>id===select.value);choose((done?list.at(-1):list[Math.max(0,i-1)])?.[0]);};
 next.onclick=()=>{const list=rows(),i=list.findIndex(([id])=>id===select.value);choose((done?list[0]:list[i+1])?.[0]);};
 function save(id,status,note){
  const k=key(id);
  const updated={...reviews,[k]:{status,note:note.trim(),at:new Date(Math.max(Date.now(),(Date.parse(reviews[k]?.at)||0)+1)).toISOString()}};
  try{localStorage.setItem(STORAGE_KEY,JSON.stringify(updated));reviews=updated;dirty.add(k);queueSync();return true}
  catch{feedback.hidden=false;q('[data-zone-feedback]').textContent='Avis non enregistré sur cet appareil.';return false}
 }
 function vote(id,status,note){
  const earlier=reviews[key(id)];
  if(!save(id,status,note??earlier?.note??''))return;
  undo={id,earlier};feedback.hidden=false;feedback.dataset.action=status;
  q('[data-zone-feedback]').textContent=symbols[status]+' '+labels[status]+' · '+roster.find(x=>x[0]===id)[1];
  choose(rows().find(([a])=>index(a)>index(id))?.[0]);
 }
 q('[data-zone-undo]').onclick=()=>{
  if(!undo)return;
  const {id,earlier}=undo;
  if(!save(id,earlier?.status||'ready',earlier?.note||''))return;
  undo=null;feedback.hidden=true;delete feedback.dataset.action;
  if(filter&&state(id)!==filter)filter='';choose(id);
 };
 const syncButton=q('[data-zone-sync]'),syncStatus=q('[data-zone-sync-status]');
 function queueSync(delay=500){clearTimeout(syncTimer);syncTimer=setTimeout(runSync,delay)}
 async function runSync(){
  if(syncing){syncAgain=true;return}
  syncing=true;syncButton.disabled=true;syncStatus.textContent='Synchronisation des avis silhouettes…';
  const snapshot=reviews,keys=new Set(dirty);
  let result;
  try{
   const getToken=()=>localStorage.getItem(TOKEN)||'';
   const token=getToken(),paired=/^[a-f0-9]{64}$/.test(token);
   const owner=paired?Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token))),b=>b.toString(16).padStart(2,'0')).join(''):'';
   const known=localStorage.getItem(OWNER);
   if(!paired){
    result={state:'unpaired',message:'Avis conservés ici · active la synchronisation privée dans le Lab.'};
   }else if((known&&owner!==known)||getToken()!==token){
    result={state:'denied',message:'Accès privé différent · tes avis restent ici.'};
   }else{
    result=await syncImageReviews(snapshot,firstSync?{}:{dirty:[...keys]});
    if(getToken()!==token)result={state:'denied',message:'Accès privé modifié · tes avis restent ici.'};
    else if(result.state==='synced'){
     const current=reviews,merged=mergeImageReviews(current,onlySilhouettes(result.reviews));
     localStorage.setItem(OWNER,owner);
     if(JSON.stringify(current)!==JSON.stringify(merged)){
      localStorage.setItem(STORAGE_KEY,JSON.stringify(merged));reviews=merged;
      // Do not tear down the face/dos card during a swipe or comment.
      updateCounts();
      const stateBadge=q('[data-zone-card-state]');
      if(!done&&ready[select.value]){stateBadge.textContent=labels[state(select.value)];stateBadge.dataset.action=state(select.value);}
      if(filter&&!comment.open&&!views.querySelector('.dragging,.flying')&&(done||state(select.value)!==filter))choose(rows()[0]?.[0]);
      for(const button of actions)button.setAttribute('aria-pressed',String(!done&&!button.disabled&&button.dataset.action===state(select.value)));
     }
     for(const key of keys)if(current[key]===snapshot[key])dirty.delete(key);
     firstSync=false;
    }
   }
  }catch{result={state:'offline',message:'Synchronisation indisponible · tes avis restent ici.'}}
  syncStatus.textContent=result.state==='synced'?'Avis silhouettes synchronisés ✓':result.message;
  syncButton.disabled=false;syncing=false;
  if(syncAgain){syncAgain=false;queueSync()}
 }
 syncButton.onclick=()=>queueSync(0);
 q('[data-zone-open-sync]').onclick=()=>{q('[data-zone-sync-dialog]').showModal();queueSync(0)};
 q('[data-zone-export]').onclick=()=>{
  const data={atelier:'silhouettes',version:1,reviews};
  const link=document.createElement('a');link.download='stride-avis-silhouettes.json';link.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000);
 };
 q('[data-zone-cancel]').onclick=()=>comment.close();
 function ask(id){
  const field=comment.querySelector('textarea');field.value=reviews[key(id)]?.note||'';
  comment.querySelector('form').onsubmit=e=>{e.preventDefault();const n=field.value.trim();if(!n){field.focus();return;}comment.close();vote(id,'fix',n)};
  comment.showModal();field.focus();
 }
 function updateCounts(){
  const counts={ok:0,fix:0,bad:0,ready:0};for(const [a] of roster)if(ready[a])counts[state(a)]++;
  for(const b of deck.querySelectorAll('[data-zone-filter]')){
   const kind=b.dataset.zoneFilter;
   b.querySelector('strong').textContent=counts[kind];
   b.setAttribute('aria-pressed',String(kind===filter));
   b.setAttribute('aria-label',category[kind]+' : '+counts[kind]);
  }
  return counts;
 }
 function draw(){
  const id=select.value,body=ready[id],status=body?state(id):'ready';
  const list=rows(),i=list.findIndex(([a])=>a===id);
  q('[data-zone-position]').textContent=done?(filter?(list.length?'Fin de la sélection':'0 / 0'):'Fin des '+roster.length):(i+1)+' / '+list.length;
  q('[data-zone-name]').textContent=done?'Fin de la liste':roster[select.selectedIndex][1];
  const badge=q('[data-zone-card-state]');
  badge.hidden=done;badge.textContent=body?labels[status]:'En préparation';badge.dataset.action=status;
  const strip=q('.zone-filter-strip');strip.hidden=!filter;q('[data-zone-filter-label]').textContent=category[filter]||'';
  const counts=updateCounts();
  q('[data-zone-status]').textContent=available+' / '+roster.length+' silhouettes disponibles'+(done?'':body?' · Exemple : vélo assis':' · En préparation');
  prev.disabled=!list.length||(!done&&i===0);
  next.disabled=!list.length;
  next.textContent=done?'Retour au début ↻':i===list.length-1?'Fin de la liste →':'Suivant →';
  views.replaceChildren();
  for(const a of actions){a.disabled=!body||done;a.setAttribute('aria-pressed',String(!done&&a.dataset.action===status));delete a.dataset.preview;delete a.dataset.confirming;}
  if(done||!body){
   const msg=document.createElement('p');msg.textContent=done?(filter?(list.length?'Tu as atteint la fin de cette sélection.':'Aucune silhouette dans cette catégorie.'):(counts.ready?counts.ready+' silhouette(s) disponible(s) restent à vérifier.':'Toutes les silhouettes disponibles ont été examinées.')):'Ce visuel n’est pas encore disponible.';views.append(msg);return;
  }
  const frame=document.createElement('div');frame.className='zone-review-frame';frame.tabIndex=0;
  frame.setAttribute('role','group');frame.setAttribute('aria-label','Silhouette face et dos. Flèches : droite valide, gauche incorrect, bas à reprendre.');
  frame.innerHTML='<div class="zone-lab-pair"><figure>'+art(id,body,0)+'<figcaption>Face · Quadriceps</figcaption></figure><figure>'+art(id,body,1)+'<figcaption>Dos · Fessiers</figcaption></figure></div>';
  views.append(frame);
  const thisNav=nav;
  const play=bindReviewGestures(frame,{flip:()=>{},vote:kind=>{if(nav!==thisNav)return;kind==='fix'?ask(id):vote(id,kind)},preview:(kind,committed)=>{
   if(nav!==thisNav)return;
   for(const a of actions){a.dataset.preview=String(a.dataset.action===kind);a.dataset.confirming=String(a.dataset.action===kind&&committed);}
  }});
  for(const a of actions)a.onclick=()=>play(a.dataset.action);
 }
 draw();
 return {open(selection={}){
  if(['ok','bad','fix','ready'].includes(selection.filter))changeFilter(selection.filter);
 }};

}

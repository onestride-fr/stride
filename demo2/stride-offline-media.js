'use strict';
const strideMediaCacheName='stride-demo-illustrations-v7-1';
const strideOfflineAsset=url=>typeof url==='string'&&/^https:\/\/raw\.githubusercontent\.com\/MarvinNazari\/exercise-images\/2786aefa4b36a08faeca8114e0d1eb0af3ef6732\/images\/[a-z\d_./%-]+\.(?:webp|png|jpe?g)$/i.test(url);
let strideMediaSaving=false;
async function strideSaveIllustrations(button){
  if(strideMediaSaving)return;
  const status=button.parentElement.querySelector('[role="status"]');
  if(!('caches' in window)||!navigator.serviceWorker?.controller){status.textContent='Recharge l’app une fois en ligne avant de télécharger les illustrations.';return;}
  if(typeof STRIDE_MANNEQUIN_V7==='undefined'){status.textContent='Catalogue indisponible. Recharge la Démo en ligne.';return;}
  const selected=typeof strideApprovedCharacterArt==='function'?strideApprovedCharacterArt():null;
  const urls=[...new Set(Object.values(STRIDE_MANNEQUIN_V7).flatMap(x=>x.images.map(i=>i.url)).filter(strideOfflineAsset).concat((selected?.files?.map(file=>new URL(strideApprovedCharacterImageURL(selected,file),location.href).href)||Object.values(window.STRIDE_DEMO_EXERCISE_ATLAS||{}).map(v=>new URL('./exercise-art/viren-v1/'+v[0],location.href).href)))) ];
  if(!urls.length){status.textContent='Aucune illustration externe à télécharger.';return;}
  let done=0, failed=0, next=0;
  strideMediaSaving=true;button.disabled=true;
  const progress=()=>status.textContent=done+' / '+urls.length+' illustrations disponibles hors ligne…';
  progress();
  try{
    const cache=await caches.open(strideMediaCacheName);
    await Promise.all(Array.from({length:5},async()=>{while(next<urls.length){
      const url=urls[next++];
      try {
        if(!await cache.match(url)){
          const response=await fetch(url,{mode:'cors',credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(12000)});
          if(!response.ok||!response.headers.get('content-type')?.startsWith('image/'))throw Error('Illustration indisponible');
          await cache.put(url,response);
        }
        done++;
      }catch{failed++}
      progress();
    }}));
    status.textContent=failed?done+' / '+urls.length+' prêtes. Reviens en ligne et réessaie pour les '+failed+' restantes.':done+' illustrations enregistrées sur cet appareil.';
  }catch{status.textContent='Enregistrement impossible sur cet appareil.'}
  finally{strideMediaSaving=false;button.disabled=false}
}

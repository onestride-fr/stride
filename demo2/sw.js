const C='coach-demo2-v1.0.195-r248';const MEDIA='stride-demo-illustrations-v7-1'; const AVATARS='stride-demo-avatars-v1';
const pinnedImage=url=>url.origin==='https://raw.githubusercontent.com'&&!url.search&&/^\/MarvinNazari\/exercise-images\/2786aefa4b36a08faeca8114e0d1eb0af3ef6732\/images\/[a-z\d_./%-]+\.(?:webp|png|jpe?g)$/i.test(url.pathname);
const core=['./','./index.html','./stride-coach-force.js?v=3','./stride-coach-consolidation.js?v=1','./stride-coach-resistance-experience.js?v=1','./stride-coach-gym-intro.js?v=1','./stride-coach-safety.js?v=12','./stride-coach-weekdays.js?v=1','./stride-coach-aerobic.js?v=2','./onestride-journal-swipe.js?v=3','./onestride-local-sharing.js?v=r176-safety','./avatars-validated.js?v=0.42.5','./avatar-amethyste-v1.js','./exercise-mannequins-v7.js','./stride-session-ui.js?v=atlas-native-4','./stride-session-ui.css?v=rest-layout-5','./stride-muscle-zone-data.js?v=2','./stride-muscle-zone-display.js?v=2','./stride-exercise-avatar-atlas.js?v=1.0.168-r221','./stride-exercise-avatar-approved-pair.js?v=lab-192287','./stride-exercise-avatar-approved-lab290.js?v=lab-192290','./stride-exercise-avatar-approved-azura.js?v=lab-192295-azura','./stride-gym-expansion.js?v=1.0.168-r221','./stride-offline-media.js?v=lab-192290','./stride-home-card.css?v=1.0.3','./stride-home-card-roster.js?v=1.0.3','./stride-home-card.js?v=1.0.3','./stride-gym-reports.js','./manifest.webmanifest','./release-history.json','./release-history.js','./release-history.css','./avatar-roster-v1.js?v=0.44.55','./avatar-roster-v1.css?v=0.44.55','./avatars-monochrome-themes.css?v=0.44.54','./theme-spectrolite.css?v=0.44.55'];
const optional=['./amethyste-aura-v2.webp','./stride-zone-art-v1/amber-f.webp','./stride-zone-art-v1/amber-h.webp','./stride-zone-art-v1/amethyst-f.webp','./stride-zone-art-v1/amethyst-h.webp','./stride-zone-art-v1/emerald-f.webp','./stride-zone-art-v1/emerald-h.webp','./stride-zone-art-v1/gold-f.webp','./stride-zone-art-v1/gold-h.webp','./stride-zone-art-v1/obsidian-f.webp','./stride-zone-art-v1/obsidian-h.webp','./stride-zone-art-v1/opal-f.webp','./stride-zone-art-v1/opal-h.webp','./stride-zone-art-v1/rose-f.webp','./stride-zone-art-v1/rose-h.webp','./stride-zone-art-v1/ruby-f.webp','./stride-zone-art-v1/ruby-h.webp','./stride-zone-art-v1/sapphire-f.webp','./stride-zone-art-v1/sapphire-h.webp','./stride-zone-art-v1/spectrolite-f.webp','./stride-zone-art-v1/spectrolite-h.webp','./onestride-demo-touch-r1.png','./onestride-demo-192-r1.png','./onestride-demo-512-r1.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(async c=>{
 await c.addAll(core);
 await Promise.allSettled(optional.map(url=>c.add(url)));
 await self.skipWaiting();
})));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('coach-demo2-')&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request,url=new URL(r.url);if(r.method!=='GET')return;
  if(url.origin===location.origin&&(url.pathname.startsWith(new URL('./exercise-art/viren-v1/emerald-',self.location).pathname)||url.pathname.startsWith(new URL('./exercise-art/lab-192287/',self.location).pathname)||url.pathname.startsWith(new URL('./exercise-art/lab-192290/',self.location).pathname)||url.pathname.startsWith(new URL('./exercise-art/lab-192295-azura/',self.location).pathname))&&url.pathname.endsWith('.webp')){
   e.respondWith(caches.open(MEDIA).then(async c=>{const saved=await c.match(r);if(saved)return saved;const response=await fetch(r);if(response.ok&&/^image\/webp(?:\s*;|$)/i.test(response.headers.get('Content-Type')||''))await c.put(r,response.clone()).catch(()=>{});return response;}));return;
  }
  if(url.origin===location.origin&&(url.pathname.startsWith(new URL('./avatar-pack/v1/',self.location).pathname)||url.pathname.startsWith(new URL('../home-card-art/v181/',self.location).pathname))){
   e.respondWith(caches.open(AVATARS).then(async c=>{
    const saved=await c.match(r);if(saved)return saved;
    const response=await fetch(r);if(response.ok)await c.put(r,response.clone()).catch(()=>{});
    return response;
   }).catch(()=>fetch(r)));return;
  }
  if(url.origin===location.origin){
   e.respondWith((async()=>{
    // A network stall must not trap an offline page or its already-installed shell.
    const cache=await caches.open(C).catch(()=>null);
    const local=cache&&(await cache.match(r)||(r.mode==='navigate'?await cache.match('./index.html'):null));
    if(!local)return fetch(r).catch(()=>Response.error());
    const controller=new AbortController();
    let deadline;
    try{
     return await Promise.race([
      fetch(r,{signal:controller.signal}).catch(()=>local),
      new Promise(resolve=>{deadline=setTimeout(()=>{resolve(local);controller.abort();},3000);})
     ]);
    }finally{clearTimeout(deadline);}
   })());return;
  }
  if(r.destination==='image'&&pinnedImage(url))e.respondWith(caches.open(MEDIA).then(c=>c.match(r)).catch(()=>null).then(match=>match||fetch(r)));
});

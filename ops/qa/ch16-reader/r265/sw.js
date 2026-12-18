importScripts('./store.js?v=__BUILD__');
const build=__BUILD__,cache='qa-reader-r265-'+build;
const entries=['./','./index.html','./frame.html?v=__BUILD__','./bridge.js?v=__BUILD__','./app.js?v=__BUILD__','./store.js?v=__BUILD__','./manifest.webmanifest',...__CORE__];
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(cache);
 await c.addAll(entries);
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 await QA.activate(build);
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);
 if(u.origin!==location.origin||r.method!=='GET')return;
 e.respondWith((async()=>{
  const c=await caches.open(cache);
  if(r.mode==='navigate'&&u.pathname==='/'){
   try{return await fetch(r)}catch{return await c.match('./')}
  }
  return (await c.match(r))||fetch(r);
 })());
});

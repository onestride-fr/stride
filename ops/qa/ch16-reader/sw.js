// The local QA server stamps an immutable build number into each shell.
importScripts('./store.js?v=__BUILD__');
const build=__BUILD__,cache='qa-transition-'+build;
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(cache);
 await c.addAll(['./','./store.js?v=__BUILD__','./reader.js?v=__BUILD__','./manifest.webmanifest']);
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 await QA.activate(build);
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(u.origin!==location.origin||e.request.method!=='GET')return;
 e.respondWith((async()=>{
  const c=await caches.open(cache);
  if(e.request.mode==='navigate'){
   try{return await fetch(e.request)}catch{return await c.match('./')}
  }
  return await c.match(e.request)||fetch(e.request);
 })());
});

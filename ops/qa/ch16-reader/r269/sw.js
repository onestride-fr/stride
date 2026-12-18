const cache='ch16-review-__BUILD__';
self.oninstall=e=>e.waitUntil((async()=>{
 const c=await caches.open(cache);
 await c.addAll(['./','./review.js?v=__BUILD__']);
 await self.skipWaiting();
})());
self.onactivate=e=>e.waitUntil(self.clients.claim());
self.onfetch=e=>{
 if(new URL(e.request.url).origin!==location.origin)return;
 e.respondWith((async()=>{
  const c=await caches.open(cache);
  if(e.request.mode==='navigate'){
   try{return await fetch(e.request)}catch{return await c.match('./')}
  }
  return (await c.match(e.request))||Response.error();
 })());
};

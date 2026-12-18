const cache='stride-demo-current-c1-hold-v1';
self.oninstall=e=>e.waitUntil((async()=>{
 const c=await caches.open(cache);
 await c.addAll(['./index.html','./review.js']);
 await self.skipWaiting();
})());
self.onactivate=e=>e.waitUntil(self.clients.claim());
self.onfetch=e=>{
 const url=new URL(e.request.url);
 e.respondWith((async()=>{
  if(url.origin!==location.origin||e.request.method!=='GET')return Response.error();
  const c=await caches.open(cache);
  if(e.request.mode==='navigate')return c.match('./index.html');
  if(url.pathname==='/review.js')return c.match('./review.js');
  return Response.error();
 })());
};

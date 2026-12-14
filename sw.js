const CACHE='xantia-digital-v26';
const CORE=['./','./index.html','./manifest.webmanifest','./icon.svg','./IMG_2739.jpeg','./Animación.mp4.MP4','./voice/voices.json','./voice/Jarvis-2026-12-13-19-02-%C2%ABHola-Pablo.-Todos-los-sistemas-del-vehi%CC%81culo-rev.mp3'];

self.addEventListener('install',event=>{
 event.waitUntil(
  caches.open(CACHE)
   .then(cache=>cache.addAll(CORE))
   .then(()=>self.skipWaiting())
 );
});

self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  const keys=await caches.keys();
  await Promise.all(keys.filter(key=>key.startsWith('xantia-digital-')&&key!==CACHE).map(key=>caches.delete(key)));
  await self.clients.claim();
  const clientsList=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  clientsList.forEach(client=>client.postMessage({type:'XANTIA_NEW_VERSION'}));
 })());
});

self.addEventListener('fetch',event=>{
 const request=event.request;
 if(request.method!=='GET')return;
 const url=new URL(request.url);
 if(url.origin!==self.location.origin)return;

 // Las páginas HTML siempre se validan con el servidor para evitar mostrar una versión vieja.
 if(request.mode==='navigate'||url.pathname.endsWith('/index.html')||url.pathname==='/'){
  event.respondWith((async()=>{
   try{
    const response=await fetch(request,{cache:'no-store'});
    if(response.ok){
     const cache=await caches.open(CACHE);
     await cache.put('./index.html',response.clone());
    }
    return response;
   }catch(error){
    return (await caches.match('./index.html'))||Response.error();
   }
  })());
  return;
 }

 event.respondWith((async()=>{
  const cached=await caches.match(request);
  if(cached)return cached;
  try{
   const response=await fetch(request);
   if(response.ok){
    const cache=await caches.open(CACHE);
    await cache.put(request,response.clone());
   }
   return response;
  }catch(error){
   return cached||Response.error();
  }
 })());
});

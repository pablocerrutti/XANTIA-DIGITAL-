const CACHE='xantia-digital-v39';
const CORE=['./','./index.html','./manifest.webmanifest','./icon.svg','./IMG_2739.jpeg','./Animación.mp4.MP4','./voice/voices.json','./voice/Jarvis-2026-12-13-19-02-%C2%ABHola-Pablo.-Todos-los-sistemas-del-vehi%CC%81culo-rev.mp3'];
const MAPBOX_ASSETS=['https://api.mapbox.com/mapbox-gl-js/v3.16.0/mapbox-gl.js','https://api.mapbox.com/mapbox-gl-js/v3.16.0/mapbox-gl.css'];

self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  await cache.addAll(CORE);
  // Mapbox GL JS/CSS se guardan si hay conexión durante la instalación.
  // Las teselas y rutas remotas no se fuerzan ni se declaran offline.
  await Promise.allSettled(MAPBOX_ASSETS.map(url=>cache.add(new Request(url,{mode:'cors'}))));
  await self.skipWaiting();
 })());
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
 if(url.origin!==self.location.origin){
  // Solo se cachea la biblioteca estática de Mapbox, no las teselas ni los servicios de rutas.
  if(url.hostname==='api.mapbox.com'&&url.pathname.startsWith('/mapbox-gl-js/')){
   event.respondWith((async()=>{
    const cache=await caches.open(CACHE),cached=await cache.match(request);
    if(cached){fetch(request).then(response=>{if(response.ok)cache.put(request,response.clone())}).catch(()=>{});return cached}
    try{const response=await fetch(request);if(response.ok)await cache.put(request,response.clone());return response}
    catch(error){return Response.error()}
   })());
  }
  return;
 }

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

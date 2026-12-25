// La entrada y la campaña funcionan también cuando no hay red.
const CACHE='mina-4.7.0';
const landscapes=["fuente/caverna.webp", "fuente/guardianes.webp", "fuente/olvidado/arte/abandono.webp", "fuente/olvidado/arte/aparejo.webp", "fuente/olvidado/arte/arboleda.webp", "fuente/olvidado/arte/aserradero.webp", "fuente/olvidado/arte/costas.webp", "fuente/olvidado/arte/crater.webp", "fuente/olvidado/arte/cumbres.webp", "fuente/olvidado/arte/elia.webp", "fuente/olvidado/arte/faro.webp", "fuente/olvidado/arte/goleta.webp", "fuente/olvidado/arte/hierro.webp", "fuente/olvidado/arte/ines.webp", "fuente/olvidado/arte/islas.webp", "fuente/olvidado/arte/marina.webp", "fuente/olvidado/arte/naufragio.webp", "fuente/olvidado/arte/refugio.webp", "fuente/olvidado/arte/retratos.webp", "fuente/olvidado/arte/ribera.webp", "fuente/olvidado/arte/ruinas.webp", "fuente/olvidado/arte/tomas.webp", "fuente/olvidado/arte/umbral.webp", "fuente/panorama.webp", "fuente/tren/arte/aurora.webp", "fuente/tren/arte/cobre.webp", "fuente/tren/arte/jardin.webp", "fuente/valle/arte/camara.webp", "fuente/valle/arte/ruina.webp", "fuente/valle/arte/valle.webp"];
const CORE=[...new Set([...landscapes,'index.html','mina.html','valle.html','manifest.webmanifest','icon-192.png','icon-512.png',
 'fuente/valle/arte/ruina.webp','fuente/valle/arte/valle.webp',
 'fuente/tren/arte/cobre.webp','fuente/tren/arte/jardin.webp','fuente/tren/arte/aurora.webp'])];
const PREVIEW=['comparar.html','fuente/caverna.webp','fuente/mapa.webp','fuente/cielo.webp','fuente/panorama.webp',
 'fuente/web/tablero-cobre.png','fuente/web/tablero-mapa.png','fuente/web/tablero-cielo.png'];
const scope=self.registration.scope;
const known=new Set([...CORE,...PREVIEW]);
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  // Evita conservar el HTML anterior si el navegador aún lo tiene en su caché HTTP.
  await cache.addAll(CORE.map(key=>new Request(new URL(key,scope),{cache:'reload'})));
  await self.skipWaiting();
 })());
});
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  const old=(await caches.keys()).filter(name=>/^mina-\d/.test(name)&&name!==CACHE);
  await Promise.all(old.map(name=>caches.delete(name)));
  await self.clients.claim();
 })());
});
// La web de juego no necesita descargar las imágenes adicionales de la comparativa.
self.addEventListener('message',event=>{
 if(event.data!=='guardar-muestras')return;
 event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  const missing=[];
  for(const name of PREVIEW)if(!await cache.match(name))missing.push(name);
  if(missing.length)await cache.addAll(missing);
 })().catch(()=>{}));
});
self.addEventListener('fetch',event=>{
 const request=event.request;
 if(request.method!=='GET'||!request.url.startsWith(scope))return;
 const key=request.url.slice(scope.length).split('?')[0]||'index.html';
 if(!known.has(key))return;
 // Los paisajes se renuevan al instalar la versión y se reutilizan entre niveles.
 if(key.endsWith('.webp')&&CORE.includes(key)){
  event.respondWith(caches.match(key,{cacheName:CACHE}).then(hit=>hit||fetch(request)));
  return;
 }
 // La red sigue teniendo prioridad para que una actualización llegue al abrir.
 const fresh=fetch(request,{cache:'no-cache'}).then(response=>{
  if(!response.ok)throw Error('Sin conexión con el juego');
  return response;
 });
 event.waitUntil(fresh.then(async response=>{
  if(response.ok&&response.type==='basic'){
   const copy=response.clone();
   const cache=await caches.open(CACHE);
   await cache.put(key,copy);
  }
 }).catch(()=>{}));
 // Con cobertura pero sin respuesta se abre la copia guardada a los 4 segundos.
 const saved=async()=>(await caches.open(CACHE)).match(key);
 const late=new Promise(resolve=>setTimeout(resolve,4000)).then(saved);
 event.respondWith(Promise.race([fresh,late]).catch(saved).then(page=>page||fresh).catch(()=>Response.error()));
});

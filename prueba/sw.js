// Controla solo /prueba/. Ni el nombre de caché ni las claves de guardado
// coinciden con las de los niveles habituales.
const base=self.registration.scope,group='mb-olvidado-',version=group+'afece783c211';
const app=new URL('index.html',base).href;
const pictures=new Set(["../fuente/caverna.webp", "../fuente/guardianes.webp", "../fuente/olvidado/arte/abandono.webp", "../fuente/olvidado/arte/aparejo.webp", "../fuente/olvidado/arte/arboleda.webp", "../fuente/olvidado/arte/aserradero.webp", "../fuente/olvidado/arte/costas.webp", "../fuente/olvidado/arte/crater.webp", "../fuente/olvidado/arte/cumbres.webp", "../fuente/olvidado/arte/elia.webp", "../fuente/olvidado/arte/faro.webp", "../fuente/olvidado/arte/goleta.webp", "../fuente/olvidado/arte/hierro.webp", "../fuente/olvidado/arte/ines.webp", "../fuente/olvidado/arte/islas.webp", "../fuente/olvidado/arte/marina.webp", "../fuente/olvidado/arte/naufragio.webp", "../fuente/olvidado/arte/refugio.webp", "../fuente/olvidado/arte/retratos.webp", "../fuente/olvidado/arte/ribera.webp", "../fuente/olvidado/arte/ruinas.webp", "../fuente/olvidado/arte/tomas.webp", "../fuente/olvidado/arte/umbral.webp", "../fuente/panorama.webp", "../fuente/tren/arte/aurora.webp", "../fuente/tren/arte/cobre.webp", "../fuente/tren/arte/jardin.webp", "../fuente/valle/arte/camara.webp", "../fuente/valle/arte/ruina.webp", "../fuente/valle/arte/valle.webp"].map(path=>new URL(path,base).href));
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(version);
 await c.addAll([app,...pictures].map(path=>new Request(path,{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 const old=(await caches.keys()).filter(name=>name.startsWith(group)&&name!==version);
 await Promise.all(old.map(name=>caches.delete(name)));
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
 const req=e.request;if(req.method!=='GET')return;
 const path=req.url.split('?')[0];
 if(pictures.has(req.url)){
  e.respondWith(caches.match(req.url,{cacheName:version}).then(r=>r||fetch(req)));return;
 }
 if(req.mode==='navigate'&&(path===base||path===app)){
  // Con cobertura pero sin respuesta se abre la copia guardada a los 4 segundos.
  const fresh=fetch(req,{cache:'no-cache'}).then(r=>r.ok?r:Promise.reject());
  const saved=()=>caches.match(app,{cacheName:version});
  const late=new Promise(resolve=>setTimeout(resolve,4000)).then(saved);
  e.respondWith(Promise.race([fresh,late]).catch(saved).then(page=>page||fresh).catch(()=>Response.error()));
 }
});

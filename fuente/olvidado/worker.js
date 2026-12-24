// Controla solo /prueba/. Ni el nombre de caché ni las claves de guardado
// coinciden con las de los niveles habituales.
const base=self.registration.scope,group='mb-olvidado-',version=group+'__BUILD__';
const app=new URL('index.html',base).href;
const pictures=new Set(/*ASSETS*/.map(path=>new URL(path,base).href));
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

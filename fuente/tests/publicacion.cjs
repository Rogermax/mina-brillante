// Prueba local con el mismo prefijo que Pages. VERSION_ANTERIOR puede apuntar a las webs 2.6, 3.7 o 3.8 exportadas.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const app=path.resolve(__dirname,'../..');
let serving=process.env.VERSION_ANTERIOR||app,previousWorker=false;
const content={'index.html':'text/html','mina.html':'text/html','valle.html':'text/html','sw.js':'text/javascript',
 'fuente/tren/arte/cobre.webp':'image/webp','fuente/tren/arte/jardin.webp':'image/webp','fuente/tren/arte/aurora.webp':'image/webp',
 'icon-192.png':'image/png','icon-512.png':'image/png','manifest.webmanifest':'application/manifest+json'};
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost');
 const file=url.pathname.slice('/mina-brillante/'.length)||'index.html';
 if(!url.pathname.startsWith('/mina-brillante/')||!Object.hasOwn(content,file)||!fs.existsSync(path.join(serving,file))){
  res.writeHead(404);res.end();return;
 }
 res.setHeader('content-type',content[file]);
 res.setHeader('cache-control','public, max-age=600');
 res.end(fs.readFileSync(path.join(file==='sw.js'&&previousWorker?process.env.VERSION_ANTERIOR:serving,file)));
});
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const root=`http://127.0.0.1:${server.address().port}/mina-brillante/`;
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const c=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  const p=await c.newPage(),errors=[];
  p.setDefaultTimeout(7500);
  p.on('pageerror',e=>errors.push(e.message));
  // Intercepta la hoja de compartir y el portapapeles. No se envían mensajes.
  await p.addInitScript(()=>{
   Object.defineProperty(navigator,'share',{value:async obj=>{window.shared=obj}});
   Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{window.copied=text}}});
  });
  const click=sel=>p.locator(sel).first().tap();
  const shot=async n=>{if(process.env.CAPTURAS)await p.screenshot({path:path.join(process.env.CAPTURAS,n+'.png')})};
  const old=()=>p.evaluate(()=>localStorage.getItem('mina-brillante-v1'));
  const checkCache=async()=>{
   const state=await p.evaluate(async()=>{
    for(let i=0;i<80;i++){
     const keys=await caches.keys(),reg=await navigator.serviceWorker.getRegistration();
     if(keys.includes('mina-3.9')&&!keys.some(k=>['mina-2.6','mina-3.7','mina-3.8'].includes(k))&&
       reg.active?.state==='activated'&&reg.active===navigator.serviceWorker.controller){
      const cache=await caches.open('mina-3.9'),html=await cache.match('index.html');
      if(await cache.match('fuente/tren/arte/cobre.webp')&&await cache.match('valle.html')&&(await html?.text())?.includes('window.MINA_WEB="3.9"'))return 'ready';
     }
     await new Promise(resolve=>setTimeout(resolve,65));
    }
    return (await caches.keys()).join(',');
   });
   assert.equal(state,'ready','La caché de 3.9 debe contener la campaña y sus paisajes');
  };
  const checkApp=async()=>{
   await p.waitForFunction(()=>window.MINA_WEB==='3.9');
   assert.match(await p.locator('#playCurrent').innerText(),/Jugar el nivel 41/);
   assert.equal(await p.locator('.node.cur').getAttribute('data-l'),'41');
   const current=await p.evaluate(()=>window.__ev('S'));
   for(const [key,v] of Object.entries(fixture))assert.deepEqual(current[key],v,key);
  };
  await p.goto(root);
  await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
  const fixture={lvl:41,stars:{1:3,2:2,40:1},coins:1837,pe:84,peTotal:150,seen:true,
   tree:['guante1','vida1','oro1'],inv:{guante:2,pico:4,iman:3},bo:{dyn:7,bomb:2,star:5},
   name:'Partida local de prueba',sound:false,pets:{topo:true},pet:'topo',lives:6};
  const version=await p.evaluate(()=>window.MINA_WEB);
  if(serving!==app&&['3.7','3.8'].includes(version)){
   if(version==='3.8')fixture.tren={built:6,wins:4,brain:3,trips:0,path:[],colors:[0,1],paint:1};
   // Las obras del valle y el ferrocarril de una partida anterior conservan sus ventajas.
   const before=await p.evaluate(state=>{
    localStorage.setItem('mina-brillante-v1',JSON.stringify(state));
    V.dig(s,2);V.win(s,0);V.build(s,0);V.dig(s,1);V.dig(s,6);V.win(s,1);V.build(s,1);
    V.dig(s,3);V.dig(s,8);V.win(s,2);V.build(s,2);V.dig(s,7);V.color(s,'aurora');save();
    return {valley:localStorage.getItem(KEY),campaign:localStorage.getItem('mina-brillante-v1')};
   },fixture);
   assert.equal(await p.locator('#railNav').count(),version==='3.8'?1:0);
   // Llega la portada, pero el teléfono pierde cobertura antes de completar el paquete.
   previousWorker=true;serving=app;await p.reload();
   await checkApp();
   await c.setOffline(true);await click('#goValley');
   await p.waitForSelector('#ov:visible .baseRoom h2');
   assert.match(await p.locator('#sheet').innerText(),/Falta descargar el valle/);
   assert.equal(await old(),before.campaign);
   await c.setOffline(false);previousWorker=false;await p.reload();
   await checkCache();
   await checkApp();
   assert.deepEqual(await p.evaluate(()=>window.__ev('villageState.built')),[0,1,2]);
   assert.equal(await p.evaluate(()=>window.__ev('passOpts(3).village.pick')),1);
   await c.setOffline(true);
   await click('#goValley');await p.waitForSelector('#railNav');
   assert.equal(await p.evaluate(()=>localStorage.getItem(KEY)),before.valley);
   assert.equal(await p.evaluate(()=>s.sky),'aurora');
   assert.match(await p.locator('.story').innerText(),/Ferrocarril del valle/i);
   await click('#railNav');await p.waitForSelector('#railScreen');
   await checkApp();
   const train=await p.evaluate(()=>window.__ev('S.tren'));
   assert.deepEqual(train,fixture.tren||{wins:0,brain:0,built:0,path:[],trips:0,colors:[0],paint:0});
   await click('[data-rail=close]');await click('#goValley');await p.waitForSelector('#railNav');
   assert.equal(await p.evaluate(()=>localStorage.getItem(KEY)),before.valley);
   assert.deepEqual(errors,[]);
   console.log('OK · Actualización de '+version+' a 3.9 con cortes de conexión, cielo, tren y nivel 41.');
   return;
  }
  if(serving!==app){
   assert.equal(version,'2.6');
   await p.evaluate(state=>window.__ev('load('+JSON.stringify(state)+');save()'),fixture);
   serving=app;
   console.log('La versión 2.6 ha creado la partida y su caché.');
  }else await p.evaluate(state=>window.__ev('load('+JSON.stringify(state)+');save()'),fixture);
  await p.reload();
  await checkApp();
  const saved=JSON.parse(await old());
  for(const [key,v] of Object.entries(fixture))assert.deepEqual(saved[key],v,key);
  await checkCache();
  await shot('portada');
  await click('#goValley');await p.waitForSelector('.story');
  assert.equal(await p.locator('.story h1').innerText(),'El puente del río');
  const beforeExcavation=await old();
  await click('#info');
  await click('dialog [data-do=opinion]');
  await p.fill('#thought','Me gusta la mina.');
  await click('[data-do=sendThought]');
  assert.equal(await p.evaluate(()=>window.shared.text),'Mina Brillante · El valle de las estrellas\n\nMe gusta la mina.');
  await click('[data-do=copyThought]');
  assert.equal(await p.evaluate(()=>window.copied===window.shared.text),true);
  await shot('opinion');await click('dialog [data-do=close]');
  await click('.story [data-do=mine]');await click('.fracture[data-v="2"]');
  await click('dialog [data-do=play]');
  await click('.grid .gem[data-v="0"]');
  assert.equal(await p.evaluate(()=>rounds.get(0).board.moves),9);
  assert.equal(await old(),beforeExcavation);
  await c.setOffline(true);
  await click('.campaignLink');
  await p.waitForURL(root+'index.html');
  await p.waitForSelector('#goValley');
  const current=await p.evaluate(()=>window.__ev('S'));
  for(const [key,v] of Object.entries(fixture))assert.deepEqual(current[key],v,key);
  assert.equal(await p.locator('.node.cur').getAttribute('data-l'),'41');
  await shot('campana');
  await click('#goValley');
  await p.waitForURL(root+'valle.html');
  await click('.story [data-do=play]');
  assert.equal(await p.evaluate(()=>rounds.get(0).board.moves),9);
  await p.reload();
  await click('#info');await click('[data-do=askReset]');await click('[data-do=reset]');
  for(const [key,v] of Object.entries(fixture))assert.deepEqual(JSON.parse(await old())[key],v,key);
  await p.goto(root);await checkApp();
  assert.deepEqual(errors,[]);
  console.log('OK · Actualización, partida antigua, opinión simulada, dos juegos sin conexión y reinicio aislado.');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1}).finally(()=>server.close());

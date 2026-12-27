// Prueba local con el mismo prefijo que Pages. VERSION_ANTERIOR puede apuntar a las webs 2.6, 3.7, 3.8, 3.9, 4.0, 4.1, 4.2, 4.2.1, 4.3.0, 4.3.1 o 4.4.0 exportadas.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const app=path.resolve(__dirname,'../..');
let serving=process.env.VERSION_ANTERIOR||app,previousWorker=false;
const content={'index.html':'text/html','mina.html':'text/html','valle.html':'text/html','sw.js':'text/javascript',
 'fuente/valle/arte/ruina.webp':'image/webp','fuente/valle/arte/valle.webp':'image/webp',
 'fuente/tren/arte/cobre.webp':'image/webp','fuente/tren/arte/jardin.webp':'image/webp','fuente/tren/arte/aurora.webp':'image/webp',
 'icon-192.png':'image/png','icon-512.png':'image/png','manifest.webmanifest':'application/manifest+json'};
for(const [,file] of fs.readFileSync(path.join(app,'index.html'),'utf8').matchAll(/url\('(fuente\/[a-z0-9_./-]+\.webp)'\)/g))content[file]='image/webp';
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
     if(keys.includes('mina-4.9.0')&&!keys.some(k=>['mina-2.6','mina-3.7','mina-3.8','mina-3.9','mina-4.0','mina-4.1','mina-4.2','mina-4.2.1','mina-4.3.0','mina-4.3.1','mina-4.4.0','mina-4.5.0','mina-4.6.0','mina-4.7.0','mina-4.8.0'].includes(k))&&
       reg.active?.state==='activated'&&reg.active===navigator.serviceWorker.controller){
      const cache=await caches.open('mina-4.9.0'),html=await cache.match('index.html');
      if(await cache.match('mina.html')&&await cache.match('fuente/olvidado/arte/abandono.webp')&&await cache.match('fuente/tren/arte/cobre.webp')&&await cache.match('valle.html')&&(await html?.text())?.includes('window.MINA_WEB="4.9.0"'))return 'ready';
     }
     await new Promise(resolve=>setTimeout(resolve,65));
    }
    return (await caches.keys()).join(',');
   });
   assert.equal(state,'ready','La caché de 4.9.0 debe contener la campaña y sus paisajes');
  };
  const verify=(state,oldAllowed=false)=>{
   for(const [key,v] of Object.entries(fixture)){
    if(key!=='tree'||oldAllowed&&state.tree)assert.deepEqual(state[key],v,key);
    else{
     assert.equal(state.tree,undefined);
     assert.deepEqual(state.talents,v.map(id=>'mina-'+id));
    }
   }
  };
  const checkApp=async()=>{
   await p.waitForFunction(()=>window.MINA_WEB==='4.9.0');
   assert.match(await p.locator('#playCurrent').innerText(),/Jugar el nivel 41/);
   assert.equal(await p.locator('.node.cur').getAttribute('data-l'),'41');
   const current=await p.evaluate(()=>window.__ev('S'));
   verify(current);
  };
  await p.goto(root);
  await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
  const fixture={lvl:41,stars:{1:3,2:2,40:1},coins:1837,pe:84,peTotal:150,seen:true,
   tree:['guante1','vida1','oro1'],inv:{guante:2,pico:4,iman:3},bo:{dyn:7,bomb:2,star:5},
   name:'Partida local de prueba',sound:false,pets:{topo:true},pet:'topo',lives:6};
  const version=await p.evaluate(()=>window.MINA_WEB);
  if(serving===app||/^4\.[3-8]/.test(version)){
   await p.waitForSelector('#start');
   assert.equal(await p.locator('#classic').count(),0);
   await p.goto(root+'mina.html');
  }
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
   previousWorker=true;serving=app;await p.reload();await click('#classic');
   await checkApp();
   await c.setOffline(true);await click('#homeMenu');await click('#goValley');
   await p.getByText('Falta descargar el valle').waitFor();
   assert.match(await p.locator('#sheet').innerText(),/Falta descargar el valle/);
   assert.equal(await old(),before.campaign);
   await c.setOffline(false);previousWorker=false;await p.reload();
   await checkCache();
   await checkApp();
   assert.deepEqual(await p.evaluate(()=>window.__ev('villageState.built')),[0,1,2]);
   assert.equal(await p.evaluate(()=>window.__ev('passOpts(3).village.pick')),1);
   await c.setOffline(true);
   await click('#homeMenu');await click('#goValley');await p.waitForSelector('#railNav');
   assert.equal(await p.evaluate(()=>localStorage.getItem(KEY)),before.valley);
   assert.equal(await p.evaluate(()=>s.sky),'aurora');
   assert.match(await p.locator('.story').innerText(),/Ferrocarril del valle/i);
   await click('#railNav');await p.waitForSelector('#railScreen');
   await checkApp();
   const train=await p.evaluate(()=>window.__ev('S.tren'));
   assert.deepEqual(train,fixture.tren||{wins:0,brain:0,built:0,path:[],trips:0,colors:[0],paint:0});
   await click('[data-rail=close]');await click('#homeMenu');await click('#goValley');await p.waitForSelector('#railNav');
   assert.equal(await p.evaluate(()=>localStorage.getItem(KEY)),before.valley);
   assert.deepEqual(errors,[]);
   console.log('OK · Actualización de '+version+' a 4.9.0 con cortes de conexión, cielo, tren y nivel 41.');
   return;
  }
  let interrupted,deep,unplayed;
  if(serving!==app&&version==='4.2'){
   // Tablero anterior al primer toque con dos poderes pagados y un regalo.
   await p.evaluate(()=>window.__ev(`
    S.sound=false;S.lvl=31;S.streak=3;S.bo={dyn:2,bomb:2,star:2};
    S.stats[31]={a:5,w:0,ah:2,wh:0};drawMap()`));
   await click('#prepare');await click('[data-b=dyn]');await click('[data-b=star]');await click('#go');
   unplayed=JSON.parse(await old());
   assert.deepEqual(unplayed.bo,{dyn:1,bomb:2,star:1});
   assert.equal(unplayed.stats[31].a,6);
   await p.evaluate(()=>window.__ev('backToMap()'));
  }
  if(serving!==app&&['4.0','4.1','4.2','4.2.1'].includes(version)){
   // Nivel 200 superado, primer renacimiento, las seis compras al máximo
   // y un tablero en marcha con el rescate ya aplicado.
   deep=await p.evaluate(()=>window.__ev(`(()=>{
    S.sound=false;S.rb=S.vd=1;S.lvl=61;S.maxLvl=200;
    S.dp={0:{lvl:201,stars:{200:3},best:{200:15200}}};
    S.rp=0;S.rt=Object.fromEntries(typeof RTREE!=='undefined'?RTREE.map(t=>[t.id,t.max]):Descent.relics.map(t=>[t.id,t.price.length]));
    S.soulBook={...S.rt};
    S.pe=S.peTotal=200;Talents.learn(S,'tiempo');
    S.ex.parejas.d=10.4;
    startLevel(61,[],false);
    MINA.tap(G,MINA.scored(G)[0].i);
    cur.extra=1;G.moves+=5;
    const copy=JSON.stringify(stateForDisk());
    backToMap();
    return JSON.parse(copy);
   })()`));
   assert.equal(deep.pending.level.extra,1);
  }
  if(serving!==app&&version==='3.9'){
   // Crea una partida real de la versión antigua antes de reemplazar sus archivos.
   interrupted=await p.evaluate(()=>window.__ev(`(()=>{
    S.sound=false;S.lvl=10;S.tree=['vida1','pico1'];S.still=true;S.bo.dyn=2;
    startLevel(10,[],false);
    MINA.tap(G,MINA.scored(G)[0].i);
    const copy=JSON.stringify(stateForDisk());
    backToMap();
    return JSON.parse(copy);
   })()`));
   assert.equal(interrupted.pending.game.board.L.bossHp,31);
  }
  if(serving!==app){
   assert(['2.6','3.9','4.0','4.1','4.2','4.2.1','4.3.0','4.3.1','4.4.0','4.5.0','4.6.0','4.7.0','4.8.0'].includes(version));
   await p.evaluate(state=>window.__ev('load('+JSON.stringify(state)+');save()'),fixture);
   serving=app;
   console.log('La versión '+version+' ha creado la partida y su caché.');
  }else await p.evaluate(state=>window.__ev('load('+JSON.stringify(state)+');save()'),fixture);
  // Desde la 4.3 la clásica vive en mina.html y la portada es el valle.
  if(/^4\.[3-8]/.test(version))await p.goto(root);else await p.reload();
  if(version!=='4.9.0'){
   await p.waitForSelector('#classic');
   assert.equal(p.url(),root);
   const legacy=await old();
   verify(JSON.parse(legacy),true);
   assert.equal(await p.locator('h1').innerText(),'El valle olvidado');
   await shot('entrada');await click('#start');await click('[data-tile="0"]');
   await p.waitForFunction(()=>!busy&&game.used===1);
   await checkCache();await c.setOffline(true);await p.reload();
   assert.equal(await p.evaluate(()=>game.used),1);
   await click('[data-tile="3"]');await click('#valley');
   assert.equal(await old(),legacy);await click('#classic');await checkApp();
   await click('#homeMenu');await click('#openAdventure');await p.waitForSelector('#classic');
   assert.equal(await p.evaluate(()=>S.done),1);
   await click('#classic');await c.setOffline(false);
  }
  await checkApp();
  const saved=JSON.parse(await old());
  verify(saved,true);
  await checkCache();
  await shot('portada');
  await click('#homeMenu');await click('#goValley');await p.waitForSelector('.story');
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
  await p.waitForURL(root+'mina.html');
  await p.waitForSelector('#homeMenu');
  const current=await p.evaluate(()=>window.__ev('S'));
  verify(current);
  assert.equal(await p.locator('.node.cur').getAttribute('data-l'),'41');
  await shot('campana');
  await click('#homeMenu');await click('#goValley');
  await p.waitForURL(root+'valle.html');
  await click('.story [data-do=play]');
  assert.equal(await p.evaluate(()=>rounds.get(0).board.moves),9);
  await p.reload();
  await click('#info');await click('[data-do=askReset]');await click('[data-do=reset]');
  verify(JSON.parse(await old()),true);
  await p.goto(root+'mina.html');await checkApp();
  if(unplayed){
   await p.goto(root+'valle.html');
   await p.evaluate(s=>localStorage.setItem('mina-brillante-v1',JSON.stringify(s)),unplayed);
   await p.goto(root+'mina.html');await p.waitForSelector('#stopLevel');await p.reload();
   await click('#stopLevel');await click('#leave');await p.reload();await p.waitForSelector('#playCurrent');
   const clean=JSON.parse(await old());
   assert.equal(clean.pending,undefined);
   assert.deepEqual([clean.lives,clean.streak,clean.bo,clean.stats[31]],[5,3,{dyn:2,bomb:2,star:2},{a:5,w:0,ah:2,wh:0}]);
   console.log('OK · Salir sin jugar tras actualizar la 4.2 recupera los dos poderes una sola vez.');
  }
  if(deep){
   await p.goto(root+'valle.html');
   await p.evaluate(s=>localStorage.setItem('mina-brillante-v1',JSON.stringify(s)),deep);
   await p.goto(root+'mina.html');await click('#resumeLevel');
   const view=()=>p.evaluate(()=>window.__ev(`({
    board:MINA.snapshot(G),k:cur.k,extra:cur.extra,old:S.dp[0],rt:S.rt,pe:S.pe,ids:S.talents,
    active:Descent.total(Descent.active(S)),paid:Descent.value(S),max:Challenges.status('parejas',S.ex.parejas).ceiling
   })`));
   const state=await view();
   assert.deepEqual(state,{board:deep.pending.game,k:61,extra:1,old:deep.dp[0],rt:deep.rt,pe:deep.pe,ids:deep.talents,active:2,paid:42,max:5});
   await p.evaluate(()=>window.__ev('save()'));await p.reload();await click('#resumeLevel');
   assert.deepEqual(await view(),state);
   await p.evaluate(()=>window.__ev('G.over=true;G.moves=0;void endLevel()'));
   await p.waitForSelector('#give');
   assert.equal(await p.locator('#exm,#buy').count(),0);
   console.log('OK · Actualización '+version+' con nivel 201, 600 m, 42 almas, rescate y tablero intactos.');
  }
  if(interrupted){
   const initial=interrupted.pending.game.board;
   // Salir antes de cargar el guardado. La campaña guarda al pasar a segundo plano.
   await p.goto(root+'valle.html');
   await p.evaluate(s=>localStorage.setItem('mina-brillante-v1',JSON.stringify(s)),interrupted);
   await p.goto(root+'mina.html');await click('#resumeLevel');
   const game=()=>p.evaluate(()=>window.__ev('JSON.stringify(MINA.snapshot(G))'));
   const state=await game(),g=JSON.parse(state).board;
   assert.equal(g.powerTier,1);assert.equal(g.L.bossHp,14);
   assert.equal(g.goal.b,Math.max(1,initial.goal.b-17));assert.equal(g.moves,initial.moves+3);
   assert.deepEqual(g.cells.map(c=>c?.id),initial.cells.map(c=>c?.id));
   assert.deepEqual(await p.evaluate(()=>window.__ev('[MAXL,talents().pico,S.bo.dyn,S.still===undefined]')),[6,1,2,true]);
   await p.evaluate(()=>window.__ev('save()'));await p.reload();await click('#resumeLevel');
   assert.equal(await game(),state);
   console.log('OK · Combate de la 3.9 en curso, ajustes y mejoras sin duplicar movimientos.');
  }
  assert.deepEqual(errors,[]);
  console.log('OK · Actualización, partida antigua, opinión simulada, dos juegos sin conexión y reinicio aislado.');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1}).finally(()=>server.close());

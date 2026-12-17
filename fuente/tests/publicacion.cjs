// Prueba local con el mismo prefijo que Pages. VERSION_ANTERIOR puede apuntar a la web 2.6 exportada.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const app=path.resolve(__dirname,'../..');
let serving=process.env.VERSION_ANTERIOR||app;
const content={'index.html':'text/html','mina.html':'text/html','sw.js':'text/javascript',
 'icon-192.png':'image/png','icon-512.png':'image/png','manifest.webmanifest':'application/manifest+json'};
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost');
 const file=url.pathname.slice('/mina-brillante/'.length)||'index.html';
 if(!url.pathname.startsWith('/mina-brillante/')||!Object.hasOwn(content,file)||!fs.existsSync(path.join(serving,file))){
  res.writeHead(404);res.end();return;
 }
 res.setHeader('content-type',content[file]);
 res.setHeader('cache-control','public, max-age=600');
 res.end(fs.readFileSync(path.join(serving,file)));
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
  const checkApp=async()=>{
   await p.waitForFunction(()=>window.MINA_WEB==='3.7');
   assert.equal(await p.locator('.story h1').innerText(),'El puente del río');
   assert.equal(await p.locator('#coins').innerText(),'150');
  };
  await p.goto(root);
  await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
  const fixture={lvl:41,stars:{1:3,2:2,40:1},coins:1837,pe:84,peTotal:150,seen:true,
   tree:['guante1','vida1','oro1'],inv:{guante:2,pico:4,iman:3},bo:{dyn:7,bomb:2,star:5},
   name:'Partida local de prueba',sound:false,pets:{topo:true},pet:'topo',lives:6};
  if(serving!==app){
   assert.equal(await p.evaluate(()=>window.MINA_WEB),'2.6');
   await p.evaluate(state=>window.__ev('load('+JSON.stringify(state)+');save()'),fixture);
   serving=app;
   console.log('La versión 2.6 ha creado la partida y su caché.');
  }else await p.evaluate(state=>localStorage.setItem('mina-brillante-v1',JSON.stringify(state)),fixture);
  const previous=await old();
  await p.reload();
  await checkApp();
  assert.equal(await old(),previous);
  // Un dispositivo que ya tenía el juego instalado debe actualizar los dos HTML.
  await p.waitForFunction(async()=>!!await (await caches.open('mina-3.7')).match('mina.html'));
  await p.waitForFunction(async()=>!(await caches.keys()).includes('mina-2.6'));
  await shot('portada');
  await click('#opinion');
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
  assert.equal(await old(),previous);
  await c.setOffline(true);
  await click('.campaignLink');
  await p.waitForURL(root+'mina.html');
  await p.waitForSelector('#goValley');
  const current=await p.evaluate(()=>window.__ev('S'));
  for(const [key,v] of Object.entries(fixture))assert.deepEqual(current[key],v,key);
  assert.equal(await p.locator('.node.cur').getAttribute('data-l'),'41');
  await shot('campana');
  await click('#goValley');
  await p.waitForURL(root+'index.html');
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

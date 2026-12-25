'use strict';
// Comprobar la convivencia de dos aplicaciones en el mismo dominio.
// PRUEBA_PREVIA puede apuntar a la carpeta prueba de una entrega anterior.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const app=path.resolve(__dirname,'../..');
const wk=!!process.env.WEBKIT,publicUrl=process.env.PRUEBA_URL;
let previous=!publicUrl&&process.env.PRUEBA_PREVIA;
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost'),prefix='/mina-brillante/';
 let file=url.pathname.slice(prefix.length);
 if(file.endsWith('/')||!file)file+='index.html';
 const type={'.html':'text/html','.js':'text/javascript','.webp':'image/webp','.png':'image/png','.webmanifest':'application/manifest+json'}[path.extname(file)];
 if(!url.pathname.startsWith(prefix)||!type||!/^[a-zA-Z0-9._/-]+$/.test(file)||file.includes('..')){
  res.writeHead(404);res.end();return;
 }
 const source=previous&&['prueba/index.html','prueba/sw.js'].includes(file)
  ?path.join(previous,path.basename(file)):path.join(app,file);
 if(!fs.existsSync(source)){res.writeHead(404);res.end();return}
 res.setHeader('content-type',type);res.setHeader('cache-control','public, max-age=600');res.end(fs.readFileSync(source));
});
(async()=>{
 if(!publicUrl)await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const url=publicUrl||'http://127.0.0.1:'+server.address().port+'/mina-brillante/prueba/';
 const home=new URL('../',url).href,root=new URL('mina.html',home).href;
 const b=wk?await webkit.launch():await chromium.launch({channel:'chrome'});
 try{
  const c=await b.newContext({viewport:{width:375,height:720},isMobile:true,hasTouch:true,locale:'es-ES',reducedMotion:'reduce'});
  const p=await c.newPage(),err=[];p.setDefaultTimeout(22000);
  p.on('pageerror',e=>err.push(e.message));
  const ev=fn=>p.evaluate(fn),tap=s=>p.locator(s).first().tap();
  const playSave=()=>ev(()=>localStorage.getItem('mina-brillante-v1'));
  const pilot=()=>ev(()=>localStorage.getItem('mb-olvidado-v1'));
  const findCache=async version=>{
   const installed=await p.evaluate(async version=>{
    for(let i=0;i<220;i++){
     const keys=await caches.keys(),matches=keys.filter(k=>k.startsWith('mb-olvidado-'));
     if(matches.length===1&&(!version||matches[0]===version)&&keys.includes('mina-4.4.0')&&
      navigator.serviceWorker.controller?.scriptURL.endsWith('/prueba/sw.js')&&
      (await(await caches.open(matches[0])).keys()).length>1)return true;
     await new Promise(resolve=>setTimeout(resolve,100));
    }
    return false;
   },version);
   assert(installed,'El worker de la prueba debe tener sus archivos antes de desconectar');
  };
  await p.goto(root);await p.waitForFunction(()=>window.MINA_WEB==='4.4.0'&&navigator.serviceWorker.controller);
  await ev(()=>window.__ev('load('+JSON.stringify({lvl:41,stars:{1:3,2:2,40:3},name:'Prueba',coins:617,seen:true,sound:false})+');save()'));
  await p.reload();await p.waitForFunction(()=>window.__ev('S.lvl')===41);
  await p.goto(url);await findCache(null);
  const old=await playSave();
  assert.equal(await pilot(),null);
  await tap('#start');await tap('[data-tile="0"]');await p.waitForFunction(()=>!busy&&game.used===1);
  const save=await pilot();assert.ok(save);
  // La web habitual reanuda incluso una galería iniciada en la prueba.
  await p.goto(home);await p.waitForFunction(()=>game?.used===1);
  assert.equal(await pilot(),save);assert.equal(await playSave(),old);
  await p.goto(url);
  if(previous){
   previous=null;
   await p.reload();await p.waitForFunction(()=>typeof gate==='number');
   await ev(async()=>{const reg=await navigator.serviceWorker.getRegistration();await reg.update()});
  }
  const key='mb-olvidado-'+fs.readFileSync(path.join(app,'prueba/sw.js'),'utf8').match(/version=group\+'([a-f0-9]+)'/)[1];
  await findCache(key);assert.equal(await playSave(),old);
  const count=await p.evaluate(async version=>(await(await caches.open(version)).keys()).length,key);
  const expected=(fs.readFileSync(path.join(app,'prueba/sw.js'),'utf8').match(/\.webp"/g)||[]).length;
  assert.equal(count,expected+1);
  await c.setOffline(true);
  await p.goto(url+'?picos');await p.waitForSelector('[data-pick="3"]');await tap('[data-pick="3"]');
  assert.equal(await pilot(),save);
  await p.goto(url+'?probar=oficios');await tap('[data-job=wood]');await tap('#start');
  assert(await ev(()=>course&&!course.forge));
  await p.goto(url+'?probar=tren');await tap('#start');
  assert.equal(await ev(()=>game.index),18);
  await ev(async()=>{
   for(const name of ['tomas','hierro','abandono','aserradero','cobre','jardin','aurora','elia','crater','umbral','ruinas','refugio','islas','costas','marina','faro','naufragio','aparejo','goleta','ribera','cumbres']){
    anticipate(name);await upcoming.decode();
    if(!upcoming.naturalWidth)throw Error(name);
   }
  });
  await p.goto(url+'?probar=carta');await tap('#start');await tap('[data-star="1"]');
  assert.equal(await ev(()=>chartGame.line.length),2);
  await p.goto(url+'?probar=muelle');await tap('#start');await p.waitForFunction(()=>!busy&&S.lake.built===1);
  await p.goto(url+'?probar=lago');await tap('#start');assert.equal(await ev(()=>game.L.serial),16);
  await p.goto(url+'?probar=faro');await tap('#start');await tap('[data-glass="0"]');
  await p.waitForFunction(()=>!busy&&optics&&S.lake.light.step===1);
  await p.goto(url+'?probar=cohete');await tap('#start');await tap('[data-tile="12"]');
  await tap('#colShot');await p.waitForSelector('#continue');
  await p.goto(url+'?probar=goleta');await tap('#start');await p.waitForSelector('.vessel.phase4');
  await p.goto(url+'?probar=senales');await tap('#start');await tap('#lightHint');await tap('.pointHere');
  assert(await ev(()=>S.lake.signal.mask!==S.lake.signal.plan.mask));
  await p.goto(url+'?probar=postal16');await tap('#practice');
  await tap('#photoHint');await tap('.panel.suggested');await tap('.panel.suggested');
  await p.waitForFunction(()=>!mosaic.locked&&fixedPieces(mosaic.photo)>2);
  await p.goto(url+'?probar=album');await tap('[data-postal="2"]');await p.waitForSelector('.whole');
  await p.goto(home+'?probar=punteria');await tap('[data-tile="12"]');
  await p.waitForFunction(()=>!busy&&S.fuse);await tap('#shotAction');await tap('[data-tile="0"]');
  await p.waitForFunction(()=>!busy&&game.cells[0].p==='bomb'&&!S.fuse);
  await p.goto(url+'?probar=escondite8');await tap('#cover');
  assert.equal(await ev(()=>document.querySelectorAll('.den.covered').length),8);
  await p.goto(url+'?probar=luz');await tap('[data-tile="1"]');
  await p.waitForFunction(()=>!busy&&game.savedByLight&&game.moves===2);
  assert.equal(await pilot(),save);
  await p.goto(url);
  assert.deepEqual(await ev(()=>[game.index,game.used,game.tier]),[0,1,0]);
  assert.equal(await pilot(),save);await tap('[data-tile="3"]');await p.waitForSelector('#continue');
  await tap('#valley');await p.reload();assert.equal(await ev(()=>S.done),1);
  const changed=await pilot();
  await p.goto(home);await p.waitForSelector('#classic');
  assert.equal(await ev(()=>S.done),1);assert.equal(await pilot(),changed);
  await tap('#classic');await p.waitForURL(root);
  assert.equal(await playSave(),old);
  assert.equal(await ev(()=>window.MINA_WEB),'4.4.0');
  assert.deepEqual(await ev(()=>window.__ev('[S.lvl,S.coins]')),[41,617]);assert.equal(await pilot(),changed);
  assert.deepEqual(err,[]);
  console.log('OK ·',wk?'WebKit':'Chrome','·',publicUrl?'Pages':'servidor local','· 4.4.0, picos, oficios, tren, cráter, refugio, faro, goleta, postales, álbum, escondite y tiro con dos cachés. Sin red, nivel 41 y galería 1 intactos.',count,'archivos del valle.');
 }finally{await b.close();server.close()}
})().catch(err=>{server.close();console.error(err);process.exitCode=1});

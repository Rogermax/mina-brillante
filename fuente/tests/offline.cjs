// Con servidor de la raíz y Chrome. Comprueba también el uso compartido del HTML en caché.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const c=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const p=await c.newPage(),errors=[];p.setDefaultTimeout(process.env.VALLE_URL?45000:7500);
  p.on('pageerror',err=>errors.push(err.message));
  const root=process.env.VALLE_URL||'http://127.0.0.1:'+(Number(process.argv[2])||8000)+'/';
  await p.goto(root+'icon-192.png');
  await p.evaluate(async()=>{await caches.open('otra-aplicacion');await caches.open('mina-2.0')});
  await p.goto(root+'comparar.html?v=3.4#tableros');
  await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
  await p.waitForFunction(async()=>!!navigator.serviceWorker.controller&&!!(await caches.match('fuente/web/tablero-cielo.png')));
  const keys=await p.evaluate(()=>caches.keys());
  assert(keys.includes('otra-aplicacion'));assert(!keys.includes('mina-2.0'));
  await c.setOffline(true);
  await p.reload();
  assert.equal(await p.locator('.example img').evaluateAll(a=>a.filter(img=>img.complete&&img.naturalWidth>0).length),3);
  for(const style of ['cobre','mapa','cielo']){
   await p.goto(root+'index.html?estilo='+style+'&prueba=libre&juego=mina');
   await p.locator('#go').tap();
   await p.waitForSelector('.tile');
   assert.equal(await p.locator('html').getAttribute('data-style'),style);
  }
  await p.goto(root+'?prueba=guia');await p.waitForSelector('.lessonLit');
  assert.equal(await p.locator('.lessonLit').count(),2);
  await p.goto(root+'?prueba=forja');await p.waitForSelector('#adjustPower');
  assert.equal(await p.locator('.lessonLit').count(),9);
  await p.goto(root+'?v=4.0');
  assert.equal(await p.evaluate(()=>window.MINA_WEB),'4.0');
  assert.equal(await p.locator('h1').innerText(),'Mina del Cobre');
  await p.evaluate(()=>__ev('S.lvl=8;save();drawMap()'));
  await p.locator('#goValley').tap();await p.waitForURL(root+'valle.html');
  assert.equal(await p.locator('h1').innerText(),'El puente del río');
  await p.locator('#railNav').tap();
  await p.locator('[data-rail=atlas]').tap();
  assert.equal(await p.locator('.rwPlace').count(),6);
  await p.locator('#railScreen [data-rail=close]').tap();
  await p.locator('[data-n=viaje]').tap();
  await p.locator('#backFrontier').tap();
  await p.locator('#go').tap();
  await p.reload();await p.locator('#resumeLevel').tap();
  const cached=await p.evaluate(async()=>{
   const key=(await caches.keys()).find(k=>k.startsWith('mina-'));
   return (await (await caches.open(key)).keys()).map(q=>q.url);
  });
  assert.equal(cached.filter(x=>x.includes('index.html')).length,1);
  assert.equal(cached.filter(x=>x.endsWith('/mina.html')).length,1);
  assert.equal(cached.filter(x=>x.endsWith('/valle.html')).length,1);
  assert.equal(cached.filter(x=>x.includes('/tren/arte/')).length,3);
  assert.deepEqual(errors,[]);
  console.log('OK · Comparativa y partida sin conexión, una copia del juego, otras cachés intactas.');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});

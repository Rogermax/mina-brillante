// node fuente/tests/salon.cjs 8765. Requiere Playwright y el servidor de la web compilada.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const page=await browser.newPage({viewport:{width:360,height:740},isMobile:true,hasTouch:true,serviceWorkers:'block'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(5800);
  const ev=s=>page.evaluate(s=>window.__ev(s),s);
  const tap=s=>page.locator(s).tap();
  const tile=i=>tap(`#roomBoard [data-pos="${i}"]`);
  await page.goto(`http://127.0.0.1:${Number(process.argv[2])||8000}/mina.html?estilo=mapa`);
  await ev('S.lvl=3;S.seen=true;S.sound=false;closeSheet();save()');
  await tap('#homeMenu');await tap('[data-n=mind]');await tap('#moreGames');await tap('#evWater');
  const errorsInWater='S.rooms.agua.board.pipes.flatMap((p,i)=>S.rooms.agua.board.goal[i]!==p?[i]:[])';
  const [a,b]=await ev(errorsInWater);
  await tile(a);assert.deepEqual(await ev(errorsInWater),[b]);
  await tap('#roomUndo');assert.deepEqual(await ev(errorsInWater),[a,b]);
  await tile(a);await page.reload();
  await tap('#homeMenu');await tap('[data-n=mind]');await tap('#moreGames');await tap('#evWater');assert.deepEqual(await ev(errorsInWater),[b]);
  await tap('#roomHint');await tap('#getHint');await tap('#x');
  assert.deepEqual(await ev(errorsInWater),[b]);
  await tile(b);
  assert.deepEqual(await ev('[S.rooms.agua.stars,S.pe,S.coins,S.lives]'),[3,3,175,5]);
  await tap('#roomNext');await tap('#roomHint');await tap('#getHint');
  assert.equal(await ev('run.id'),'parejas');await tap('#go');
  for(let i=0;i<3;i++){
   await page.waitForFunction(i=>__ev('run.i')===i&&document.querySelector('#stage:not([data-answered])'),i);
   await page.evaluate(()=>{
    const pairs={};
    for(const b of document.querySelectorAll('.puzzle button'))(pairs[b.ariaLabel]??=[]).push(b);
    document.querySelector('#stage .btn').click();
    for(const pair of Object.values(pairs))for(const b of pair)b.click();
   });
  }
  await tap('#ok');assert.equal(await ev('S.rooms.agua.board.hints'),1);
  assert.equal((await ev(errorsInWater)).length,2);
  assert.equal(await ev('S.exDone'),1);
  await tap('#roomReset');await tap('#restart');assert.equal(await ev('S.rooms.agua.board.hints'),0);
  await tap('#roomOther');await tap('#evSky');
  const pair=()=>ev('Rooms.pairs(S.rooms.astro.board)[0]');
  const [x,y]=await pair();
  await tile(x);await tile(x);assert.equal(await page.locator('[aria-pressed=true].tessera').count(),0);
  await tile(x);await tile(y);
  assert.equal(await page.locator('.tessera').count(),10);
  await tap('#roomUndo');assert.equal(await page.locator('.tessera').count(),12);
  await tile(x);await tile(y);await tap('#x');await page.reload();
  await tap('#homeMenu');await tap('[data-n=mind]');await tap('#moreGames');await tap('#evSky');
  assert.equal(await page.locator('.tessera').count(),10);
  for(let i=0;i<5;i++){
   const [u,v]=await pair();
   await tile(u);await tile(v);
  }
  assert.deepEqual(await ev('[S.rooms.astro.stars,S.rooms.astro.level,S.lives]'),[2,2,5]);
  await tap('#roomNext');
  for(const [w,h] of [[320,568],[360,740],[430,932],[900,630]]){
   await page.setViewportSize({width:w,height:h});
   for(const style of ['mapa','cielo','cobre'])for(const id of ['agua','astro']){
    await ev(`useStyle('${style}');S.rooms.${id}={level:30,stars:50};S.size=3;applySize();room('${id}')`);
    assert(await ev("document.querySelector('#ov').scrollWidth<=window.innerWidth+1"),style+' '+w);
    assert(await ev("[...document.querySelectorAll('#roomBoard button:enabled')].every(b=>b.offsetWidth>=43&&b.offsetHeight>=43)"),'Botones táctiles en '+w);
   }
  }
  assert.deepEqual(errors,[]);
  console.log('OK · Acueductos y Astrolabio en móvil. Recompensas, ayuda real, guardado, deshacer y tamaño grande.');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});

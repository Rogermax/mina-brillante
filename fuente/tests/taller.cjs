'use strict';
// Recorrido real y recuperación en mitad de un golpe en el enlace de prueba.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const wk=!!process.env.WEBKIT,normal=!!process.env.ANIMACION;
const url=process.env.PRUEBA_URL||'http://127.0.0.1:8842/prueba/';
(async()=>{
 const b=wk?await webkit.launch():await chromium.launch({channel:'chrome'});
 try{
  const p=await b.newPage({viewport:{width:360,height:640},serviceWorkers:'block',isMobile:true,hasTouch:true,locale:'es-ES',reducedMotion:normal?'no-preference':'reduce'});
  const err=[];p.on('pageerror',e=>err.push(e.message));p.setDefaultTimeout(7500);
  const tap=s=>p.locator(s).first().tap(),ev=fn=>p.evaluate(fn);
  const wallet=()=>ev(()=>[S.done,S.stone,S.coins,S.tier]),state=()=>ev(()=>JSON.stringify(MINA.snapshot(game)));
  const move=async()=>{
   const i=await ev(()=>game.L.first&&!game.used?0:ORE.suggest(game)[0]);
   await tap('[data-tile="'+i+'"]');await p.waitForFunction(()=>!busy);
  };
  const win=async()=>{
   for(let j=0;j<20&&await ev(()=>!!game&&!game.over);j++)await move();
   assert(await ev(()=>!!Q('#continue')),await ev(()=>dialog.textContent));
  };
  const refresh=async()=>{await p.reload({timeout:30000});await ev(()=>document.fonts.ready)};
  await p.goto(url,{timeout:35000});
  await ev(()=>{localStorage.setItem('mina-brillante-v1','partida normal');localStorage.setItem('valle-de-las-estrellas-prueba-v1','valle anterior')});
  await tap('#fontSize');await tap('#sound');
  await tap('#start');await tap('[data-tile="3"]');assert.equal(await ev(()=>game.used),0);
  await tap('#back');assert.deepEqual(await wallet(),[0,0,0,0]);
  await tap('#start');await move();
  const a=await state();await refresh();
  assert.equal(await state(),a);assert(await ev(()=>large&&!enabled));
  await tap('#back');await tap('#stay');assert.equal(await state(),a);
  await tap('#back');await tap('#leave');await tap('#start');
  await move();await tap('[data-tile="3"]');await refresh();
  assert.deepEqual(await wallet(),[1,1,2,0]);
  await refresh();assert.deepEqual(await wallet(),[1,1,2,0]);
  await tap('#start');
  for(let i=1;i<6;i++){
   await win();assert.equal((await wallet())[0],i+1);
   await tap('#continue');
  }
  assert.deepEqual(await wallet(),[6,16,24,0]);
  await tap('#start');await p.waitForFunction(()=>!busy);
  assert.deepEqual(await wallet(),[6,0,0,0]);await refresh();
  assert.equal(await ev(()=>document.body.dataset.scene),'smith');
  await tap('#start');assert.deepEqual(await wallet(),[6,0,0,1]);await refresh();await tap('#start');
  await win();assert.equal(await ev(()=>S.records[6]),6);
  assert.deepEqual(await wallet(),[7,0,12,1]);await tap('#continue');await refresh();
  await tap(await ev(()=>Q('#more')?'#more':'#start'));
  await tap('#prev');await tap('#next');await tap('#again');
  await win();assert.deepEqual(await wallet(),[7,0,12,1]);await tap('#continue');
  assert.deepEqual(await ev(()=>[localStorage.getItem('mina-brillante-v1'),localStorage.getItem('valle-de-las-estrellas-prueba-v1')]),['partida normal','valle anterior']);
  assert.deepEqual(err,[]);
  console.log('OK ·',wk?'WebKit':'Chrome','· 7 galerías, salida, recarga, taller, Inés, gasto único, repetición y partidas separadas.');
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});

'use strict';
// Cargar el último guardado de la primera aventura y descubrir la mina.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const wk=!!process.env.WEBKIT;
const url=process.env.PRUEBA_URL||'http://127.0.0.1:8842/prueba/';
(async()=>{
 const b=wk?await webkit.launch():await chromium.launch({channel:'chrome'});
 try{
  const p=await b.newPage({viewport:{width:360,height:640},serviceWorkers:'block',isMobile:true,hasTouch:true,locale:'es-ES',reducedMotion:process.env.ANIMACION?'no-preference':'reduce'});
 // Los cofres añaden una ventana tras cada cuarta victoria; tren-valle.cjs los recorre.
 await p.addInitScript(()=>setInterval(()=>{try{if(!nightOff.includes('cofres'))nightOff.push('cofres')}catch{}},1));
  const err=[];p.on('pageerror',e=>err.push(e.message));p.setDefaultTimeout(7500);
  const tap=s=>p.locator(s).first().tap(),ev=fn=>p.evaluate(fn);
  const again=async()=>{await p.reload({timeout:30000});await ev(()=>document.fonts.ready)};
  const wallet=()=>ev(()=>[S.done,S.coins,S.north?.iron,S.north?.wheel]);
  const save=()=>ev(()=>localStorage.getItem('mb-olvidado-v1'));
  const ready=()=>p.waitForFunction(()=>!busy);
  const step=async()=>{
   const at=await ev(()=>ORE.suggest(game)[0]);
   assert(Number.isInteger(at));await tap('[data-tile="'+at+'"]');await ready();
  };
  const win=async()=>{
   for(let j=0;j<20&&await ev(()=>!!game&&!game.over);j++)await step();
   await p.waitForSelector('#continue');
  };
  await p.goto(url,{timeout:35000});
  await ev(()=>{
   localStorage.setItem('mina-brillante-v1','partida normal');
   localStorage.setItem('mb-olvidado-v1',JSON.stringify({version:1,done:9,coins:0,stone:0,wood:0,restored:true,tier:2,records:{6:6,7:7,8:5},large:true,sound:false,paid:true,axe:true,grove:6,cut:[],bridge:true,stars:true}));
  });
  await again();await tap('#start');await win();assert.deepEqual(await wallet(),[9,0,0,false]);
  await tap('#continue');await again();await tap('#start');
  const held=await save();
  await tap('[data-tile="7"]');assert.equal(await ev(()=>game.used),0);
  await tap('#back');assert.equal(await save(),held);
  await tap('#start');await step();await again();
  assert.deepEqual(await ev(()=>[game.index,game.used,game.goal.n,ORE.cargo(game)]),[9,1,1,[17]]);
  await tap('[data-tile="'+await ev(()=>ORE.suggest(game)[0])+'"]');await again();
  assert.deepEqual(await wallet(),[10,2,1,false]);await again();
  assert.deepEqual(await wallet(),[10,2,1,false]);
  await tap('#start');
  for(const [count,gold,iron]of [[11,5,3],[12,8,5],[13,12,8]]){
   await win();assert.deepEqual(await wallet(),[count,gold,iron,false]);await tap('#continue');
  }
  await tap('#start');await ready();await again();
  assert.deepEqual(await wallet(),[13,12,0,true]);
  const after=await save();assert.equal(await ev(()=>localStorage.getItem('mina-brillante-v1')),'partida normal');
  await p.goto(url+'?probar=hierro');await tap('#start');await win();
  assert.deepEqual(await wallet(),[10,2,1,false]);assert.equal(await save(),after);
  assert.deepEqual(err,[]);
  console.log('OK ·',wk?'WebKit':'Chrome','· partida anterior, 4 galerías de carga, salida, recarga en la entrega, ocho lingotes y un eje.');
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});

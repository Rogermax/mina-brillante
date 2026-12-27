'use strict';
// Partida real agotada, tres tamaños de postal y cambio de reto a mitad.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const wk=!!process.env.WEBKIT;
const url=process.env.PRUEBA_URL||'http://127.0.0.1:8842/prueba/';
(async()=>{
 const b=wk?await webkit.launch():await chromium.launch({channel:'chrome'});
 try{
  const p=await b.newPage({viewport:{width:390,height:844},serviceWorkers:'block',isMobile:true,hasTouch:true,locale:'es-ES',reducedMotion:process.env.ANIMACION?'no-preference':'reduce'});
  const err=[];p.on('pageerror',e=>err.push(e.message));p.setDefaultTimeout(10500);
  const tap=s=>p.locator(s).first().tap(),ev=fn=>p.evaluate(fn);
  const again=async()=>{await p.reload({timeout:30000});await ev(()=>document.fonts.ready)};
  const save=()=>ev(()=>localStorage.getItem('mb-olvidado-v1'));
  const ready=()=>p.waitForFunction(()=>!busy);

  const photo=async name=>{
   if(!process.env.CAPTURAS)return;
   await p.waitForTimeout(425);await p.screenshot({path:path.join(process.env.CAPTURAS,name+'.png')});
  };
  await p.goto(url,{timeout:35000});
  // Se arranca antes de la cuarta galería, con el guardado de la versión anterior.
  await ev(()=>{
   localStorage.setItem('mina-brillante-v1','partida normal');
   localStorage.setItem('mb-olvidado-v1',JSON.stringify({version:1,done:3,coins:8,stone:6,practice:0,sound:false}));
  });
  const tile=i=>tap('[data-tile="'+i+'"]');
  const art=i=>tap('[data-panel="'+i+'"]');
  const loss=async()=>{
   await again();await tap('#start');
   for(const i of [15,6,0,10,28,27,14,34,1,5,28,29]){await tile(i);await ready()}
   await p.waitForSelector('#practice');
   assert.deepEqual(await ev(()=>[game.over,game.moves,game.goal.r]),[true,0,1]);
  };
  const board=()=>ev(()=>JSON.stringify([game.cells,game.used,game.rnd.state(),game.goal]));
  const order=()=>ev(()=>mosaic.photo.order.slice());
  const swap=async()=>{
   await tap('#photoHint');
   assert.equal(await p.locator('.suggested').count(),2);
   await tap('.suggested');assert.equal(await p.locator('.suggested').count(),1);
   await tap('.suggested');
   await p.waitForFunction(()=>mosaic&&(!mosaic.locked||Q('.photoDone')));
  };
  const solve=async()=>{
   for(let j=0;j<12&&!await ev(()=>!!Q('.photoDone'));j++)await swap();
   assert(await ev(()=>mosaic.locked&&!!Q('.photoDone')&&!dialog.open));
  };
  const start=await ev(()=>JSON.parse(localStorage.getItem('mb-olvidado-v1')));
  for(const d of [0,1,2]){
   await loss();
   assert.equal(await ev(()=>S.practice),d);
   const before=await board();
   if(d){
    assert(await ev(()=>!!Q('.echoIcon')));await tap('#prev');await tap('#next');
   }
   await tap('#changeTask');
   assert(await ev(()=>!!Q('.challenge .print')));
   await photo('oferta'+d);
   await tap('#practice');
   assert.equal((await order()).length,(2+d)**2);
   await photo('enigma'+d);
   const original=await order();
   await tap('#model');await photo('modelo'+d);
   assert(await ev(()=>Q('#photoHint').disabled&&!Q('.panel:enabled')));
   await tap('#model');assert.deepEqual(await order(),original);
   const [x,y]=await ev(()=>photoHint(mosaic));
   await art(x);await art(x);
   assert(await ev(()=>mosaic.selected==null));
   await art(y);await tap('#photoHint');await photo('pista'+d);
   await tap('.suggested');await p.waitForFunction(()=>!mosaic.locked);
   const played=await order();
   assert.notDeepEqual(played,original);
   await again();assert.deepEqual(await order(),played);
   await p.keyboard.press('Escape');
   await tap('#changeTask');await tap('#practice');
   await p.waitForFunction(()=>lesson?.phase==='show');
   await tap('#back');await tap('#changeTask');
   if(d===2){
    await tap('#prev');await tap('#practice');assert.equal((await order()).length,9);
    await tap('#back');await tap('#next');
   }
   await tap('#practice');assert.deepEqual(await order(),played);
   await solve();await photo('resuelta'+d);
   if(!d)await tap('.verdict~#continue'); // La animación final precede a la ventana.
   else await again(); // Recarga durante el premio.
   assert.deepEqual(await ev(()=>[game.moves,game.over,game.helped,S.prints]),[2+d*2,false,true,d+1]);
   assert.equal(await board(),before);
   await photo('regreso'+d);
   await again();assert.equal(await ev(()=>game.moves),2+d*2);
   await tile(await ev(()=>ORE.suggest(game)[0]));await ready();await p.waitForSelector('#continue');
   assert.equal(await ev(()=>S.done),4);
   console.log('Postal',d+2,'×',d+2,'y vuelta a la galería');
   if(d<2){
    // Repetir exactamente la misma prueba conservando los desbloqueos.
    await p.evaluate(original=>{
     // Aislar el rescate normal. El gasto de la reserva se prueba en album.cjs.
     S.album.spent=S.album.pages.length;
     Object.assign(S,original,{practice:S.practice});writeSave();
    },start);
   }
  }
  const done=await save();
  for(const [d,name] of ['postal','postal9','postal16'].entries()){
   await p.goto(url+'?probar='+name,{timeout:35000});
   await tap('#practice');assert.equal((await order()).length,(d+2)**2);
   await swap();assert.equal(await save(),done);
  }
  assert.equal(await ev(()=>localStorage.getItem('mina-brillante-v1')),'partida normal');
  assert.deepEqual(err,[]);
  console.log('OK ·',wk?'WebKit':'Chrome','· dos retos, premios 2/4/6, cambios de dificultad, recargas y ensayos.');
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});

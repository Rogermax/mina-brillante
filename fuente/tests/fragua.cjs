'use strict';
// La partida que dejó el capítulo del taller sirve de entrada a la clase.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const wk=!!process.env.WEBKIT;
const url=process.env.PRUEBA_URL||'http://127.0.0.1:8842/prueba/';
(async()=>{
 const b=wk?await webkit.launch():await chromium.launch({channel:'chrome'});
 try{
  const p=await b.newPage({viewport:{width:320,height:568},serviceWorkers:'block',isMobile:true,hasTouch:true,locale:'es-ES',reducedMotion:process.env.ANIMACION?'no-preference':'reduce'});
  const err=[];p.on('pageerror',e=>err.push(e.message));p.setDefaultTimeout(12800);
  const tap=s=>p.locator(s).first().tap(),ev=fn=>p.evaluate(fn);
  const before=()=>ev(()=>[S.coins,S.paid,S.axe,S.wood,S.grove,S.cut]);
  const answer=async()=>{
   await p.waitForFunction(()=>lesson?.phase==='repeat');
   const seq=await ev(()=>lesson.seq);
   for(const k of seq)await tap('[data-note="'+k+'"]');
   assert(await ev(()=>lesson.won));
  };
  const again=async()=>{await p.reload({timeout:30000});await ev(()=>document.fonts.ready)};
  await p.goto(url,{timeout:35000});
  await ev(()=>{
   localStorage.setItem('mina-brillante-v1','partida normal');
   localStorage.setItem('mb-olvidado-v1',JSON.stringify({version:1,done:7,coins:12,stone:0,restored:true,tier:1,records:{6:6},large:true,sound:false}));
  });
  await again();assert.deepEqual(await before(),[12,false,false,0,0,[]]);
  await tap('#start');const song=await ev(()=>lesson.seq);assert.equal(song.length,3);
  assert.deepEqual(await before(),[0,true,false,0,0,[]]);
  await tap('#back');await again();await tap('#start');
  assert.deepEqual(await ev(()=>lesson.seq),song);
  await p.waitForFunction(()=>lesson.phase==='repeat');
  const box=()=>ev(()=>Q('.pads').getBoundingClientRect().toJSON());
  const first=await box();
  await tap('[data-note="'+(song[0]+1)%4+'"]');
  assert.equal(await ev(()=>lesson.phase),'miss');
  assert.deepEqual(await box(),first);
  await tap('.verdict~#continue');
  await answer();assert.deepEqual(await before(),[0,true,true,0,0,[]]);
  await tap('.verdict~#continue');assert(await ev(()=>!lesson));
  assert(await ev(()=>Q('#start')&&document.body.dataset.scene==='grove'));
  await tap('#start');await tap('[data-log="0"]');assert.deepEqual(await before(),[0,true,true,0,0,[]]);
  await tap('[data-log="1"]');await again();assert.deepEqual(await before(),[0,true,true,0,0,[1]]);
  await tap('#start');assert.equal(await ev(()=>document.querySelectorAll('.log').length),1);
  await tap('[data-log="0"]');await p.waitForSelector('#continue');
  await again();assert.deepEqual(await before(),[0,true,true,1,1,[]]);
  await p.setViewportSize({width:568,height:320});
  // La mesa de gemas entra en el turno y tiene su propia prueba en pantallas-valle.
  for(const [d,turns] of [2,4,6].entries()){
   // El motor deja un turno agotado. Las respuestas y los controles son reales.
   await ev(()=>{if(typeof nightOff!=='undefined')nightOff.push('mesa','palabra');mine(5);game.moves=0;game.over=true;saveTurn();finishTurn()});
   if(d){
    await tap('#prev');assert.equal(await ev(()=>Q('#practice').textContent),'Jugar por +'+(turns-2)+' jugadas');
    await tap('#next');
   }
   assert(await ev(()=>dialog.scrollHeight<=dialog.clientHeight+1));
   assert.equal(await ev(()=>Q('#practice').textContent),'Jugar por +'+turns+' jugadas');
   if(d){
    assert(await ev(()=>!!Q('.challenge .print')));
    await tap('#changeTask');
   }
   await tap('#practice');
   if(!d){await tap('#back');await tap('#practice')}
   await answer();await again();
   assert.deepEqual(await ev(()=>[game.moves,game.helped,game.over,S.practice]),[turns,true,false,Math.min(2,d+1)]);
   await ev(()=>{clearTurn();home()});
  }
  assert.equal(await ev(()=>localStorage.getItem('mina-brillante-v1')),'partida normal');
  assert.deepEqual(err,[]);
  console.log('OK ·',wk?'WebKit':'Chrome','· clase pagada una vez, error y acierto, hacha, corte guardado, 3 dificultades y recompensas.');
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});

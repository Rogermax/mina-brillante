'use strict';
// Dos partidas independientes. Una resuelve la coraza con cohetes.
// La otra pierde primero y aprende hierro sin vencer antes al guardián.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const wk=!!process.env.WEBKIT;
const url=process.env.PRUEBA_URL||'http://127.0.0.1:8842/prueba/';
(async()=>{
 const b=wk?await webkit.launch():await chromium.launch({channel:'chrome'});
 try{
  const p=await b.newPage({viewport:{width:320,height:568},serviceWorkers:'block',isMobile:true,hasTouch:true,locale:'es-ES',reducedMotion:process.env.ANIMACION?'no-preference':'reduce'});
  const err=[];p.on('pageerror',e=>err.push(e.message));p.setDefaultTimeout(7500);
  const tap=s=>p.locator(s).first().tap(),ev=fn=>p.evaluate(fn);
  const again=async()=>{await p.reload({timeout:30000});await ev(()=>document.fonts.ready)};
  const balances=()=>ev(()=>[S.done,S.stone,S.coins,S.tier,!!S.stars]);
  const start=async()=>{
   await ev(()=>localStorage.setItem('mb-olvidado-v1',JSON.stringify({version:1,done:8,coins:10,stone:3,restored:true,tier:1,records:{6:6,7:7},large:true,sound:false,paid:true,axe:true,wood:0,grove:6,cut:[],bridge:true})));
   await again();assert.deepEqual(await balances(),[8,3,10,1,false]);await tap('#start');
  };
  const fight=async style=>{
   const counts=[0,0];
   for(let j=0;j<28&&await ev(()=>!!game&&!game.over);j++){
    const [i,rocket]=await p.evaluate(strategy=>{
     const list=MINA.candidates(game),i=strategy==='smart'?ORE.suggest(game)[0]:
      strategy==='first'?list[0].i:(list.find(c=>c.grp)?.i??list[0].i);
     return [i,game.cells[i].k==='p'];
    },style);
    counts[0]++;if(rocket)counts[1]++;
    await tap('[data-tile="'+i+'"]');await p.waitForFunction(()=>!busy);
   }
   return counts;
  };
  const iron=async()=>{
   await tap('#start');
   const deck=await ev(()=>S.deck);
   assert.equal(deck.length,8);
   const other=deck.findIndex(v=>v!==deck[0]);
   const card=n=>tap('[data-card="'+n+'"]');
   const rect=()=>ev(()=>Q('.cards').getBoundingClientRect().toJSON());
   const box=await rect();await card(0);await card(other);assert.deepEqual(await rect(),box);
   await p.waitForFunction(()=>!pairs.locked);assert.equal(await ev(()=>document.querySelectorAll('.faceUp').length),0);
   for(let k=0;k<4;k++){
    await card(deck.indexOf(k));await card(deck.lastIndexOf(k));
    if(k<3){
     await p.waitForFunction(()=>!pairs.locked);assert.deepEqual(await rect(),box);
     if(!k){
      await again();await tap('#start');
      assert.deepEqual(await ev(()=>S.deck),deck);
      assert.equal(await ev(()=>document.querySelectorAll('.matched').length),2);
     }
    }
   }
   await tap('.verdict~#continue');assert(await ev(()=>!pairs));
   assert.equal(await ev(()=>S.tier),2);
   assert.equal(await ev(()=>S.coins),0);
  };
  await p.goto(url,{timeout:35000});
  await start();
  const stone=await fight('smart');
  assert.equal(stone[0],15);assert.equal(stone[1],4);
  assert.deepEqual(await balances(),[9,3,30,1,false]);
  await tap('#continue');await tap('#start');await p.waitForFunction(()=>!busy);
  assert.deepEqual(await balances(),[9,3,10,1,true]);
  await tap('#start');await iron();assert.deepEqual(await balances(),[9,0,0,2,true]);
  await start();await fight('first');
  assert(await ev(()=>game.over&&!game.win&&S.defeat&&Q('#goSmith')!==null));
  await tap('#goSmith');await iron();assert.deepEqual(await balances(),[8,0,0,2,false]);
  await tap('#start');
  const steel=await fight('groups');assert.deepEqual(steel,[5,0]);
  assert.deepEqual(await balances(),[9,0,20,2,false]);
  await tap('#continue');await tap('#start');await again();
  assert.deepEqual(await balances(),[9,0,0,2,true]);
  await tap('#start');assert.deepEqual(await fight('groups'),[2,0]);
  assert(await ev(()=>dialog.textContent.includes('6 golpes')));
  await tap('#continue');assert.deepEqual(await balances(),[9,0,0,2,true]);
  assert.deepEqual(err,[]);
  console.log('OK ·',wk?'WebKit':'Chrome','· guardián con 4 cohetes o 5 golpes de hierro. Parejas persistentes, cúpula y vuelta al río en 2.');
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});

'use strict';
// Emula un móvil con una partida desechable y las obras del valle terminadas.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const root=process.env.VALLE_URL||'http://127.0.0.1:'+(Number(process.argv[2])||8000)+'/';
const wk=!!process.env.WEBKIT;
(async()=>{
 const browser=wk?await webkit.launch():await chromium.launch({channel:'chrome'});
 try{
  const c=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,locale:'es-ES',reducedMotion:'reduce'});
  const p=await c.newPage(),errors=[];
  p.setDefaultTimeout(9500);
  p.on('pageerror',e=>errors.push(e.message));
  const ev=s=>p.evaluate(s=>window.__ev(s),s);
  const tap=sel=>p.locator(sel).first().tap();
  const act=(a,scope='#railScreen')=>tap(scope+' [data-rail="'+a+'"]');
  const snap=async name=>{
   if(!process.env.CAPTURAS)return;
   await p.evaluate(()=>document.fonts.ready);
   await p.screenshot({path:path.join(process.env.CAPTURAS,(wk?'wk-':'test-')+name+'.png')});
  };
  await p.goto(root+'valle.html',{timeout:45000});
  if(!wk)await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
  const wallet=await p.evaluate(()=>{
   localStorage.setItem(Journey.gameKey,JSON.stringify({lvl:1,stars:{},trainKnown:true}));
   V.dig(s,2);V.win(s,0);V.build(s,0);V.dig(s,3);V.dig(s,8);V.win(s,2);V.build(s,2);
   V.dig(s,1);V.dig(s,6);V.win(s,1);V.build(s,1);V.dig(s,7);V.color(s,'aurora');save();
   return s.coins;
  });
  await p.reload();
  await p.waitForSelector('.valleyStation');
  await snap('portada');
  assert.match(await p.locator('.story').innerText(),/Las ruedas/);
  await tap('.story .trainLink');
  await p.waitForSelector('#railScreen');
  assert.equal(await ev('S.tren.built'),0);
  assert.equal(await ev('S.coins'),150);
  await ev('S.sound=false');
  await snap('taller');
  await act('atlas');
  assert.equal(await p.locator('.rwPlace:disabled').count(),5);
  await p.evaluate(()=>Promise.all(['cobre','jardin','aurora'].map(name=>{
   const img=new Image();img.src='fuente/tren/arte/'+name+'.webp';return img.decode();
  })));
  await snap('atlas');
  await act('work');
  const reloadTrain=async()=>{
   await p.reload();await p.waitForSelector('#playCurrent');
   await tap('#homeMenu');await tap('#goValley');await tap('#railNav');await p.waitForSelector('#railScreen');
  };
  const winLevel=async()=>{
   if(await p.locator('.mission #go').isVisible())await tap('.mission #go');
   await p.waitForSelector('#play:not([hidden])');
   assert(!await p.locator('#nav').isVisible());
   for(let i=0;i<30;i++){
    await p.waitForFunction(()=>__ev('!busy||G.over'));
    const point=await ev(`(()=>{
     if(G.over)return;
     const i=Lessons.target(MINA,G,cur.lesson)[0]??MINA.scored(G)[0].i,b=$('#board').getBoundingClientRect();
     return [b.x+(i%G.W+.5)*cell,b.y+(Math.floor(i/G.W)+.5)*cell];
    })()`);
    if(!point)break;
    await p.touchscreen.tap(...point);
   }
   await p.waitForSelector('#continueMap');
   assert.equal(await ev('G.win'),true);
   assert.equal(await p.locator('.roadDetails,#wonRail').count(),0);
  };
  await act('play');await winLevel();await snap('victoria');
  assert.deepEqual(await ev('[S.lvl,S.tren.wins]'),[2,1]);
  const start=await ev('S.coins');
  await tap('#continueMap');await tap('#homeMenu');await tap('[data-n=train]');
  await snap('cobro');
  await act('build');
  assert.deepEqual(await ev('[S.lvl,S.coins,S.tren.built,S.tren.wins]'),[2,start-30,1,0]);
  await snap('montaje');await reloadTrain();
  await p.waitForSelector('#railScreen');
  assert.equal(await ev('S.tren.built'),1);
  await act('past');await tap('[data-visit="1"]');await winLevel();await tap('#continueMap');await tap('#homeMenu');await tap('[data-n=train]');
  assert.deepEqual(await ev('[S.lvl,S.tren.wins]'),[2,1]);
  await act('build');await act('work','.rwRight');await snap('cabina');
  console.log('Primer nivel, repetición y cobro verificados.');
  await act('mind');await tap('#changePrize');await tap('[data-reward=pico]');assert.equal(await ev('run.id'),'parejas');await tap('#go');
  for(let turn=0;turn<3;turn++){
   await p.waitForFunction(i=>__ev('run.i')===i&&document.querySelector('#stage:not([data-answered]) .puzzle'),turn);
   const pairs=await p.locator('.puzzle button').evaluateAll(bs=>{
    const groups={};bs.forEach((b,i)=>(groups[b.getAttribute('aria-label')]??=[]).push(i));
    return Object.values(groups).flat();
   });
   await tap('#stage .btn');
   for(const i of pairs)await p.locator('.puzzle button').nth(i).tap();
  }
  await p.waitForSelector('#ok');await snap('mente');
  assert.match(await p.locator('#sheet').innerText(),/señal para el tren/);
  await tap('#ok');
  assert.deepEqual(await ev('[S.tren.brain,S.inv.pico]'),[1,1]);
  assert.equal(await p.locator('#railScreen').count(),1);
  const state=await ev('JSON.stringify(S.tren)');
  await act('close');await tap('#homeMenu');await tap('#goValley');await p.waitForSelector('.trainWindow');await snap('valle-progreso');
  assert.match(await p.locator('.story').innerText(),/La cabina/);
  assert.equal(await p.evaluate(()=>s.coins),wallet);
  assert.equal(await p.evaluate(()=>s.sky),'aurora');
  if(!wk)await c.setOffline(true);
  await tap('#railNav');await p.waitForSelector('#railScreen');
  assert.equal(await ev('JSON.stringify(S.tren)'),state);
  console.log('Tres rondas de memoria, señal, pico, regreso y saldos independientes verificados.');
  // A partir de aquí se inyecta el material que requeriría ganar 118 partidas más.
  await ev('S.coins=4285;S.tren.wins=118;S.tren.brain=24;save();openRail()');
  for(let id=2;id<24;id++){
   if(id%4===3){
    await act('route');
    const boxes=await p.locator('#switchGrid>*').evaluateAll(bs=>bs.map(b=>b.getBoundingClientRect().width));
    assert(Math.min(...boxes)>=44);
    const route=await ev('Rail.board(S.tren).route');
    await tap('[data-rail=square][data-i="'+route[1]+'"]');await act('undo');
    assert.equal(await ev('S.tren.path.length'),1);
    await act('hint');
    if(id===3){
     await reloadTrain();await act('route');
     assert.deepEqual(await ev('S.tren.path'),route.slice(0,2));
    }
    for(const n of route.slice(2))await tap('[data-rail=square][data-i="'+n+'"]');
    assert.equal(await p.locator('#trackComplete button').count(),1);
    const aligned=await p.locator('#switchGrid>*').evaluateAll(bs=>{
     const n=Math.sqrt(bs.length),boxes=bs.map(b=>b.getBoundingClientRect());
     return boxes.every((r,i)=>i<n||Math.abs(r.top-boxes[i-n].bottom)<1);
    });
    assert(aligned,'La vía no puede quedar partida entre dos filas');
    await snap('via-'+id);
   }
   if(await ev('!!$("#trackBuild")'))await tap('#trackBuild');else await act('build');
   assert.equal(await ev('S.tren.built'),id+1);
   if(id%4===3)await snap('llegada-'+id);
   await act('work','.rwRight');
  }
  assert.deepEqual(await ev('[S.coins,S.tren.wins,S.tren.brain,S.tren.built]'),[0,0,0,24]);
  assert.equal(await ev('passOpts(2).trainMoves'),3);
  assert.deepEqual(await ev('passOpts(10).trainPowers'),[]);
  await ev('S.lvl=121;save()'); // Coincide con las 120 victorias simuladas.
  assert.deepEqual(await ev('passOpts(10).trainPowers'),['bomb','dyn']);
  assert.deepEqual(await ev('passOpts(1).trainPowers'),['bomb']);
  assert.deepEqual(await ev('passOpts(130).trainPowers'),['dyn']);
  await act('atlas');assert.equal(await p.locator('.rwPlace:disabled').count(),0);
  await snap('completo');
  await act('place');await act('work','.rwRight');
  assert.match(await p.locator('.rwRight h3').innerText(),/Servicio 1/);
  await ev('Rail.earn(S,"wins",3);Rail.earn(S,"brain");save();openRail()');
  await act('build');await reloadTrain();
  assert.deepEqual(await ev('[S.coins,S.bo.dyn,S.tren.trips,S.tren.built]'),[70,1,1,24]);
  await act('close');await tap('#homeMenu');await tap('#goValley');await p.waitForSelector('.trainWindow');
  await snap('valle-final');
  await tap('.trainWindow');await p.waitForSelector('.rwRide');
  await snap('viaje');
  assert.equal(await p.locator('.rwMachine .blueprint').count(),0);
  assert.equal(await p.locator('.rwRide button').first().isDisabled(),true);
  for(let i=1;i<6;i++)await tap('.rwRide button:last-child');
  assert.equal(await p.locator('.rwRide button').last().isDisabled(),true);
  assert.match(await p.locator('.rwRight h2').innerText(),/Cumbre Boreal/);
  await tap('.rwLeft [data-rail=place]');
  await snap('vagon');
  await tap('.rwLeft [data-rail=trip]');
  await act('work','.rwRight');
  assert.equal(await ev('S.tren.trips'),1);
  await act('paint');await tap('[data-rail=preview][data-i="2"]');
  assert.equal(await p.locator('[data-rail=apply]').count(),0);
  assert.deepEqual(await ev('[S.coins,S.tren.paint]'),[70,0]);
  await ev('S.coins=700;save()');await tap('[data-rail=preview][data-i="2"]');
  await snap('pintura');
  assert.deepEqual(await ev('[S.coins,S.tren.paint]'),[700,0]);
  await act('apply');await snap('pintado');
  assert.deepEqual(await ev('[S.coins,S.tren.paint]'),[20,2]);
  await tap('[data-rail=preview][data-i="0"]');await act('apply');
  await tap('[data-rail=preview][data-i="2"]');await act('apply');
  await p.reload();
  assert.deepEqual(await ev('[S.coins,S.tren.paint,S.tren.colors]'),[20,2,[0,2]]);
  assert.deepEqual(errors,[]);
  console.log('OK · '+(wk?'WebKit':'Chrome')+' · 24 obras, todos los trazados, mejoras, primer pedido y recarga.');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});

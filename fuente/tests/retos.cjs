'use strict';
// Navegador aislado. Solo el guardado de ensayo se monta con datos de prueba.
// VALLE_URL admite el prefijo de Pages. WEBKIT=1 prueba el motor móvil de Safari.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const root=process.env.VALLE_URL||'http://127.0.0.1:'+(Number(process.argv[2])||8000)+'/';
const wk=!!process.env.WEBKIT;
(async()=>{
 const browser=wk?await webkit.launch():await chromium.launch({channel:'chrome'});
 try{
  const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,locale:'es-ES',serviceWorkers:'block',reducedMotion:'reduce'});
  const errors=[];
  p.setDefaultTimeout(7500);
  p.on('pageerror',err=>{errors.push(err.message);console.error(err.message)});
  await p.addInitScript(()=>{
   Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>{window.copied=t}}});
  });
  const ev=s=>p.evaluate(s=>window.__ev(s),s);
  const el=s=>p.locator(s).first();
  const tap=async s=>el(s).tap();
  const text=s=>el(s).innerText();
  const gone=async s=>assert.equal(await p.locator(s).count(),0,s);
  const shot=async n=>{
   if(process.env.CAPTURAS)await p.screenshot({path:path.join(process.env.CAPTURAS,(wk?'WK-':'')+n+'.png')});
  };
  const go=async q=>{
   await p.goto(root+'?'+q,{timeout:60000});
   await p.waitForFunction(()=>window.MINA_WEB==='4.7.0'&&typeof window.__ev==='function');
   await p.evaluate(()=>document.fonts.ready);
  };
  const start=(lvl,props='')=>ev(`if(G)backToMap();if(!$('#ov').hidden)closeSheet();
    load({...fresh(),style:'cielo',sound:false,seen:true,hints:false,lvl:${lvl},${props}});applySize();save();drawMap();void 0`);
  const play=async()=>{
   await tap('#playCurrent');
   if(await p.locator('.mission #go').count())await tap('.mission #go');
   await p.waitForFunction(()=>window.__ev('!!G&&!busy'));
  };
  const exhaust=()=>ev('G.moves=0;G.over=true;save();void endLevel()');
  const solve=async(count)=>{
   await tap('#go');
   for(let j=0;j<3;j++){
    await p.waitForSelector('#stage:not([data-answered]) .memorySet');
    const order=await p.locator('.memorySet button').evaluateAll(bs=>{
     const entries={};
     bs.forEach((b,i)=>(entries[b.getAttribute('aria-label')]??=[]).push(i));
     return Object.values(entries).flat();
    });
    assert.equal(order.length,count*2);
    await tap('.memoryFooter .btn');
    for(const i of order)await p.locator('.memorySet button').nth(i).tap();
   }
   await tap('.exerciseResult #ok');
   await p.waitForFunction(()=>window.__ev('run===null'));
  };
  const stored=()=>p.evaluate(()=>localStorage.getItem('mina-brillante-v1'));
  await go('ensayo=1');
  const before=await stored();
  await start(20,'pe:27,peTotal:27,bo:{dyn:2,bomb:2,star:0}');
  await tap('#playCurrent');await gone('#go');
  assert.match(await text('.shield'),/0 de 6 PE/);await shot('escudo');
  await tap('#levelPrev');await el('#go').waitFor();await tap('#levelNext');
  assert.match(await text('#prepareShield'),/6 PE/);await shot('propuesta');
  await tap('#x');assert.deepEqual(await ev('[S.pe,S.talents,G]'),[27,[],null]);await tap('#playCurrent');
  await tap('#manualShield');await el('#atPe').waitFor();await tap('#x');await gone('#go');
  await tap('#x');await ev('startLevel(20,[],false);void 0');
  assert.deepEqual(await ev('[S.lives,S.bo.dyn,S.stats[20],G]'),[5,2,undefined,null]);
  await tap('#prepareShield');await tap('#roadNext');await el('.mission #go').waitFor();
  assert.deepEqual(await ev('[S.pe,Talents.invested(S.talents)]'),[21,6]);
  await gone('#beforeBoss');await tap('#x');await tap('#playCurrent');await tap('#beforeBoss');await el('#learnPlan').waitFor();
  await tap('#learnPlan');assert(await ev('S.pe<21&&talents().taller'));
  await tap('#go');assert.deepEqual(await ev('[cur.k, G.moves-G.L.moves]'),[20,2]);
  await p.reload();await tap('#resumeLevel');assert.equal(await ev('cur.k'),20);
  await start(20,'pe:4,peTotal:4');
  await tap('#playCurrent');assert.match(await text('#prepareShield'),/Ganar PE/);
  await tap('#prepareShield');assert.equal(await ev('run.id'),'parejas');await solve(3);
  assert.equal(await ev('S.pe'),6);await tap('#prepareShield');await tap('#roadNext');await el('.mission #go').waitFor();
  assert.equal(await ev('S.pe'),0);await el('#go').waitFor();
  console.log('OK · Escudo, compra voluntaria, ruta manual, ganar PE en Mente y volver.');
  await start(51,`pe:77,peTotal:101,aim:'titan',talents:['forja','tiempo','mina-vida1'],lives:6,stars:{50:3},
    ex:{parejas:{unlocked:4,chosen:2}},tren:{built:6},inv:{iman:3},bo:{star:2},records:{'0-50':19}`);
  await tap('#homeMenu');await tap('#mAltar');await shot('renacer');await tap('#reb');await shot('confirmacion');
  await tap('#no');await tap('#x');
  assert.deepEqual(await ev('[S.lvl,S.pe,S.talents.length,S.rb,S.rp]'),[51,77,3,0,0]);
  await tap('#homeMenu');await tap('#mAltar');await tap('#reb');await tap('#yes');
  assert.deepEqual(await ev('[S.lvl,S.vd,S.rb,S.rp,S.pe,S.talents,S.aim,S.peTotal,S.lives,MAXL]'),[1,1,1,6,0,[],undefined,101,5,5]);
  assert.deepEqual(await ev(`[S.dp[0].lvl,S.dp[0].stars[50],S.records['0-50'],S.tren.built,S.inv.iman,S.bo.star,S.ex.parejas.chosen]`),[51,3,19,6,3,2,2]);
  await tap('[data-r=r_mov]');await tap('[data-r=r_pow]');
  assert.equal(await ev('S.rp'),1);await gone('.rbuy:not([disabled])');
  await tap('#refundSouls');await tap('#no');assert.equal(await ev('S.rp'),1);
  await tap('#refundSouls');await tap('#yes');assert.equal(await ev('S.rp'),6);
  await tap('[data-r=r_mov]');await tap('#x');await p.reload();
  await tap('#homeMenu');await tap('#mAltar');await tap('#returnMine');
  assert.deepEqual(await ev('[DEP(),S.lvl,passOpts(51).echo,S.rp]'),[0,51,2,4]);
  await play();assert.equal(await ev('G.echo'),2);
  await start(61,'rb:1,vd:1,rt:Object.fromEntries(Descent.relics.map(t=>[t.id,t.price.length]))');
  await tap('#homeMenu');await tap('#mAltar');await tap('#spendSouls');assert.match(await text('.reserveNote'),/16 en reserva/);await tap('.flipBar button:last-child');
  await tap('[data-priority=r_ini]');assert.equal(await ev("rr('r_ini')"),1);
  await tap('#x');await p.reload();assert.equal(await ev("rr('r_ini')"),1);
  await tap('#homeMenu');await tap('#mAltar');await tap('#spendSouls');await tap('#refundSouls');await tap('#yes');
  assert.deepEqual(await ev('[S.rp,S.rt]'),[42,{}]);
  console.log('OK · Rechazar y aceptar el reinicio, 600 m, doble fuerza, compras y reserva.');
  await start(12);
  await play();await ev('cur.extra=1;S.trouble={k:12,d:0,n:1}');await exhaust();await tap('#stuckHelp');
  await el('.exerciseIntro').waitFor();await tap('#x');assert.equal(await ev('S.lives'),4);
  await start(31,'pe:4,ex:{parejas:{unlocked:5,chosen:3}}');
  await play();await exhaust();await tap('#changeGame');await shot('juegos');
  await tap('[data-game=parejas]');assert.equal(await ev('run.tier'),3);
  await shot('dificultad');await tap('#harder');await tap('#harder');assert(await el('#harder').isDisabled());
  await el('#go').waitFor();assert.match(await text('#go'),/\+8/);
  await tap('#go');await el('.exq').tap();assert.equal(await ev('cur.extra'),0);
  await tap('#changeGame');await tap('[data-game=parejas]');await tap('#go');
  // Se fuerzan tres fallos para verificar que el diálogo conserva la elección.
  for(let i=0;i<3;i++){await ev('resEx(false);void 0');await tap('#nx')}
  assert.equal(await ev('cur.extra'),0);await tap('#tryLower');await tap('#easier');await tap('#easier');
  assert.equal(await ev('run.tier'),2);assert.match(await text('#go'),/\+4/);
  await solve(4);
  assert.deepEqual(await ev('[G.moves,cur.extra,S.ex.parejas.chosen,S.ex.parejas.unlocked]'),[4,1,2,5]);
  await p.reload();await tap('#resumeLevel');assert.equal(await ev('G.moves'),4);await exhaust();
  await gone('#exm,#buy');await shot('agotado');await tap('#give');
  assert.equal(await ev('S.lives'),4);
  await play();await exhaust();await tap('#changeGame');await tap('[data-game=parejas]');
  assert.equal(await ev('run.tier'),2);for(let i=0;i<3;i++)await tap('#harder');
  await solve(8);assert.equal(await ev('G.moves'),8);await exhaust();assert.match(await text('#stuckHelp'),/Renacer/);
  await tap('#stuckHelp');await tap('#x');assert.equal(await ev('S.lives'),3);
  await tap('#homeMenu');await tap('#mStats');await tap('#viewPace');await shot('progreso');
  await tap('#copyPace');const summary=await p.evaluate(()=>window.copied);
  assert.match(summary,/2 rescates \(2 con ejercicio\)/);assert.match(summary,/N31.*\+8 con ejercicio/);
  await tap('#x');await tap('#x');
  await play();await exhaust();await tap('#changeGame');await tap('#buy');
  assert.deepEqual(await ev('[G.moves,cur.extra,cur.bought,S.coins]'),[3,1,1,30]);
  await exhaust();await gone('#exm,#buy');await tap('#give');
  await start(31,'talents:["rescate"],ex:{parejas:{unlocked:1,chosen:1}}');
  await play();await exhaust();await tap('#changeGame');await tap('[data-game=parejas]');
  await gone('#harder');assert.match(await text('#go'),/\+5/);
  await solve(3);
  assert.deepEqual(await ev('[S.ex.parejas.chosen,S.ex.parejas.unlocked,G.moves]'),[2,2,5]);
  await exhaust();await tap('#retry');await p.waitForFunction(()=>window.__ev('!G?.over'));await exhaust();assert.match(await text('#go'),/\+6/);
  console.log('OK · Cambiar de nivel, fallar, salir, cobrar 4, 8 y 5 movimientos, informe y recarga.');
  await start(23,'inv:{iman:7,guante:1,pico:8}');
  await ev('startLevel(23,[],false);void 0');
  for(let i=0;i<3;i++){
   await tap('[data-tool=iman]');
   const j=await ev("G.cells.findIndex(c=>c?.k==='g')");
   await tap('.tile[data-i="'+j+'"]');
   await p.waitForFunction(()=>window.__ev('!busy&&!armed'));
  }
  await p.reload();await tap('#resumeLevel');
  assert.deepEqual(await ev("[bagLeft(),toolCount('pico'),S.inv.iman,S.inv.pico]"),[0,0,4,8]);
  await gone('[data-tool=pico],#openTools');assert.equal(await ev('armed'),null);
  await ev('cur.tools.pico=1;drawTools()');await tap('[data-tool=pico]');assert.equal(await ev('armed'),'pico');
  await ev("backToMap();save()");
  const records=await p.evaluate(()=>sessionStorage.getItem('mina-brillante-v1'));
  for(const [sample,selector] of [['escudo','#prepareShield'],['renacer','#reb'],['rescate','#changeGame']]){
   await go('prueba='+sample);
   await tap(selector);
   if(sample==='escudo'){await tap('#roadNext');await el('.mission #go').waitFor()}
   if(sample==='renacer')await tap('#yes');
   if(sample==='rescate'){await tap('[data-game=parejas]');await tap('#harder');await tap('#go')}
  }
  assert.equal(await stored(),before);
  assert.equal(await p.evaluate(()=>sessionStorage.getItem('mina-brillante-v1')),records);
  assert.deepEqual(errors,[]);
  console.log('OK · Mochila, herramienta gratis y tres demostraciones independientes.');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});

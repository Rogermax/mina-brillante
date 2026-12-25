'use strict';
// Emula un teléfono. Solo usa contextos nuevos y el guardado de ensayo.
// CAPTURAS=/tmp/fotos WEBKIT=1 node fuente/tests/pulido.cjs 8800
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const root=process.env.VALLE_URL||'http://127.0.0.1:'+(Number(process.argv[2])||8000)+'/';
const wk=!!process.env.WEBKIT;
(async()=>{
 const browser=wk?await webkit.launch():await chromium.launch({channel:'chrome'});
 try{
  const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,locale:'es-ES',serviceWorkers:'block',reducedMotion:'no-preference'});
  const errors=[];p.setDefaultTimeout(7500);
  p.on('pageerror',err=>{errors.push(err.message);console.error(err.message)});
  const ev=s=>p.evaluate(s=>window.__ev(s),s);
  const el=s=>p.locator(s).first();
  const tap=s=>el(s).tap();
  const shot=async n=>{
   if(process.env.CAPTURAS)await p.screenshot({path:path.join(process.env.CAPTURAS,(wk?'WK-':'')+n+'.png')});
  };
  const still=()=>p.waitForFunction(()=>window.__ev('!busy&&G&&!cur.settling'));
  const box=sel=>el(sel).boundingBox();
  const same=(a,b,msg)=>{
   for(const k of ['x','y','width','height'])assert(Math.abs(a[k]-b[k])<.75,msg+' '+k+' '+a[k]+' → '+b[k]);
  };
  const clickTile=i=>tap('.tile[data-i="'+i+'"]');
  const start=async(lvl,fields='')=>{
   await ev(`if(G)backToMap();if(!$('#ov').hidden)closeSheet();
    load({...fresh(),style:'cielo',sound:false,lvl:${lvl},${fields}});applySize();save();drawMap();void 0`);
  };
  const go=async url=>{
   await p.goto(root+url,{timeout:45000});await p.waitForFunction(()=>!!window.__ev);
   await p.evaluate(()=>document.fonts.ready);
  };
  await go('?ensayo=1');
  assert.equal(await p.evaluate(()=>window.MINA_WEB),'4.7.0');
  // La lección no pierde estabilidad al revelar objetivos ni al cambiar el número de cifras.
  await start(1);await tap('#playCurrent');await still();
  const first=await box('#frame');
  assert.equal(await ev('G.powerTier'),0);
  for(const n of [12,10,6]){
   assert.equal(await ev('G.goal.g[0]'),n);
   await clickTile(await ev('Lessons.target(MINA,G,1)[0]'));await still();
   same(first,await box('#frame'),'Rubíes');
   assert.equal(await p.locator('.pc .mk').count(),0);
  }
  await start(3,'inv:{pico:1}');await tap('#playCurrent');await still();
  const rock=await box('#frame');
  await p.waitForTimeout(480);
  await shot('rocas');
  await ev('void hitTile(25)');
  const rays=await p.locator('.contactRay').evaluateAll(nodes=>nodes.map(el=>[+el.dataset.from,+el.dataset.to]));
  assert.equal(rays.length,2);
  assert(rays.every(([from,to])=>to-from===7));
  await p.waitForTimeout(170);await shot('onda');
  await still();assert.equal(await ev('G.goal.r'),5);
  same(rock,await box('#frame'),'Tras el golpe');
  await tap('[data-tool=pico]');assert.equal(await p.locator('.lessonDim').count(),0);
  const used=await ev('G.used');
  await clickTile(await ev("G.cells.findIndex(c=>c?.k==='r')"));await still();
  assert.deepEqual(await ev('[G.used,G.goal.r,toolCount("pico")]'),[used,4,0]);
  same(rock,await box('#frame'),'Al usar el pico');
  console.log('Posición de las gemas y golpes a dos rocas verificados.');
  await p.emulateMedia({reducedMotion:'reduce'});await p.waitForFunction(()=>window.__ev('RM'));
  // La primera visita al jefe ofrece gastar puntos. Las ayudas elegidas siguen al regresar.
  await start(10,'pe:0,bo:{dyn:2}');
  await tap('#homeMenu');assert.equal(await p.locator('.menuGrid .canLearn').count(),0);await tap('#x');
  await tap('#playCurrent');assert.equal(await p.locator('#beforeBoss').count(),0);
  await tap('#x');await start(10,'pe:10,peTotal:10,bo:{dyn:2}');
  await tap('#homeMenu');assert.equal(await p.locator('.menuGrid .canLearn').count(),1);await tap('#x');
  await tap('#playCurrent');assert(await el('#levelNext').isDisabled());
  await tap('#levelPrev');assert.equal(await el('.mission h2').innerText(),'Nivel 9');
  await tap('#levelNext');await tap('[data-b=dyn]');await tap('#beforeBoss');await tap('#starterBuy');await tap('#roadNext');
  await el('.mission #go').waitFor();assert.equal(await el('[data-b=dyn]').getAttribute('aria-pressed'),'true');
  await tap('#x');await ev('preLevel(1)');
  assert(await el('#levelPrev').isDisabled());await tap('#levelNext');assert.equal(await el('.mission h2').innerText(),'Nivel 2');
  await tap('#x');
  // La tienda, la mochila y la selección mental ofrecen exactamente los mismos poderes.
  for(const [width,height] of [[320,568],[390,844]]){
   await p.setViewportSize({width,height});
   for(const [lvl,items] of [[4,[]],[5,['dyn']],[11,['dyn','bomb']],[21,['dyn','bomb','star']]]){
    await start(lvl,'size:'+(width===320?3:1)+',pe:19,coins:1880');
    await ev('shop()');
    const report=await p.evaluate(()=>{
     const find=k=>document.querySelector('[data-item='+k+']');
     return {powers:['dyn','bomb','star'].filter(find),bottom:['guante','pico','iman'].map(k=>find(k).getBoundingClientRect().bottom),
      overflow:document.querySelector('#ov').scrollWidth-innerWidth};
    });
    assert.deepEqual(report.powers,items);
    assert(Math.max(...report.bottom)-Math.min(...report.bottom)<1,'Alineación del imán');
    assert(report.overflow<2,'Tienda a '+width);
    if(width===390&&lvl===11)await shot('tienda');
    await ev('training()');await tap('#changePrize');
    assert.deepEqual(await ev('Object.keys(BOO).filter(id=>document.querySelector("[data-reward="+id+"]"))'),items);
    await ev('preLevel(S.lvl)');
    assert.deepEqual(await ev('Object.keys(BOO).filter(id=>document.querySelector("[data-b="+id+"]"))'),items);
    await tap('#x');
   }
  }
  await start(21,'pe:10,peTotal:10');
  await tap('#homeMenu');await tap('[data-n=tree]');await tap('#toTree');
  await tap('#atSuggest');assert(await el('#atBuy').isVisible());assert.equal(await ev('S.pe'),10);
  await p.selectOption('#atSchool','2');await tap('#atView');await tap('[data-list=molde]');
  await tap('#atBuy');await tap('#atBuy');
  assert.deepEqual(await ev('[S.pe,S.talents]'),[0,['forja','rumbo','molde']]);
  await tap('#x');await tap('#homeMenu');assert.equal(await p.locator('.menuGrid .canLearn').count(),0);await tap('#x');
  await ev('startLevel(21,[],false)');await still();await shot('estrella');
  await tap('#adjustPower');await tap('[data-axis=dynV]');await tap('[data-choice=dyn]');await shot('ajustar');
  await tap('#setPower');assert.equal(await ev('G.used'),0);
  assert.equal(await p.locator('.lessonLit').count(),9);
  assert.match(await el('#helpline').innerText(),/cohete/);
  await clickTile(32);await still();
  const rocket=()=>ev('G.cells[G.firstPower].p');
  assert.equal(await rocket(),'dynV');await shot('vertical');
  await tap('#adjustPower');await tap('[data-axis=dynH]');await tap('#setPower');
  assert.equal(await rocket(),'dynH');assert.match(await el('#helpline').innerText(),/fila/);
  assert.equal(await ev('G.used'),1);await shot('horizontal');
  const old=await ev('JSON.stringify(MINA.snapshot(G))');
  await p.reload();await tap('#resumeLevel');await still();assert.equal(await ev('JSON.stringify(MINA.snapshot(G))'),old);
  const index=await ev('G.firstPower');
  assert.match(await el('.tile[data-i="'+index+'"]').getAttribute('aria-label'),/horizontal/);
  await clickTile(index);await still();assert.equal(await ev('G.used'),2);
  console.log('Navegación, inversión, tienda, poderes y orientación verificadas.');
  // Las cartas ocupan los mismos rectángulos antes, durante y después de un error.
  await p.emulateMedia({reducedMotion:'no-preference'});
  await p.waitForFunction(()=>!window.__ev('RM'));
  for(const [width,height,d] of [[320,568,10],[390,844,1]]){
   await p.setViewportSize({width,height});
   await start(3,'size:'+(width===320?3:1)+',ex:{parejas:{d:'+d+',plays:0,ok:0,hist:[]}}');
   await tap('#homeMenu');await tap('[data-n=mind]');assert.equal(await ev('run.id'),'parejas');await tap('#go');
   for(let round=0;round<3;round++){
    await p.waitForFunction(i=>window.__ev('run.i')===i&&document.querySelector('#stage:not([data-answered]) .memorySet'),round);
    const grid='.memorySet';
    const pairs=await p.locator(grid+' button').evaluateAll(bs=>{
     const by={};bs.forEach((b,i)=>(by[b.getAttribute('aria-label')]??=[]).push(i));
     return Object.values(by);
    });
    const pos=await box(grid);
    const card=i=>p.locator(grid+' button').nth(i).tap();
    if(!round&&width===390)await shot('parejas-abiertas');
    await tap('#stage .btn');await p.waitForTimeout(260);
    same(pos,await box(grid),'Tapadas');
    if(!round){
     if(width===390)await shot('parejas-tapadas');
     await card(pairs[0][0]);await card(pairs[1][0]);
     same(pos,await box(grid),'Pareja fallida');await p.waitForTimeout(1560);
     same(pos,await box(grid),'Después del fallo');
    }
    for(const pair of pairs)for(const i of pair)await card(i);
    same(pos,await box(grid),'Parejas encontradas');
    if(round===2){
     assert.equal(await p.locator('#ok').count(),0);
     assert.match(await el('#fb').innerText(),/Último acierto/);
     assert.equal(await ev('Journey.read(KEY).inv.pico'),1);
     if(width===320){await p.reload();assert.equal(await ev('S.inv.pico'),1)}
     else{await p.waitForTimeout(510);await shot('parejas-ganadas');await p.waitForSelector('#ok');assert.equal(await ev('S.inv.pico'),1)}
    }
   }
  }
  // Aislamos el caso de la última casilla congelada en una esquina del 92.
  // El imán gratuito se propone sin consumirlo y la pista se borra al armarlo.
  await start(92,'hints:true');
  await ev(`startLevel(92,[],false);
    // El nivel también pide un color desde la 4.1. Ya se ha recogido.
    G.goal.g={};G.ice.fill(0);G.ice[55]=1;G.goal.i=1;
    for(let i=0;i<56;i++)G.cells[i]={id:G.cells[i].id,k:'g',c:i%5};
    G.cells[1].c=0;cur.tools={pico:0,guante:0,iman:1};drawTools();
    applySnap(G.cells,true);drawIce();idle();void 0`);
  await p.waitForSelector('[data-tool=iman].hintTool',{timeout:11500});
  assert.equal(await ev('cur.tools.iman'),1);
  assert.match(await el('#helpline').innerText(),/imán gratis/);
  await tap('[data-tool=iman]');await clickTile(55);await still();
  assert.equal(await ev('cur.tools.iman'),0);
  assert.equal(await p.locator('.hintTool').count(),0);
  assert(await ev('MINA.scored(G)[0].direct'));
  await clickTile(54);await p.waitForSelector('#nextLevel');
  assert.equal(await ev('S.lvl'),93);
  await start(8);await ev("room('agua')");
  for(const i of await ev("S.rooms.agua.board.pipes.flatMap((p,i)=>S.rooms.agua.board.goal[i]!==p?[i]:[])"))await tap('[data-pos="'+i+'"]');
  await p.waitForSelector('.miniSuccess');
  assert.equal(await p.locator('#roomNext').count(),0);
  assert.equal(await ev('Journey.read(KEY).rooms.agua.level'),2);
  await p.waitForTimeout(940);await shot('ole');assert(await el('#roomBoard').isVisible());
  await p.waitForSelector('#roomNext');assert.equal(await ev('S.rooms.agua.level'),2);
  // La demostración pública no toca ninguna de las dos partidas.
  const snapshot=()=>p.evaluate(()=>[sessionStorage.getItem('mina-brillante-v1'),localStorage.getItem('mina-brillante-v1')]);
  const saved=await snapshot();
  await go('?prueba=forja');await p.waitForSelector('#adjustPower');await still();
  assert.equal(await p.locator('.lessonLit').count(),9);
  await tap('#adjustPower');await tap('[data-choice=bomb]');await tap('#setPower');await clickTile(32);await still();
  assert.equal(await rocket(),'bomb');assert.deepEqual(await snapshot(),saved);
  await tap('#bQuit');assert.equal(await el('#leave').innerText(),'Volver a mis niveles');
  assert.deepEqual(errors,[]);
  console.log('OK · '+(wk?'WebKit':'Chrome')+' · Posiciones estables, último movimiento visible y premios guardados una vez.');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});

'use strict';
// Ensaya solo la navegación y los cobros. Se resuelve artificialmente el final de
// cada tablero de gemas. camino.cjs y recorrido.cjs sí juegan las fichas.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const root=process.env.VALLE_URL||'http://127.0.0.1:'+(Number(process.argv[2])||8000)+'/';
const wk=!!process.env.WEBKIT;
const engine=wk?'WebKit':'Chrome';
(async()=>{
 const b=wk?await webkit.launch():await chromium.launch({channel:'chrome'});
 try{
  const p=await b.newPage({viewport:{width:360,height:640},isMobile:true,hasTouch:true,locale:'es-ES',reducedMotion:'reduce',serviceWorkers:'block'});
  const errors=[];
  p.on('pageerror',err=>errors.push(err.message));
  p.setDefaultTimeout(5800);
  await p.addInitScript(()=>{
   let seed=21766;
   Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
   const real=window.setTimeout;
   window.setTimeout=(cb,ms,...a)=>real(cb,Math.min(ms,40),...a);
  });
  await p.goto(root+'?ensayo=1',{timeout:45000});await p.waitForSelector('#playCurrent');await p.evaluate(()=>document.fonts.ready);
  const el=s=>p.locator(s).first(),ev=s=>p.evaluate(s=>window.__ev(s),s);
  const tap=sel=>el(sel).tap();
  const shown=sel=>el(sel).isVisible();
  const check=async name=>{
   const overflow=await ev(`(()=>{
    const o=$('#ov').hidden?document.scrollingElement:$('#ov');
    return [o.scrollWidth-o.clientWidth,o.scrollHeight-o.clientHeight];
   })()`);
   assert(overflow.every(x=>x<=1),name+' se sale '+overflow);
   if(process.env.CAPTURAS)await p.screenshot({path:path.join(process.env.CAPTURAS,engine+'-'+name+'.png')});
  };
  const reset=async(props,clear=true)=>{
   await ev(`if(G)backToMap();run=null;closeSheet();${clear?'Journey.storage().removeItem(Journey.valleyKey);':''}
     load({...fresh(),style:'cielo',sound:false,seen:true,hints:false,${props}});applySize();save();drawMap();void 0`);
  };
  const active=async k=>{try{
   await p.waitForFunction(()=>window.__ev('!!$("#roadNext,.exerciseResult #ok")||!!G&&!busy&&!cur.closed&&$("#ov").hidden||!!$(".mission")&&!$("#ov").hidden'));
   if(await shown('#roadNext,.exerciseResult #ok'))await tap('#roadNext,.exerciseResult #ok');
   await p.waitForFunction(()=>window.__ev('!!G&&!busy&&!cur.closed&&$("#ov").hidden||!!$(".mission")&&!$("#ov").hidden'));
   if(await shown('#prepareShield')){
    const before=await ev('Talents.invested(S.talents)');
    await tap('#prepareShield');await tap('#roadNext');await p.waitForSelector('.mission #go');
    assert(await ev('Talents.invested(S.talents)')>before,'El plan debe romper el escudo sin visitar el árbol');
   }
   if(await shown('.mission #go'))await tap('.mission #go');
   await p.waitForFunction(()=>window.__ev('G&&!busy&&!cur.closed&&$("#ov").hidden'));
   assert.equal(await ev('cur.k'),k);
  }catch(e){
   console.error(k,errors,await ev('[cur?.k,G?.over,busy,cur?.closed,S.lvl,$("#ov").hidden,$("#sheet").innerText.slice(0,200)]'));
   throw e;
  }
  };
  const won=async k=>{
   await active(k);
   await ev('G.over=G.win=true;G.moves=0;G.used=8;endLevel()');
   if(k==='e')return;
   await p.waitForSelector('#nextLevel');
   assert.equal(await p.locator('.simpleWin .roadPlay').count(),1);
   return p.locator('.winGift').count().then(n=>n?el('.winGift').getAttribute('data-unlock'):'');
  };
  const solve=async(rounds=1)=>{
   for(let j=0;j<rounds;j++){
    await p.waitForSelector('#stage:not([data-answered]) .memorySet');
    const order=await p.locator('.memorySet button').evaluateAll(bs=>{
     const entries={};
     bs.forEach((b,i)=>(entries[b.getAttribute('aria-label')]??=[]).push(i));
     return Object.values(entries).flat();
    });
    await tap('.memoryFooter .btn');
    for(const i of order)await p.locator('.memorySet button').nth(i).tap();
   }
  };
  const ride=async()=>{
   for(let j=0;j<3;j++){
    await p.waitForSelector('#stage:not([data-answered]) .route');
    const order=await ev(`(()=>{
     const names=[...document.querySelectorAll('.route button')].map(b=>b.ariaLabel.split(',')[0]);
     const at=key=>names.flatMap((n,i)=>n===key?[i]:[]);
     return solveRoute({n:Math.sqrt(names.length),rocks:at('Roca'),gems:at('Rubí'),start:at('Vagoneta')[0],exit:at('Cofre')[0]});
    })()`);
    for(const i of order.slice(1))await p.locator('.route button').nth(i).tap();
   }
  };
  const water=async()=>{
   const moves=await ev(`(()=>{const b=Rooms.water(2);return b.pipes.flatMap((v,i)=>Array(Rooms.rotations(v,b.goal[i])).fill(i))})()`);
   for(const i of moves)await tap('[data-pos="'+i+'"]');
  };
  const valley=()=>ev('Journey.read(Journey.valleyKey)');
  const built=async n=>assert.deepEqual((await valley()).built,Array.from({length:n},(_,i)=>i));
  const route=async()=>{
   await check('via-en-campana');
   const [track,from,coins,price]=await ev('[Rail.board(S.tren).route,S.tren.path.length,S.coins,Rail.status(S).q.price]');
   for(const i of track.slice(from))await tap('[data-rail=square][data-i="'+i+'"]');
   assert.equal(await ev('S.coins'),coins);
   await tap('#trackBuild');
   assert.equal(await ev('S.coins'),coins-price);
  };
  const real=()=>p.evaluate(()=>[localStorage.getItem('mina-brillante-v1'),localStorage.getItem('valle-de-las-estrellas-prueba-v1')]);
  const before=await real();
  await reset('lvl:201,pe:396,peTotal:396,rb:1,vd:0');
  await tap('#playCurrent');assert.equal(await won(201),'tree');await check('veterano');
  const first=await ev('[S.pe,S.coins]');
  await tap('#nextLevel');await active(202);
  assert.deepEqual(await ev('[S.pe,S.coins,S.talents,S.roadWins]'),[...first,[],1]);
  await ev('backToMap();preLevel(201)');
  assert.equal(await won(201),'');assert.equal(await ev('S.roadWins'),1);
  await reset('lvl:201,pe:80,talents:["tiempo"],tren:{built:3,wins:4,brain:2}');
  await tap('#playCurrent');assert.equal(await won(201),'valley');
  await tap('#nextLevel');await active(202);assert.deepEqual(await valley(),{});
  console.log('OK · Nivel 201 con y sin talentos, saltar sin gasto, repetir sin ofertas.');
  await reset('lvl:1');
  await tap('#playCurrent');
  const log=[],groups={};
  for(let k=1;k<=61;k++){
   const id=await won(k);
   if(id){
    log.push(k+' '+id);groups[id]=(groups[id]||0)+1;
    if(!['dyn','star','bomb','mind'].includes(id))await check('visita-'+k+'-'+id);
   }
   const [cash,uses,part,price]=await ev('[S.coins,S.roadWins,S.tren.built,Rail.status(S).q.price]');
   assert.equal(uses,k);
   await tap('.simpleWin .roadPlay');
   if(id==='mind')await solve();
   if(id==='events'){await won('e');await tap('#seasonLeave')}
   if(id==='altar'){
    await check('bajada');
    await tap('#reb');await tap('#no');await tap('#keepGoing');
    assert.equal(await ev('S.rb'),0);
   }
   if(id==='pet')assert.deepEqual(await ev('[S.pet,S.coins]'),['topo',cash-350]);
   if(id==='signal'){
    const pref=await ev('preferredGame()');
    if(await ev('run.id')==='ruta'){await tap('#go');await ride()}
    else{
     await tap('#changeGame');await tap('[data-game=parejas]');await tap('#go');await solve(3);
    }
    await tap('#ok');await p.waitForSelector('#finishPart');await check('nueva-senal');
    assert.equal(await ev('preferredGame()'),pref);
    await tap('#finishPart');
   }
   if(id==='train'||id==='signal'){
    if(await shown('#switchGrid'))await route();
    assert.deepEqual(await ev('[S.tren.built,S.coins]'),[part+1,cash-price]);
   }
   if(id==='valley'){
    if(await shown('#roomBoard')){
     await check('molino');await water();
     await p.waitForSelector('#buildSite');await check('materiales');
     assert.deepEqual((await valley()).won,[0,1]);
     await built(1);await tap('#buildSite');await built(2);
    }else if(await shown('.memorySet')){
     await check('cupula');await solve();await tap('#buildSite');await built(3);
    }else await built(1);
    assert.equal(await ev('S.coins'),cash);
   }
   await active(k+1);
   if(k%20===0)console.log('Nivel '+k+' · '+log.splice(0).join(', '));
  }
  for(const id of ['mind','tree','dyn','bomb','star','pet','events','altar','train','signal'])assert(groups[id],id);
  assert.equal(groups.pet,1);assert.equal(groups.valley,3);
  assert.equal(await ev('passOpts(60).village.star'),1);
  console.log('OK · Solo el botón principal en 61 victorias, sin abrir el menú ni reiniciar la partida.');
  const bridge=await ev(`(()=>{const s=Valley.create();Valley.dig(s,2);Valley.win(s,0);Valley.build(s,0);
   return {...s,rounds:{2:{study:true}},playing:2}})()`);
  await reset('lvl:33,roadWins:32,pe:80');
  await ev('Journey.storage().setItem(Journey.valleyKey,JSON.stringify('+JSON.stringify(bridge)+'))');
  await tap('#playCurrent');assert.equal(await won(33),'valley');await tap('#discover');await water();await tap('#x');
  const solved=await valley();
  assert.deepEqual(solved.won,[0,1]);assert.deepEqual(solved.built,[0]);
  assert.deepEqual(solved.rounds,bridge.rounds);assert.equal(solved.playing,2);
  await reset('lvl:57,roadWins:56,pe:80',false);
  await tap('#playCurrent');assert.equal(await won(57),'valley');
  assert.match(await el('#discover').innerText(),/150 materiales/);
  await tap('#discover');await built(2);
  assert.equal((await valley()).coins,solved.coins-150);
  await reset('lvl:13,roadWins:12,pe:80,coins:909,tren:{built:3,wins:2,brain:1}');
  await tap('#playCurrent');assert.equal(await won(13),'train');await tap('#discover');
  const [i,bank]=await ev('[Rail.board(S.tren).route[1],S.coins]');
  await tap('[data-rail=square][data-i="'+i+'"]');await tap('#x');await active(14);
  assert.deepEqual(await ev('[S.tren.built,S.tren.path.length,S.coins]'),[3,2,bank]);
  await ev('backToMap();openRail()');await tap('[data-rail=route]');await route();
  assert.equal(await ev('passOpts(15).trainMoves'),1);
  console.log('OK · El valle guarda la pieza sin cobrar y el tren conserva la vía a medias.');
  await reset('lvl:13');
  await tap('#playCurrent');await active(13);
  await ev('G.moves=0;G.over=true;endLevel()');await tap('#go');await solve(2);
  await p.waitForFunction(()=>window.__ev('run.i===2')&&document.querySelector('#stage:not([data-answered]) .memorySet'));
  await ev('resEx(false,"Esta vez no.")');await p.waitForSelector('#nx');
  assert.deepEqual(await ev('[cur.extra,G.moves,S.ex.parejas.ok]'),[1,3,1]);
  await tap('#nx');await active(13);
  assert.deepEqual(await ev('[cur.extra,G.moves,S.ex.parejas.ok]'),[1,3,1]);
  assert.deepEqual(await real(),before);
  assert.deepEqual(errors,[]);
  console.log('OK · Dos aciertos y un fallo dan un solo rescate en el mismo tablero.');
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});

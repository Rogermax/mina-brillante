'use strict';
// Chrome o WEBKIT=1. Usa la partida de ensayo en una pestaña aislada.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const root=process.env.VALLE_URL||'http://127.0.0.1:'+(Number(process.argv[2])||8000)+'/';
const wk=!!process.env.WEBKIT;
(async()=>{
 const browser=wk?await webkit.launch():await chromium.launch({channel:'chrome'});
 try{
  const p=await browser.newPage({viewport:{width:360,height:640},isMobile:true,hasTouch:true,locale:'es-ES',serviceWorkers:'block',reducedMotion:'reduce'});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(process.env.VALLE_URL?30000:8000);
  const ev=s=>p.evaluate(s=>window.__ev(s),s);
  const tap=sel=>p.locator(sel).tap();
  const ready=()=>p.waitForFunction(()=>window.__ev('!!G&&!busy&&!G.over'));
  const turn=async expr=>{
   const i=await ev(expr);
   assert(i>=0,expr);
   await tap(`.tile[data-i="${i}"]`);await ready();
  };
  const enter=async(...powers)=>{
   await tap('#prepare');
   for(const id of powers)await tap('[data-b='+id+']');
   await tap('#go');await ready();
   assert.equal(await ev('G.used'),0);
  };
  const prompt=async (button,pattern,photo)=>{
   await tap(button);
   assert.match(await p.locator('#sheet').innerText(),pattern);
   assert(await p.locator('#leave').evaluate(el=>el.getBoundingClientRect().bottom<=innerHeight));
   if(photo&&process.env.CAPTURAS)await p.screenshot({path:process.env.CAPTURAS+'/'+photo+'.png'});
  };
  const saved=()=>ev('JSON.parse(Journey.storage().getItem(KEY))');
  const full={dyn:2,bomb:2,star:2};
  const untouched=async()=>{
   const s=await saved();
   assert.equal(s.pending,undefined);
   assert.deepEqual([s.lives,s.lifeT,s.streak,s.bo,s.stats,s.pace||[]],[5,0,3,full,{},[]]);
  };
  await p.addInitScript(()=>{
   let seed=21766;
   Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  });
  await p.goto(root+'?ensayo=1');
  await ev('S.lvl=31;S.bo={dyn:2,bomb:2,star:2};S.streak=3;S.inv.pico=1;S.sound=false;save();drawMap()');

  // Una gema suelta, elegir una herramienta y cancelar la salida no son jugadas.
  await enter('dyn','bomb','star');
  assert.equal(await ev('G.bIds.length'),4,'También hay un cohete de la racha');
  assert.deepEqual((await saved()).bo,full);
  await turn("G.cells.findIndex((c,i)=>c?.k==='g'&&!G.ice[i]&&MINA.group(G,i).length===1)");
  await tap('[data-tool=pico]');
  await prompt('#bQuit',/No pierdes vidas ni poderes/,'antes');
  await tap('#stay');assert.equal(await ev('G.used'),0);
  await p.reload();await prompt('#stopLevel',/No pierdes vidas ni poderes/);
  await tap('#leave');await untouched();
  await p.reload();await p.waitForSelector('#playCurrent');await untouched();
  assert.equal(await ev('S.inv.pico'),1);

  // La acción automática de la mascota y un tablero sin poderes elegidos.
  await ev("S.pet='topo';S.pets.topo=1");
  await enter();
  await p.waitForFunction(()=>window.__ev('cur.molePlayed&&!busy'));
  assert.equal(await ev('G.used'),0);
  await prompt('#bQuit',/Salir sin perder vidas/);
  await tap('#leave');await untouched();
  await ev("S.pet=''");

  // Un pico de la mochila se consume. Incluso si dispara el cohete, no gasta turno.
  await enter('dyn');
  const starter='G.cells.findIndex(c=>c?.id===cur.invIds[0])';
  await tap('[data-tool=pico]');await turn(starter);
  assert.deepEqual(await ev('[G.used,S.inv.pico]'),[0,0]);
  await tap('#bQuit');await tap('#leave');await untouched();

  // Primera jugada de grupo. La reserva se cobra una vez aunque se recargue.
  await enter('bomb','star');
  await p.reload();await tap('#resumeLevel');await ready();
  const group='MINA.candidates(G).find(x=>x.grp).i';
  await turn(group);
  const after={dyn:2,bomb:1,star:1};
  assert.deepEqual(await ev('[G.used,S.bo,st(31).a,st(31).ah]'),[1,after,1,1]);
  await p.reload();await tap('#resumeLevel');await ready();
  await turn(group);
  await prompt('#bQuit',/Perderás una vida y los poderes/,'despues');
  await tap('#leave');
  const lost=await saved();
  assert.deepEqual([lost.lives,lost.streak,lost.bo,lost.stats[31].a,lost.pace.length,lost.pace[0].quit],[4,0,after,1,1,true]);
  assert.equal(lost.pending,undefined);

  // Un poder activado como primer toque también cuenta aunque se recupere el movimiento.
  await enter('dyn');
  const before=await ev('G.turnCharge=.99;G.talents.soplo=1;G.moves');
  await turn(starter);
  assert.deepEqual(await ev('[G.used,G.moves]'),[1,before]);
  await p.reload();await prompt('#stopLevel',/Perderás una vida/);
  await tap('#leave');await p.reload();
  assert.deepEqual(await ev('[G,S.lives,S.bo.dyn,st(31).a,S.pace.length]'),[null,3,1,2,2]);
  // Si el jugador agota los movimientos, conserva los poderes que no activó.
  await enter('star');
  await ev('G.moves=1');
  await tap(`.tile[data-i="${await ev(group)}"]`);
  await tap('#give');
  assert.deepEqual(await ev('[S.lives,S.bo.star,st(31).a]'),[2,1,3]);

  // Se puede ganar con un pico antes de gastar turnos. La devolución de la
  // bomba sin utilizar no debe crear otra en la mochila.
  await ev('S.inv.pico=1');
  await enter('bomb');
  const target=await ev(`(()=>{
   const i=G.cells.findIndex((c,j)=>c?.k==='g'&&!G.ice[j]);
   G.goal={g:{[G.cells[i].c]:1},r:0,n:0,i:0,k:0,l:0,b:0};G.moves=1;
   return i;
  })()`);
  await tap('[data-tool=pico]');await tap(`.tile[data-i="${target}"]`);
  await tap('#continueMap');await p.reload();
  assert.deepEqual(await ev('[S.lvl,S.lives,S.bo.bomb,S.inv.pico,st(31).a,st(31).w]'),[32,2,1,0,4,1]);

  // Salir del primer tablero del maratón no da premios. Tras un tramo,
  // el tablero nuevo empieza a cero pero se contabiliza el tramo ganado.
  const coins=await ev('S.coins');
  await ev('maraton()');await tap('#go');await tap('#bQuit');await tap('#leave');
  assert.deepEqual(await ev('[G,S.coins,S.lives]'),[null,coins,2]);
  await ev('maraton()');await tap('#go');await ev('G.over=G.win=true;endLevel()');
  await tap('#bQuit');await tap('#leave');await tap('#end');
  assert.deepEqual(await ev('[G,S.marBest,S.coins]'),[null,1,coins+8]);
  assert.deepEqual(errors,[]);
  console.log('OK ·',wk?'WebKit':'Chrome','· Salida antes y después de jugar, poderes, racha, topo, pico, recargas y movimiento recuperado.');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});

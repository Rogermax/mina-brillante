'use strict';
// Empezar con las obras de Tomás e Inés terminadas, jugar hasta el final
// y volver al río. Permite guardar capturas del viaje con CAPTURAS.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const wk=!!process.env.WEBKIT;
const url=process.env.PRUEBA_URL||'http://127.0.0.1:8842/prueba/';
(async()=>{
 const b=wk?await webkit.launch():await chromium.launch({channel:'chrome'});
 try{
  const p=await b.newPage({viewport:{width:390,height:844},serviceWorkers:'block',isMobile:true,hasTouch:true,locale:'es-ES',reducedMotion:process.env.ANIMACION?'no-preference':'reduce'});
  const err=[];p.on('pageerror',e=>err.push(e.message));p.setDefaultTimeout(11000);
  const tap=s=>p.locator(s).first().tap(),ev=fn=>p.evaluate(fn);
  const again=async()=>{await p.reload({timeout:30000});await ev(()=>document.fonts.ready)};
  const save=()=>ev(()=>localStorage.getItem('mb-olvidado-v1'));
  const ready=()=>p.waitForFunction(()=>!busy);
  const option=k=>tap('[data-answer="'+k+'"]');
  const verdict=async()=>{await p.waitForSelector('.verdict~#continue');await p.waitForTimeout(450);await tap('.verdict~#continue');await p.waitForFunction(()=>!Q('.verdict'))};
  const photo=async name=>{
   if(!process.env.CAPTURAS)return;
   await p.waitForTimeout(475);
   await p.screenshot({path:path.join(process.env.CAPTURAS,name+'.png')});
  };
  await p.goto(url,{timeout:35000});
  await ev(()=>{
   localStorage.setItem('mina-brillante-v1','partida normal');
   localStorage.setItem('mb-olvidado-v1',JSON.stringify({version:1,done:18,coins:0,stone:0,wood:0,restored:true,tier:2,records:{6:6,7:7,8:5},large:false,sound:false,paid:true,axe:true,grove:12,cut:[],bridge:true,stars:true,
    north:{iron:0,wheel:true,job:'',tools:{wood:true,forge:true},saw:true,sluice:true,running:true}}));
  });
  await again();await tap('#start');await again();
  const turn=async()=>{
   const at=await ev(()=>ORE.suggest(game)[0]);assert(Number.isInteger(at));
   await tap('[data-tile="'+at+'"]');await ready();
  };
  let next=18;
  for(const [i,total] of [3,4,5,5,6,7].entries()){
   const name=await ev(()=>Q('.roadText span').textContent);await photo('p'+i+'a');
   assert.equal(await ev(()=>S.north.diamonds||0),i);
   await tap('#start');
   for(let j=0;j<total;j++){
    assert.deepEqual(await ev(()=>[game.index,game.L.station,game.strength,game.moves-game.L.moves-(S.lucky||0)]),[next,i,i>=2?12:9,i>=4?1:0]);
    if(i===0&&j===0){
     await tap('#back');await tap('#start');await turn();
     const g=await save();await again();assert.equal(await ev(()=>game.used),1);assert.equal(await save(),g);
    }
    if(i===0&&j===2)await photo('p0c');
    for(let k=0;k<24&&await ev(()=>!!game&&!game.over);k++)await turn();
    assert.equal(await ev(()=>S.done),++next,'Falló la galería '+next);
    assert(await ev(()=>Q('#continue')&&Q('.carriage')));
    if(i===0&&j===0){await photo('p0b');await tap('#valley');await again();await tap('#start')}
    else{
     await tap('#continue');
     // Cada cuatro victorias se elige un cofre antes de seguir.
     if(await ev(()=>!!Q('[data-chest]'))){await tap('[data-chest="1"]');await p.waitForFunction(()=>Q('#chestDone').style.visibility==='');await tap('#chestDone')}
    }
   }
   assert.equal(await ev(()=>Q('h1').textContent),name);await photo('p'+i+'d');
   if(i===1)await again();
   await tap('#start');
   // Un error no cambia el guardado ni quita los retos ya resueltos.
   const wrong=[[0,1],[0],[0,1,3],[0],[0,1,2],[0]][i],pre=await save();
   for(const k of wrong)await option(k);
   await verdict();assert.equal(await save(),pre);
   const solution=[[1,2],[1],[0,1,2],[2],[0,3,4],[2]][i];
   for(const k of solution)await option(k);
   await verdict();assert.equal(await ev(()=>S.north.stop),1);
   // Salir y volver a abrir sigue en el segundo reto, el pedido de Tomás.
   await p.waitForFunction(()=>!!ordering);await tap('#back');await again();
   assert.equal(await ev(()=>S.north.stop),1);await tap('#start');await photo('p'+i+'t');
   const tools=await ev(()=>ordering.r.seq);assert.equal(tools.length,[3,3,4,4,5,5][i]);
   await p.locator('[data-tool="'+tools[0]+'"]').tap({force:true});assert.equal(await ev(()=>ordering.r.step),0);
   await tap('#orderAction');
   for(const k of tools)await tap('[data-tool="'+k+'"]');
   await verdict();assert.equal(await ev(()=>S.north.stop),2);
   // El último es un tiro de Inés. Fallarlo tampoco cuesta nada.
   await p.waitForFunction(()=>!!shooting);await photo('p'+i+'s');
   const before=await save();
   if(i<2){
    await p.locator('.targetRock').first().tap();
    assert.match(await ev(()=>Q('#hint').textContent),/no se encienden/);
    const miss=await ev(()=>shooting.g.cells.findIndex((c,k)=>c?.k==='p'&&k!==shooting.g.aim));
    await tap('[data-tile="'+miss+'"]');await verdict();assert.equal(await save(),before);
    await p.waitForFunction(()=>!!shooting&&!shooting.finished);
   }
   await tap('[data-tile="'+await ev(()=>shooting.g.aim)+'"]');
   await p.waitForSelector('.verdict');await photo('p'+i+'v');
   assert.deepEqual(await ev(()=>[S.north.diamonds,S.north.stop??0,!!S.fuse,S.range??null]),[i+1,0,false,null]);
   await verdict();
   await again();await photo('p'+i+'e');
   console.log('OK ·',name,next,'galerías');
   await tap('#start');await ready();
  }
  assert.equal(next,48);assert.equal(await ev(()=>S.tier),3);
  await again();await photo('p6a');
  await tap('#start');await turn();assert(await ev(()=>S.north.secret));
  assert.equal(await ev(()=>S.records[6]),6);
  await photo('p6b');await tap('#continue');await again();await photo('p6c');
  const final=await save();await p.getByRole('button',{name:'Volver a jugar',exact:true}).tap();await tap('#again');
  assert.equal(await ev(()=>game.index),47);
  for(let k=0;k<23&&await ev(()=>!!game&&!game.over);k++)await turn();
  await tap('#continue');assert.equal(await save(),final);
  for(const direct of ['tren','diamante']){
   await p.goto(url+'?probar='+direct);await tap('#start');await ready();assert.equal(await save(),final);
  }
  assert.equal(await ev(()=>localStorage.getItem('mina-brillante-v1')),'partida normal');
  assert.deepEqual(err,[]);
  console.log('OK ·',wk?'WebKit':'Chrome','· tren completo, recargas, 30 galerías, 18 retos de estación, mejoras, diamante y paso oculto.');
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});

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
    assert.deepEqual(await ev(()=>[game.index,game.L.station,game.strength,game.moves-game.L.moves]),[next,i,i>=2?12:9,i>=4?1:0]);
    if(i===0&&j===0){
     await tap('#back');await tap('#start');await turn();
     const g=await save();await again();assert.equal(await ev(()=>game.used),1);assert.equal(await save(),g);
    }
    if(i===0&&j===2)await photo('p0c');
    for(let k=0;k<24&&await ev(()=>!!game&&!game.over);k++)await turn();
    assert.equal(await ev(()=>S.done),++next,'Falló la galería '+next);
    assert(await ev(()=>Q('#continue')&&Q('.carriage')));
    if(i===0&&j===0){await photo('p0b');await tap('#valley');await again();await tap('#start')}
    else await tap('#continue');
   }
   assert.equal(await ev(()=>Q('h1').textContent),name);await photo('p'+i+'d');
   if(i===1)await again();
   await tap('#start');
   if(i===0||i===1){
    const pre=await save();
    await option(0);if(i===0)await option(1);
    await p.waitForFunction(()=>!course.locked);assert.equal(await save(),pre);
    await tap('#back');await again();await tap('#start');
   }
   const solution=[[1,2],[1],[0,3],[0],[0,2],[2]][i];
   for(const k of solution)await option(k);
   await p.waitForFunction(()=>!course);
   assert.equal(await ev(()=>S.north.diamonds),i+1);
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
  console.log('OK ·',wk?'WebKit':'Chrome','· tren completo, recargas, 30 galerías, 6 retos, mejoras, diamante y paso oculto.');
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});

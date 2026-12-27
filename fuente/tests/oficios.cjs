'use strict';
// Abrir el aserradero por ambos caminos y conservar el orden elegido al
// salir, recargar, cometer un error o volver a jugar una zona terminada.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const wk=!!process.env.WEBKIT;
const url=process.env.PRUEBA_URL||'http://127.0.0.1:8842/prueba/';
(async()=>{
 const b=wk?await webkit.launch():await chromium.launch({channel:'chrome'});
 try{
  const p=await b.newPage({viewport:{width:360,height:640},serviceWorkers:'block',isMobile:true,hasTouch:true,locale:'es-ES',reducedMotion:process.env.ANIMACION?'no-preference':'reduce'});
 // Los cofres añaden una ventana tras cada cuarta victoria; tren-valle.cjs los recorre.
 await p.addInitScript(()=>setInterval(()=>{try{if(!nightOff.includes('cofres'))nightOff.push('cofres')}catch{}},1));
  const err=[];p.on('pageerror',e=>err.push(e.message));p.setDefaultTimeout(7500);
  const tap=s=>p.locator(s).first().tap(),ev=fn=>p.evaluate(fn);
  const again=async()=>{await p.reload({timeout:30000});await ev(()=>document.fonts.ready)};
  const wallet=()=>ev(()=>[S.done,S.grove,S.coins,S.wood]);
  const save=()=>ev(()=>localStorage.getItem('mb-olvidado-v1'));
  const ready=()=>p.waitForFunction(()=>!busy);
  const option=k=>tap('[data-answer="'+k+'"]');
  const first=process.env.PRIMERO||(wk?'wood':'forge');
  await p.goto(url,{timeout:35000});
  const paths=await ev(()=>[...groves,...northWoods].map(g=>{
   const used=new Set(),memo=new Map();
   for(const [x,y,n,d]of g.logs)for(let i=0;i<n;i++){
    const a=x+i*Math.abs(bearing[d][0]),b=y+i*Math.abs(bearing[d][1]),k=a+g.size*b;
    if(used.has(k)||a<0||b<0||a>=g.size||b>=g.size)throw Error(g.name+' mal colocado');
    used.add(k);
   }
   function walk(taken){
    if(taken.length===g.logs.length)return 1;
    const k=taken.slice().sort().join();
    if(memo.has(k))return memo.get(k);
    let total=0;
    for(let i=0;i<g.logs.length;i++){
     const pick=chainCut({...g,taken,twin:true},i);
     if(!pick.length)continue;
     const next=taken.slice();
     for(const j of pick){
      if(next.includes(j)||g.logs[j][3]!==g.logs[i][3]||blocker({...g,taken:next},j)!==-1)throw Error(g.name+' cadena no válida');
      next.push(j);
     }
     total+=walk(next);
    }
    if(!total)throw Error('Sin salida en '+g.name);
    memo.set(k,total);return total;
   }
   return walk([]);
  }));
  assert.equal(paths.length,12);
  await ev(()=>{
   localStorage.setItem('mina-brillante-v1','partida normal');
   localStorage.setItem('mb-olvidado-v1',JSON.stringify({version:1,done:13,coins:12,stone:0,wood:0,restored:true,tier:2,records:{6:6,7:7,8:5},large:true,sound:false,paid:true,axe:true,grove:6,cut:[],bridge:true,stars:true,
    north:{iron:0,wheel:true,job:'',tools:{},saw:false,sluice:false,running:false}}));
  });
  await again();assert.deepEqual(await wallet(),[13,6,12,0]);
  const held=await save();
  await tap('[data-job="'+(first==='forge'?'wood':'forge')+'"]');await tap('#more');assert.equal(await save(),held);
  await tap('[data-job="'+first+'"]');
  async function study(id){
   const forge=id==='forge',solutions=forge?[[1],[2],[0]]:[[1,2],[0,3],[0,3]];
   assert.equal(await ev(()=>S.coins),12);
   await tap('#start');assert.equal(await ev(()=>S.coins),0);
   await option(0);if(!forge)await option(1);
   await tap('.verdict~#continue');
   assert.equal(await ev(()=>S.north.round),0);
   for(const [i,answer] of solutions.entries()){
    if(i===1){
     await tap('#back');await again();
     assert.deepEqual(await ev(()=>[S.coins,S.north.round,S.north.job]),[0,1,id]);
     await tap('#start');
    }
    for(const k of answer)await option(k);
    if(i<2)await p.waitForFunction(()=>!course.locked);else await tap('.verdict~#continue');
   }
   assert.deepEqual(await ev(()=>[S.coins,S.north.tools[S.north.job]]),[0,true]);
   await again();await tap('#start');
  }
  async function cut(){
   let moves=0;
   while(await ev(()=>!!forest)){
    const i=await ev(()=>nextCut(forest));
    assert(i>=0);assert(++moves<=13);
    await tap('[data-log="'+i+'"]');await ready();
   }
   await p.waitForSelector('#continue');
  }
  async function mineToEnd(){
   for(let j=0;j<20&&await ev(()=>!!game&&!game.over);j++){
    const at=await ev(()=>ORE.suggest(game)[0]);
    assert(Number.isInteger(at));await tap('[data-tile="'+at+'"]');await ready();
   }
   await p.waitForSelector('#continue');
  }
  for(const id of [first,first==='forge'?'wood':'forge']){
   await study(id);
   if(id==='forge'){
    await tap('[data-tile="0"]');assert.equal(await ev(()=>game.used),0);
    await tap('[data-tile="14"]');await ready();await again();
    assert.equal(await ev(()=>game.used),1);assert.equal(await p.locator('.bomb').count(),1);
    await tap('.square:has(.bomb)');await ready();assert(await ev(()=>game.goal.r<10));
    for(let j=0;j<5;j++){
     await mineToEnd();assert.equal(await ev(()=>S.done),14+j);await tap('#continue');
    }
   }else{
    await tap('[data-log="0"]');assert.equal(await ev(()=>S.cut.length),0);
    await tap('[data-log="1"]');await again();assert.deepEqual(await ev(()=>S.cut),[1,0,2]);
    await tap('#start');assert.equal(await p.locator('.log').count(),4);
    for(let j=0;j<6;j++){
     await cut();assert.equal(await ev(()=>S.wood),j+1);await tap('#continue');
    }
   }
   await again();assert.equal(await ev(()=>S.coins),12);
   await tap('#start');await ready();
   assert(await ev(()=>S.north.saw||S.north.sluice));
   await again();
  }
  assert.deepEqual(await wallet(),[18,12,12,0]);
  await tap('#start');await ready();await again();
  assert(await ev(()=>S.north.running));assert.deepEqual(await wallet(),[18,12,0,0]);
  const final=await save();
  const replay=async wood=>{
   await p.getByRole('button',{name:'Volver a jugar',exact:true}).tap();
   if(wood)await tap('#toGrove');
   await tap('#again');if(wood)await cut();else await mineToEnd();
   await tap('#continue');assert.equal(await save(),final);
  };
  await replay(true);await replay(false);
  await p.goto(url+'?probar=oficios');await tap('[data-job=forge]');await tap('#start');
  assert.equal(await save(),final);assert.equal(await ev(()=>localStorage.getItem('mina-brillante-v1')),'partida normal');
  assert.deepEqual(err,[]);
  console.log('OK ·',wk?'WebKit':'Chrome','· primer oficio',first,'· clases, recargas, 5 galerías, 6 claros, obras y repeticiones. Órdenes válidos',paths.slice(6).join(', '));
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});

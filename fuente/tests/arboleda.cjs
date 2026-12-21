'use strict';
// Comprobar todos los órdenes de corte y jugar la continuación con toques.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const wk=!!process.env.WEBKIT;
const url=process.env.PRUEBA_URL||'http://127.0.0.1:8842/prueba/';
(async()=>{
 const b=wk?await webkit.launch():await chromium.launch({channel:'chrome'});
 try{
  const p=await b.newPage({viewport:{width:390,height:844},serviceWorkers:'block',isMobile:true,hasTouch:true,locale:'es-ES',reducedMotion:process.env.ANIMACION?'no-preference':'reduce'});
  const err=[];p.on('pageerror',e=>err.push(e.message));p.setDefaultTimeout(7500);
  const tap=s=>p.locator(s).first().tap(),ev=fn=>p.evaluate(fn);
  const again=async()=>{await p.reload({timeout:30000});await ev(()=>document.fonts.ready)};
  await p.goto(url,{timeout:35000});
  const paths=await ev(()=>groves.map(g=>{
   const used=new Set(),memo=new Map();
   for(const [x,y,n,d]of g.logs){
    for(let i=0;i<n;i++){
     const a=x+i*Math.abs(bearing[d][0]),b=y+i*Math.abs(bearing[d][1]),k=a+g.size*b;
     if(used.has(k)||a<0||b<0||a>=g.size||b>=g.size)throw Error(g.name+' mal colocado');
     used.add(k);
    }
   }
   function walk(taken){
    if(taken.length===g.logs.length)return 1;
    const k=taken.slice().sort().join();
    if(memo.has(k))return memo.get(k);
    let total=0;
    for(let i=0;i<g.logs.length;i++){
     if(taken.includes(i)||blocker({...g,taken},i)!==-1)continue;
     total+=walk(taken.concat(i));
    }
    if(!total)throw Error('Sin salida en '+g.name);
    memo.set(k,total);return total;
   }
   return walk([]);
  }));
  await ev(()=>{
   localStorage.setItem('mb-olvidado-v1',JSON.stringify({version:1,done:7,coins:0,stone:0,restored:true,tier:1,records:{6:6},large:true,sound:false,paid:true,axe:true,wood:1,grove:1,cut:[]}));
  });
  const inventory=()=>ev(()=>[S.done,S.grove,S.wood,S.bridge,S.stone,S.coins]);
  const cutAll=async()=>{
   let moves=0;
   while(await ev(()=>!!forest)){
    const i=await ev(()=>nextCut(forest));
    assert(i>=0);assert(++moves<=12);
    await tap('[data-log="'+i+'"]');await p.waitForFunction(()=>!busy);
   }
   await p.waitForSelector('#continue');
  };
  await again();await tap('#start');
  for(let i=1;i<paths.length;i++){
   assert.equal(await ev(()=>forest.index),i);
   await cutAll();assert.deepEqual(await inventory(),[7,i+1,i+1,false,0,0]);await tap('#continue');
  }
  await tap('#start');await p.waitForFunction(()=>!busy);
  assert.deepEqual(await inventory(),[7,6,0,true,0,0]);await again();
  assert(await ev(()=>!!Q('.landscape.crossed.lit')));await tap('#more');await tap('#toGrove');await tap('#again');
  await cutAll();await tap('#continue');assert.deepEqual(await inventory(),[7,6,0,true,0,0]);
  await tap('#start');await tap('[data-tile="0"]');assert.equal(await ev(()=>game.used),0);
  await tap('[data-tile="2"]');await p.waitForFunction(()=>!busy);
  assert.equal(await ev(()=>game.cells.find(c=>c.k==='p')?.p),'dynV');
  await again();
  for(let j=0;j<12&&await ev(()=>!!game&&!game.over);j++){
   const i=await ev(()=>ORE.suggest(game)[0]);
   await tap('[data-tile="'+i+'"]');await p.waitForFunction(()=>!busy);
  }
  await p.waitForSelector('#continue');await tap('#continue');await again();
  assert.deepEqual(await inventory(),[8,6,0,true,3,10]);
  assert.deepEqual(err,[]);
  console.log('OK ·',wk?'WebKit':'Chrome','· rutas completas por claro',paths,'· puente, repetición sin duplicar, cohete y otra orilla.');
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});

'use strict';
// Comprobar la actualización desde la cámara celeste y jugar los cuatro
// mapas sin tocar el estado interno después de restaurar la partida.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const wk=!!process.env.WEBKIT;
const url=process.env.PRUEBA_URL||'http://127.0.0.1:8842/prueba/';
(async()=>{
 const b=wk?await webkit.launch():await chromium.launch({channel:'chrome'});
 try{
  const p=await b.newPage({viewport:{width:390,height:844},serviceWorkers:'block',isMobile:true,hasTouch:true,locale:'es-ES',reducedMotion:process.env.ANIMACION?'no-preference':'reduce'});
  const err=[];p.on('pageerror',e=>err.push(e.message));p.setDefaultTimeout(10500);
  const tap=s=>p.locator(s).first().tap(),ev=fn=>p.evaluate(fn);
  const again=async()=>{await p.reload({timeout:30000});await ev(()=>document.fonts.ready)};
  const save=()=>ev(()=>localStorage.getItem('mb-olvidado-v1'));
  const ready=()=>p.waitForFunction(()=>!busy);
  const star=i=>tap('[data-star="'+i+'"]');
  const photo=async name=>{
   if(!process.env.CAPTURAS)return;
   await p.waitForTimeout(425);await p.screenshot({path:path.join(process.env.CAPTURAS,name+'.png')});
  };
  await p.goto(url,{timeout:35000});
  const paths=await ev(()=>atlas.map(a=>{
   let examined=0,solved=0;
   function visit(line){
    examined++;
    if(line.length===a.stars.length){solved++;return true}
    let ok=false;
    const hint=skyTip(a,line);
    for(const n of skyOptions(a,line)){
     const result=visit(line.concat(n));ok=ok||result;
     if(hint===n&&!result)throw Error('Pista que acaba sin salida');
    }
    if(ok!==(hint!=null))throw Error('Pista incorrecta');
    return ok;
   }
   if(!visit([a.stars[0]]))throw Error(a.name);
   return [examined,solved];
  }));
  assert.deepEqual(paths.map(x=>x[1]),[1,1,1,2]);
  await ev(()=>{
   localStorage.setItem('mina-brillante-v1','partida normal');
   localStorage.setItem('mb-olvidado-v1',JSON.stringify({version:1,done:48,coins:0,stone:0,wood:0,restored:true,tier:3,records:{6:6,7:7,8:5},large:false,sound:false,paid:true,axe:true,grove:12,cut:[],bridge:true,stars:true,
    north:{iron:0,wheel:true,job:'',tools:{wood:true,forge:true,carriage:true,tip:true},saw:true,sluice:true,running:true,departed:true,diamonds:6,secret:true}}));
  });
  const step=async()=>{
   const at=await ev(()=>ORE.suggest(game).at(-1));assert(Number.isInteger(at));
   await tap('[data-tile="'+at+'"]');await ready();
  };
  const finish=async()=>{
   for(let j=0;j<24&&await ev(()=>!!game&&!game.over);j++)await step();
   assert(await ev(()=>!!Q('#continue')),await ev(()=>dialog.textContent));
  };
  await again();await photo('01-camara');await tap('#start');await again();await photo('02-crater');await tap('#start');
  let done=48;
  for(let i=0;i<4;i++){
   for(let j=0;j<[4,4,5,5][i];j++){
    assert.deepEqual(await ev(()=>[game.index,game.L.part,S.moon.count]),[done,i,i]);
    if(i===0&&j===0){
     await photo('03-lunas');
     const state=await save();
     await tap('[data-tile="7"]');await tap('#back');assert.equal(await save(),state);await tap('#start');await step();await again();
     assert.deepEqual(await ev(()=>[game.used,game.goal.r]),[1,1]);
    }
    if(i===1&&j===0)await photo('08-doble');
    if(i===2&&j===0){
     await photo('10-ocho');await step();await again();
     assert.equal(await p.locator('.square .star').count(),1);await photo('11-poder');
     await step();assert(await ev(()=>game.goal.r<6));
    }
    await finish();assert.equal(await ev(()=>S.done),++done);await tap('#continue');
   }
   if(i===0)await photo('04-elia');
   await tap('#start');
   if(i===0){
    await photo('05-carta');await star(15);assert.equal(await ev(()=>chartGame.line.length),1);
    await star(1);await star(2);await tap('#undoStar');await tap('#back');await again();await tap('#start');
    assert.deepEqual(await ev(()=>chartGame.line),[0,1]);await star(2);await star(6);await photo('06-rayo');
   }
   if(i===1){
    for(const j of [4,8,9,5,6,7,11,10])await star(j);
    assert(await ev(()=>chartGame.restartAt>0));await tap('#undoStar');
    assert(await ev(()=>skyTip(chartGame.a,chartGame.line)!=null));
   }
   if(i===3)await photo('12-dragon');
   for(let n=0;n<25&&await ev(()=>!!chartGame);n++){
    await tap('#tipStar');const pos=await ev(()=>Q('.skyDot.litTip')?.dataset.star);
    assert(pos!=null);await star(pos);await ready();if(await ev(()=>!!Q('.verdict')))await tap('.verdict~#continue');
   }
   assert.deepEqual(await ev(()=>[S.moon.count,S.moon.line.length,!!S.north.tools.starlight]),[i+1,0,i>=1]);
   await again();
   if(i===0)await photo('07-sello');if(i===1)await photo('09-ensenar');if(i===3)await photo('13-ines');
   await tap('#start');await ready();console.log('OK · carta',i+1,paths[i],done);
  }
  assert.equal(await ev(()=>S.tier),4);await again();await photo('14-acero');await tap('#start');
  assert.equal(await ev(()=>game.strength),81);await step();assert.equal(await ev(()=>game.goal.r),6);
  await photo('15-pico');await finish();assert.deepEqual(await ev(()=>[S.done,S.records[66]]),[67,3]);await tap('#continue');
  await again();await photo('16-portal');const final=await save();
  await p.getByRole('button',{name:'Volver a jugar',exact:true}).tap();await tap('#prev');await tap('#again');
  assert.equal(await ev(()=>game.index),65);await finish();await tap('#continue');assert.equal(await save(),final);
  for(const direct of ['crater','carta','estrella','acero','diamante']){
   await p.goto(url+'?probar='+direct);await tap('#start');await ready();assert.equal(await save(),final);
  }
  assert.equal(await ev(()=>localStorage.getItem('mina-brillante-v1')),'partida normal');assert.deepEqual(err,[]);
  console.log('OK ·',wk?'WebKit':'Chrome','· de 48 a 67, todas las ramas, deshacer, guardado, estrella, acero y portal.');
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});

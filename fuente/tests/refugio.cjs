'use strict';
// Recorrido real desde el portal con recargas a media obra y a medio
// encargo. Solo se coloca el guardado al principio.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const wk=!!process.env.WEBKIT;
const url=process.env.PRUEBA_URL||'http://127.0.0.1:8842/prueba/';
(async()=>{
 const b=wk?await webkit.launch():await chromium.launch({channel:'chrome'});
 try{
  const p=await b.newPage({viewport:{width:390,height:844},serviceWorkers:'block',isMobile:true,hasTouch:true,locale:'es-ES',reducedMotion:process.env.ANIMACION?'no-preference':'reduce'});
 // Los cofres añaden una ventana tras cada cuarta victoria; tren-valle.cjs los recorre.
 await p.addInitScript(()=>setInterval(()=>{try{if(!nightOff.includes('cofres'))nightOff.push('cofres')}catch{}},1));
  const err=[];p.on('pageerror',e=>err.push(e.message));p.setDefaultTimeout(10500);
  const tap=s=>p.locator(s).first().tap(),ev=fn=>p.evaluate(fn);
  const again=async()=>{await p.reload({timeout:30000});await ev(()=>document.fonts.ready)};
  const save=()=>ev(()=>localStorage.getItem('mb-olvidado-v1'));
  const ready=()=>p.waitForFunction(()=>!busy);

  const photo=async name=>{
   if(!process.env.CAPTURAS)return;
   await p.waitForTimeout(425);await p.screenshot({path:path.join(process.env.CAPTURAS,name+'.png')});
  };
  await p.goto(url,{timeout:35000});
  await ev(()=>{
   localStorage.setItem('mina-brillante-v1','partida normal');
   localStorage.setItem('mb-olvidado-v1',JSON.stringify({version:1,done:67,moon:{count:4,gift:false,line:[]},coins:0,stone:0,wood:0,restored:true,tier:4,records:{6:6,7:7,8:5},large:false,sound:false,paid:true,axe:true,grove:12,cut:[],bridge:true,stars:true,
    north:{iron:0,wheel:true,job:'',tools:{wood:true,forge:true,carriage:true,tip:true,starlight:true},saw:true,sluice:true,running:true,departed:true,diamonds:6,secret:true}}));
  });
  const step=async()=>{
   const at=await ev(()=>ORE.suggest(game).at(-1));assert(Number.isInteger(at));
   await tap('[data-tile="'+at+'"]');await ready();
  };
  const finish=async()=>{
   for(let j=0;j<24&&await ev(()=>!!game&&!game.over);j++)await step();
   assert(await ev(()=>!!Q('#continue')),await ev(()=>dialog.textContent));
  };
  await again();assert.equal(await ev(()=>Q('h1').textContent),'El portal');
  await tap('#start');await again();
  const valley=await ev(()=>JSON.stringify([S.records,S.done,S.grove,S.moon,S.north,S.stone,S.wood,S.coins]));
  let seal;
  for(let y=0;y<6;y++){
   assert.deepEqual(await ev(()=>[S.lake.built,S.lake.step]),[y,0]);
   console.log('Inicio de',y+1,await ev(()=>Q('h1').textContent));
   await photo('obra'+y);await tap('#start');
   for(let j=0;j<4;j++){
    const serial=y*4+j;
    const type=await ev(()=>routeType(lakeIndex()));
    if(type==='w'){
     await photo('bosque'+serial);
     const cut=async()=>{const i=await ev(()=>nextCut(forest));assert(i>=0);await tap('[data-log="'+i+'"]');await ready()};
     await cut();
     if(!y){
      await tap('#back');await again();await tap('#start');
      assert(await ev(()=>forest.taken.length>0&&forest.taken.length===S.lake.cut.length));
     }
     while(await ev(()=>!!forest))await cut();
     await tap('#continue');
    }else if(type==='a'){
     await photo('carta'+serial);
     const next=async()=>{
      await tap('#tipStar');await tap('.skyDot.litTip');await ready();if(await ev(()=>!!Q('.verdict')))await tap('.verdict~#continue');
     };
     await next();await next();await tap('#undoStar');await tap('#back');await again();await tap('#start');
     assert.equal(await ev(()=>chartGame.line.length),2);
     for(let k=0;k<24&&await ev(()=>!!chartGame);k++)await next();
     assert.equal(await ev(()=>chartGame),null);
     if(j<3)await tap('#start');
    }else{
     assert.equal(await ev(()=>game.L.serial),serial);
     if(serial===0){
      await photo('rocas');
      const original=await save();
      await tap('#back');await again();assert.equal(await save(),original);
      await tap('#start');await step();await again();assert.equal(await ev(()=>game.used),1);
      await tap('#back');await tap('#leave');await tap('#start');assert.equal(await ev(()=>game.used),0);
     }
     if(serial===19){
      seal=await ev(()=>JSON.stringify(game.L));await photo('sello');
     }
     await finish();if(serial===16)await photo('postal');await tap('#continue');
    }
    assert.deepEqual(await ev(()=>[S.lake.step,S.lake.cut.length,S.lake.line.length-(chartGame?1:0),!!S.lake.plan&&!forest&&!chartGame]),[j+1,0,0,false]);
   }
   await photo('lista'+y);
   await tap('#start');await ready();await again();
   assert.deepEqual(await ev(()=>[S.lake.built,S.lake.step]),[y+1,0]);
   if(y===4){
    await photo('subida');await tap('#start');
    assert.equal(await ev(()=>JSON.stringify(game.L)),seal);
    assert.equal(await ev(()=>game.strength),243);
    await step();await again();await finish();await photo('antesAhora');
    await tap('#continue');await again();assert(!await ev(()=>S.lake.trial));
   }
  }
  const done=await save();
  await tap('#more');await tap('#lakeGallery');await tap('#prev');await photo('viajes');await tap('#again');
  assert.equal(await ev(()=>game.strength),729);assert.equal(await ev(()=>JSON.stringify(game.L)),seal);
  await finish();await tap('#continue');assert.equal(await save(),done);
  assert.equal(await ev(()=>JSON.stringify([S.records,S.done,S.grove,S.moon,S.north,S.stone,S.wood,S.coins])),valley);
  for(const name of ['refugio','muelle','lago','imbuir']){
   await p.goto(url+'?probar='+name,{timeout:35000});await tap('#start');await ready();
   if(name==='refugio'){
    // Agotar las jugadas evitando el color del sello, recuperar dos con
    // memoria, perder y comprobar que el reinicio conserva la misma veta.
    const level=await ev(()=>JSON.stringify(game.L));
    const spend=async()=>{
     while(await ev(()=>!!game&&!game.over)){
      const i=await ev(()=>{
       const legal=MINA.candidates(game);
       return (legal.find(c=>c.grp&&game.cells[c.i].c!==game.L.rune)||legal[0]).i;
      });
      await tap('[data-tile="'+i+'"]');await ready();
     }
    };
    await spend();await tap('#practice');await p.waitForFunction(()=>lesson?.phase==='repeat');
    for(const k of await ev(()=>lesson.seq))await tap('[data-note="'+k+'"]');
    await tap('.verdict~#continue');await p.waitForFunction(()=>!lesson&&game.moves===2&&game.helped);
    await spend();await tap('#retry');
    assert.equal(await ev(()=>JSON.stringify(game.L)),level);
    assert.deepEqual(await ev(()=>[S.lake.step,game.used]),[0,0]);
   }
   assert.equal(await save(),done);
  }
  assert.equal(await ev(()=>localStorage.getItem('mina-brillante-v1')),'partida normal');
  assert.deepEqual(err,[]);
  console.log('OK ·',wk?'WebKit':'Chrome','· cuatro obras, 24 encargos, dos mejoras, pico, memoria, reintento, partidas guardadas y ensayos.');
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});

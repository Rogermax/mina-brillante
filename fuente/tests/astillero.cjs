'use strict';
// Jugar las cuatro reparaciones sin modificar la partida tras el arranque.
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
   localStorage.setItem('mb-olvidado-v1',JSON.stringify({version:1,done:67,lake:{built:8,light:{count:1,gift:false},step:4,cut:[],line:[],last:9,pending:8,trial:false},moon:{count:4,gift:false,line:[]},coins:0,stone:0,wood:0,restored:true,tier:4,records:{6:6,7:7,8:5},large:false,sound:false,paid:true,axe:true,grove:12,cut:[],bridge:true,stars:true,
    north:{iron:0,wheel:true,job:'',tools:{wood:true,forge:true,carriage:true,tip:true,starlight:true},saw:true,sluice:true,running:true,departed:true,diamonds:6,secret:true}}));
  });
  const tileAt=i=>tap('[data-tile="'+i+'"]');
  const play=async()=>{
   const [i,dir]=await ev(()=>{
    const j=ORE.suggest(game)[0];
    return [j,canAim(game,j)?game.cells[j].p:null];
   });
   assert(Number.isInteger(i));await tileAt(i);
   if(dir)await tap(dir==='dynV'?'#colShot':'#rowShot');
   await ready();
  };
  await again();
  for(let rank=5;rank<=8;rank++){
   assert.deepEqual(await ev(()=>[lakeRank(),S.lake.step,!!Q('.vessel')]),[rank-1,4,true]);
   await photo('antes'+rank);await tap('#start');await ready();await again();
   assert.deepEqual(await ev(()=>[lakeRank(),S.lake.step,S.lake.boatGift]),[rank,0,true]);
   await photo('barco'+rank);await tap('#start');await ready();
   const types=['cgar','hgmr','char','gcwr'][rank-5];
   for(let j=0;j<4;j++){
    const kind=types[j];
    assert.equal(await ev(()=>nextLakeTask()),kind);
    if(kind==='m'){
     const turn=async()=>{
      await tap('#lightHint');assert.equal(await p.locator('.pointHere').count(),1);
      await tap('.pointHere');await ready();if(await ev(()=>!!Q('.verdict')))await tap('.verdict~#continue');
     };
     await photo('rumbo');await turn();
     const saved=await ev(()=>S.lake.signal);
     await tap('#back');await again();await tap('#start');
     assert.deepEqual(await ev(()=>S.lake.signal),saved);
     for(let k=0;k<8&&await ev(()=>!!optics);k++)await turn();
     assert(await ev(()=>!optics&&!S.lake.signal));
     await photo('llegada');await tap('#start');
    }else if(kind==='a'){
     for(let k=0;k<24&&await ev(()=>!!chartGame);k++){
      await tap('#tipStar');await tap('.skyDot.litTip');await ready();if(await ev(()=>!!Q('.verdict')))await tap('.verdict~#continue');
     }
     assert(await ev(()=>!chartGame));await tap('#start');
    }else if(kind==='w'){
     for(let k=0;k<16&&await ev(()=>!!forest);k++){
      const i=await ev(()=>nextCut(forest));assert(i>=0);
      await tap('[data-log="'+i+'"]');await ready();
     }
     await tap('#continue');
    }else{
     assert.equal(await ev(()=>game.L.serial),(rank+4)*4+j);
     if(!j)assert(await ev(()=>canAim(game,game.starter)));
     if(j===1){
      assert.equal(await ev(()=>game.cells[game.starter].p),'bomb');
      assert.equal(await ev(()=>!!game.talents.radio),rank>=7);
      if(rank===7)await photo('bomba');
     }
     if(j===3&&rank===8){
      assert(await ev(()=>game.starWake));await photo('estela');
      await play();assert(await ev(()=>game.cells.some(c=>c.p==='star')));await photo('estrella');
     }
     for(let k=0;k<32&&await ev(()=>!!game&&!game.over);k++)await play();
     assert(await ev(()=>!!Q('#continue')),await ev(()=>dialog.textContent));
     await tap('#continue');
    }
    await ready();assert.equal(await ev(()=>S.lake.step),j+1);
   }
   console.log('Grado',rank,'·',types,'completado');
  }
  assert(await ev(()=>!!Q('.vessel')));await photo('vuelta');
  await tap('#start');await ready();await again();
  assert.equal(await ev(()=>lakeRank()),9);await photo('marea');
  const done=await save();
  await tap('#more');await tap('#lakeGallery');await tap('#prev');await tap('#prev');await tap('#again');
  assert.equal(await ev(()=>game.strength),2187);await play();await photo('deUnGolpe');
  assert(await ev(()=>!!Q('#continue')));await tap('#continue');assert.equal(await save(),done);
  for(const name of ['astillero','goleta','senales','bomba','estela']){
   await p.goto(url+'?probar='+name,{timeout:35000});await tap('#start');await ready();
   assert.equal(await save(),done);
  }
  assert.equal(await ev(()=>localStorage.getItem('mina-brillante-v1')),'partida normal');
  assert.deepEqual(err,[]);
  console.log('OK ·',wk?'WebKit':'Chrome','· la Aurora, cuatro reparaciones, 16 encargos, espejos guardados, repetición y cinco ensayos.');
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});

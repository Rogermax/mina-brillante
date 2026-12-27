'use strict';
// Empezar por un guardado anterior a la escuela del faro. Ningún cambio
// manual en el progreso después de comenzar.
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

  const photo=async name=>{
   if(!process.env.CAPTURAS)return;
   await p.waitForTimeout(425);await p.screenshot({path:path.join(process.env.CAPTURAS,name+'.png')});
  };
  await p.goto(url,{timeout:35000});
  await ev(()=>{
   localStorage.setItem('mina-brillante-v1','partida normal');
   localStorage.setItem('mb-olvidado-v1',JSON.stringify({version:1,done:67,lake:{built:7,step:4,cut:[],line:[],last:9,pending:8,trial:false},moon:{count:4,gift:false,line:[]},coins:0,stone:0,wood:0,restored:true,tier:4,records:{6:6,7:7,8:5},large:false,sound:false,paid:true,axe:true,grove:12,cut:[],bridge:true,stars:true,
    north:{iron:0,wheel:true,job:'',tools:{wood:true,forge:true,carriage:true,tip:true,starlight:true},saw:true,sluice:true,running:true,departed:true,diamonds:6,secret:true}}));
  });
  const tileAt=i=>tap('[data-tile="'+i+'"]');
  const current=()=>ev(()=>[S.lake.light.step,S.lake.light.mask]);
  await again();await tap('#start');await ready();await again();await photo('01-marina');
  assert.equal(await ev(()=>lakeRank()),4);await tap('#start');
  for(let i=0;i<3;i++){
   await photo('0'+(2+i)+'-rayo');
   for(let j=0;j<=i;j++){
    await tap('#lightHint');assert.equal(await p.locator('.pointHere').count(),1);
    await tap('.pointHere');
    if(j===i){
     assert(await ev(()=>busy&&Q('.litTower')&&!dialog.open));
     if(i===2)await photo('05-luz');
    }
    await ready();if(j===i)await tap('.verdict~#continue');
    if(i===1&&!j){
     const partial=await current();
     await tap('#back');await again();await tap('#start');assert.deepEqual(await current(),partial);
    }
   }
  }
  await again();await photo('06-faro');
  assert.deepEqual(await ev(()=>[S.lake.light.count,S.lake.light.gift]),[1,true]);
  // Empezar la práctica solo anota que el encargo del faro ya se ha visto.
  const progress=async()=>{const {plan,...rest}=JSON.parse(await save());return rest},before=await progress();
  await tap('#start');await photo('07-practica');
  await tileAt(12);await photo('08-eje');await tap('#back');
  assert(await ev(()=>game.used===0&&!sight));await tap('#back');assert.deepEqual(await progress(),before);
  await tap('#start');await tileAt(12);await tap('#rowShot');await tap('.verdict~#continue');
  assert.deepEqual(await ev(()=>[game.used,game.goal.r,game.cells[12].p]),[0,4,'dynH']);
  assert.deepEqual(await progress(),before);
  await tileAt(12);await tileAt(2);await ready();await photo('09-victoria');
  assert(await ev(()=>!S.lake.light.gift&&!!Q('#continue')));
  await tap('#continue');await again();await photo('10-viaje');
  assert.equal(await ev(()=>lakeIndex()),32);
  await tap('#start');
  assert(await ev(()=>game.starter!=null&&canAim(game,game.starter)));
  await photo('11-regalo');
  let selected=0;
  while(await ev(()=>game&&!game.over)){
   const [i,dir]=await ev(()=>{
    const j=ORE.suggest(game)[0];
    return [j,canAim(game,j)?game.cells[j].p:null];
   });
   await tileAt(i);
   if(dir){
    const used=await ev(()=>game.used);
    const prev=await save();assert(await ev(()=>!!sight));
    await p.keyboard.press('Escape');assert.equal(await save(),prev);
    await tileAt(i);await tap(dir==='dynV'?'#colShot':'#rowShot');await ready();
    if(await ev(()=>!!game)){
     assert.equal(await ev(()=>game.used),used+1);
     if(!selected){
      const ids=await ev(()=>game.cells.map(c=>c.id));await again();
      assert.deepEqual(await ev(()=>game.cells.map(c=>c.id)),ids);
      assert.equal(await ev(()=>game.used),1);
     }
    }
    selected++;
   }
   await ready();
  }
  assert(selected>=1);assert.equal(await ev(()=>S.lake.step),1);
  const win=await save();
  for(const name of ['faro','cohete']){
   await p.goto(url+'?probar='+name);await tap('#start');await ready();
   if(name==='cohete'){await tileAt(12);await tap('#colShot');await ready()}
   assert.equal(await save(),win);
  }
  assert.equal(await ev(()=>localStorage.getItem('mina-brillante-v1')),'partida normal');
  assert.deepEqual(err,[]);
  console.log('OK ·',wk?'WebKit':'Chrome','· grado 4, tres rayos, giro guardado, práctica, error, cancelación, expedición y ensayos. Cohetes sueltos en el encargo 33',selected);
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});

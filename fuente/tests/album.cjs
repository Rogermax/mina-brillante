'use strict';
// Juego real desde el principio. Después se comprueban dos guardados antiguos.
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
  await ev(()=>localStorage.setItem('mina-brillante-v1','partida normal'));
  const tile=i=>tap('[data-tile="'+i+'"]');
  const move=async i=>{await tile(i);await ready()};
  const next=()=>ev(()=>ORE.suggest(game)[0]);
  const lights=()=>ev(()=>lightsLeft());
  const useHint=async()=>{
   await tap('#photoHint');await tap('.panel.suggested');await tap('.panel.suggested');
   await p.waitForFunction(()=>mosaic&&(!mosaic.locked||Q('.photoDone')));
  };
  const solve=async()=>{
   for(let i=0;i<12&&await ev(()=>!!mosaic&&!mosaic.locked);i++)await useHint();
   await p.waitForSelector('.verdict~#continue:enabled');
  };
  const page=id=>tap('[data-postal="'+id+'"]');
  const before=()=>ev(()=>JSON.stringify([S.done,S.coins,S.stone,S.north,S.moon,S.wood,S.lake,S.grove,S.records]));
  // La primera galería se completa con cualquier grupo. En la segunda y la
  // tercera, seguir las pistas llega al álbum sin rescates.
  assert(await ev(()=>chapters.slice(0,3).every(L=>{
   if(L.sum){
    const g=ORE.create(L,0);
    while(!g.over)ORE.tap(g,ORE.suggest(g)[0]);
    return g.win;
   }
   const g=ORE.create(L,0);
   const openings=MINA.candidates(g).flatMap(c=>c.grp||[c.i]);
   return openings.length>0&&openings.every(i=>{
    const trial=ORE.create(L,0);
    return ORE.tap(trial,i)&&(trial.win||ORE.remaining(trial)<=trial.moves);
   });
  })));
  assert.equal(await p.locator('#journal').count(),0);
  await tap('#start');
  for(let n=0;n<3;n++){
   if(!n)await move(0);
   for(let j=0;j<12&&await ev(()=>!!game&&!game.over);j++)await move(await next());
   assert.equal(await p.locator('#found').count(),n===2?1:0);
   if(n<2)await tap('#continue');
  }
  await photo('hallazgo');
  const won=await before();await tap('#found');
  await useHint();const order=await ev(()=>mosaic.photo.order.slice());
  await again();assert.deepEqual(await ev(()=>mosaic.photo.order),order);
  await tap('#back');
  if(!await ev(()=>!!Q('#journal')))await tap('#back');
  await photo('casa');await tap('#journal');await photo('primera');
  assert.equal(await p.locator('.pageStamp:enabled').count(),1);
  await page(0);assert.deepEqual(await ev(()=>mosaic.photo.order),order);
  await solve();await photo('premio');
  assert.equal(await lights(),1);
  await tap('#continue');await photo('hecha');await page(0);await photo('detalle');
  await tap('#continue');await solve();await tap('.verdict~#continue');
  assert.equal(await lights(),1);
  assert.equal(await before(),won);
  await tap('#back');
  const charged=await save();
  await tap('#start');await photo('poder');
  assert(await ev(()=>!!Q('.waitingBug')));
  await tap('#back');assert.equal(await save(),charged);
  await tap('#start');
  for(const i of [15,6,0,10,28,27,14,34,1,5,28])await move(i);
  assert.equal(await lights(),1);
  await tile(29);assert(await ev(()=>busy&&game.moves===2&&game.savedByLight));
  await photo('brillo');await ready();await photo('rescate');
  await again();
  assert.deepEqual(await ev(()=>[S.done,lightsLeft(),game.goal.r,game.moves,game.over,!!game.helped]),[3,0,1,2,false,false]);
  await move(await next());await tap('#continue');
  assert.equal(await ev(()=>S.done),4);
  // Un guardado de las primeras postales, anterior al álbum, en el lago.
  const old=await p.evaluate(()=>{
   const s={...S,active:null,done:67,prints:2,restored:true,tier:4,bridge:true,stars:true,axe:true,paid:true,grove:12,
    moon:{count:4,gift:false,line:[]},lake:{built:12,step:0,line:[],cut:[],trial:false,last:9,light:{count:1,gift:false}},
    north:{iron:0,wheel:true,tools:{wood:true,forge:true,carriage:true,tip:true,starlight:true},saw:true,sluice:true,running:true,departed:true,diamonds:6,secret:true}};
   delete s.album;localStorage.setItem('mb-olvidado-v1',JSON.stringify(s));return s;
  });
  await again();assert.equal(await lights(),2);
  const oldTrip=await before();
  await tap('#journal');await photo('fauna');
  assert.equal(await p.locator('.stamped').count(),2);
  assert.equal(await p.locator('.pageStamp:enabled').count(),8);
  await page(7);await photo('garza');
  await useHint();await again();await solve();await photo('ultima');
  assert.equal(await lights(),3);await tap('#continue');await tap('#back');
  assert.equal(await before(),oldTrip);
  // Una visita anterior no debe gastar una luciérnaga ni cobrar otro premio.
  await tap('#more');await tap('#lakeGallery');await tap('#again');
  assert(!await ev(()=>bugReady(game)||!!Q('.waitingBug')));
  await tap('#back');await tap('#start');
  assert(await ev(()=>bugReady(game)&&!!Q('.waitingBug')));
  await tap('#back');assert.equal(await lights(),3);
  assert.equal(await before(),oldTrip);
  // En el sexto nivel se ensaya también una recarga durante el vuelo.
  await p.evaluate(s=>{
   Object.assign(s,{done:5,tier:0,north:null,lake:null,moon:null});
   localStorage.setItem('mb-olvidado-v1',JSON.stringify(s));
  },old);
  await again();await tap('#start');
  // Grupos que se funden sin romper nada, hasta gastar todas las jugadas.
  const waste=()=>ev(()=>MINA.candidates(game).find(c=>!ORE.breaks(game,c.grp).length).grp[0]);
  while(await ev(()=>game.moves>1))await move(await waste());
  await tile(await waste());await again();
  assert.deepEqual(await ev(()=>[game.moves,game.savedByLight,lightsLeft()]),[2,true,1]);
  const saved=await save();
  for(const name of ['hallazgo','album','luz']){
   await p.goto(url+'?probar='+name,{timeout:35000});
   if(name==='hallazgo'){await move(await next());await tap('#found');await solve();await tap('#continue');assert.equal(await ev(()=>game.index),3)}
   if(name==='album'){await page(5);await useHint();await tap('#back')}
   if(name==='luz'){await move(await next());assert.equal(await ev(()=>game.moves),2)}
   assert.equal(await save(),saved);
  }
  assert.equal(await ev(()=>localStorage.getItem('mina-brillante-v1')),'partida normal');
  assert.deepEqual(err,[]);
  console.log('OK ·',wk?'WebKit':'Chrome','· primer hallazgo, álbum, repetición, vuelo, recargas, guardados de ambos recorridos y ensayos.');
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});

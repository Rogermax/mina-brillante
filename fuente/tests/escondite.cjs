'use strict';
// Partida anterior al escondite, desde la salida del tren y tras la Aurora.
// Todos los toques y recargas se hacen en un contexto desechable.
const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
const path=require('node:path');
const url=process.env.PRUEBA_URL||'http://127.0.0.1:8842/prueba/';
const wk=!!process.env.WEBKIT;
(async()=>{
 const b=wk?await webkit.launch():await chromium.launch({channel:'chrome'});
 try{
  const p=await b.newPage({viewport:{width:390,height:844},locale:'es-ES',isMobile:true,hasTouch:true,serviceWorkers:'block',reducedMotion:process.env.ANIMACION?'no-preference':'reduce'});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(13000);
  const ev=f=>p.evaluate(f),tap=s=>p.locator(s).first().tap();
  const go=async name=>{await p.goto(url+(name?'?probar='+name:''),{timeout:35000});await ev(()=>document.fonts.ready)};
  const again=async()=>{await p.reload({timeout:35000});await ev(()=>document.fonts.ready)};
  const load=async data=>{
   await p.evaluate(s=>localStorage.setItem('mb-olvidado-v1',JSON.stringify(s)),data);await go();
  };
  const save=()=>ev(()=>localStorage.getItem('mb-olvidado-v1'));
  const ready=()=>p.waitForFunction(()=>hiding&&!hiding.locked);
  const next=()=>ev(()=>hiding.r.cards.indexOf(hiding.r.targets[hiding.r.step]));
  const choose=i=>tap('[data-den="'+i+'"]');
  const cover=async()=>{await tap('#cover');await p.waitForTimeout(process.env.ANIMACION?360:40)};
  const status=()=>ev(()=>[lightsLeft(),book().spent,!!book().spark,canHide()]);
  const screen=async name=>{
   if(!process.env.CAPTURAS)return;
   await p.waitForTimeout(420);await p.screenshot({path:path.join(process.env.CAPTURAS,name+'.png')});
  };
  await go('tren');const train=await ev(()=>({...S,sound:false}));
  await ev(()=>localStorage.setItem('mina-brillante-v1','partida normal'));
  await load(train);assert.deepEqual(await status(),[0,0,false,true]);
  await tap('#start');
  for(let turn=0;turn<26&&await ev(()=>game&&!game.over);turn++){
   const i=await ev(()=>ORE.suggest(game)[0]);
   await tap('[data-tile="'+i+'"]');await p.waitForFunction(()=>!busy);
  }
  assert.equal(await ev(()=>S.done),19);
  await screen('tren');await tap('#inviteHide');await screen('claro');
  const cards=await ev(()=>hiding.r.cards.slice());
  assert.deepEqual(cards.slice().sort(),[0,1,2,3]);
  const top=()=>ev(()=>['.den','#cover'].map(k=>Q(k).getBoundingClientRect().top));
  const baseline=await top();
  await cover();assert.deepEqual(await top(),baseline);
  assert(await ev(()=>[...root.querySelectorAll('.den')].every(e=>e.getAttribute('aria-label').endsWith('tapada'))));
  const first=await next();
  await screen('busca');await choose((first+1)%4);await screen('error');await ready();
  assert.equal(await next(),first);
  await again();assert.equal(await ev(()=>hiding.r.miss),(first+1)%4);
  assert.equal(await p.locator('.den.covered').count(),3);
  const target=await ev(()=>Q('#wanted').textContent);
  await cover();assert.deepEqual(await ev(()=>hiding.r.cards),cards);
  assert.equal(await ev(()=>Q('#wanted').textContent),target);
  await screen('repaso');await cover();
  assert.equal(await next(),first);await choose(first);await ready();
  await screen('premio');assert.deepEqual(await status(),[1,0,true,false]);
  assert.deepEqual(await top(),baseline);
  await tap('.verdict~#continue');await p.waitForSelector('#start');await tap('#start');assert.equal(await ev(()=>game.index),19);
  assert(await ev(()=>!!Q('.waitingBug')));await screen('viaje');
  await tap('#back');await again();
  assert.deepEqual(await status(),[1,0,true,false]);
  await tap('#journal');assert.equal(await p.locator('#hideGame').count(),0);
  // Una repetición no gasta la reserva. Agotar las jugadas del viaje
  // actual gasta primero la luz del escondite y respeta las del álbum.
  assert.deepEqual(await ev(()=>{
   const fresh={over:true,win:false,moves:0,L:{},index:S.done};
   const replay={...fresh,index:S.done-1};
   return [spendLight(replay),spendLight(fresh),fresh.moves,lightsLeft(),canHide()];
  }),[false,true,2,0,false]);
  assert.deepEqual(await ev(()=>[20,21,22,23].map(i=>{S.done=i;return canHide()})),[false,false,false,true]);
  await go('album');
  const late=await ev(()=>({...S,sound:false}));
  await load(late);await tap('#journal');await screen('album');await tap('#hideGame');
  assert.equal(await ev(()=>hiding.r.cards.length),8);await cover();
  await choose(await next());await ready();await screen('huellas');
  const saved=await ev(()=>hiding.r);assert.equal(saved.step,1);
  await again();assert.deepEqual(await ev(()=>hiding.r),saved);
  await p.keyboard.press('Escape');await tap('#hideGame');
  assert.deepEqual(await ev(()=>hiding.r),saved);
  await choose(await next());await ready();await choose(await next());
  assert(await ev(()=>hiding.locked&&hiding.won));
  await again();assert.deepEqual(await status(),[2,2,true,false]);
  assert.deepEqual(await ev(()=>[S.done,S.lake.built,book().pages,!!book().hide]),[67,12,[0,1,2],false]);
  assert.deepEqual(await ev(()=>{
   const n=S.lake,g={over:true,win:false,moves:0,L:{serial:lakeIndex(),expedition:true}};
   const log=[spendLight(g),lightsLeft(),book().spent,canHide()];
   n.step=3;log.push(canHide());n.step++;log.push(canHide());advanceLight(n);log.push(canHide());
   return log;
  }),[true,1,2,false,false,true,true]);
  const original=await save();
  for(const [index,name] of ['escondite','escondite6','escondite8'].entries()){
   await go(name);const n=4+2*index;
   assert.equal(await p.locator('.den').count(),n);
   await cover();
   for(let j=0;j<=index;j++){await choose(await next());await ready()}
   assert(await ev(()=>hiding.won));await tap('.verdict~#continue');
   assert.equal(await save(),original);
  }
  assert.equal(await ev(()=>localStorage.getItem('mina-brillante-v1')),'partida normal');
  assert.deepEqual(errors,[]);
  console.log('OK ·',wk?'WebKit':'Chrome','· tren, escondite, 4/6/8 cartas, error, repaso, recarga, reserva, lago y ensayos.');
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});

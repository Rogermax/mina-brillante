'use strict';
// Comprobar el tiro con el mismo motor y los mismos tableros que el jugador.
const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
const url=process.env.PRUEBA_URL||'http://127.0.0.1:8842/prueba/';
const wk=!!process.env.WEBKIT;
(async()=>{
 const b=wk?await webkit.launch():await chromium.launch({channel:'chrome'});
 try{
  const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,locale:'es-ES',serviceWorkers:'block',reducedMotion:process.env.ANIMACION?'no-preference':'reduce'});
  const err=[];p.setDefaultTimeout(15500);p.on('pageerror',e=>err.push(e.message));
  const ev=(f,x)=>p.evaluate(f,x),tap=s=>p.locator(s).first().tap();
  const open=name=>p.goto(url+(name?'?probar='+name:''),{timeout:35000});
  const save=()=>ev(()=>localStorage.getItem('mb-olvidado-v1'));
  const ready=()=>p.waitForFunction(()=>!busy);
  const tile=i=>tap('[data-tile="'+i+'"]');
  const move=async i=>{await tile(i);await ready()};
  const shot=async()=>{await tap('#shotAction');await move(await ev(()=>shooting.g.aim))};
  const snap=async name=>{
   if(!process.env.CAPTURAS)return;
   await p.waitForTimeout(510);
   await p.screenshot({path:require('node:path').join(process.env.CAPTURAS,name+'.png')});
  };
  await open('oficios');
  await ev(()=>{
   S.north.job='forge';S.north.tools.forge=true;S.coins=0;S.sound=false;
   localStorage.setItem('mb-olvidado-v1',JSON.stringify(S));
   localStorage.setItem('mina-brillante-v1','partida normal');
  });
  await open();await tap('#start');
  for(let n=0;n<20&&await ev(()=>game&&!game.over);n++)await move(await ev(()=>ORE.suggest(game)[0]));
  assert.equal(await ev(()=>S.done),14);await snap('oferta');
  await tap('#inviteShot');await snap('inicio');
  const old=await save();
  await move(5);await snap('fallo');
  assert.equal(await save(),old);
  await tap('.verdict~#continue');await p.reload();
  assert.equal(await ev(()=>shooting.number),0);
  await tap('#shotAction');await snap('pista');
  assert.equal(await p.locator('.pathShot').count(),5);
  await tile(12);assert(await ev(()=>busy&&S.fuse&&S.range==null));
  // Una recarga durante el vuelo guarda un solo premio.
  await p.reload();assert(await ev(()=>S.fuse&&!shooting));
  const prize=await save();
  await tap('#start');await snap('yunque');
  assert(await ev(()=>armed(game)&&game.index===14));await tap('#back');
  assert.equal(await save(),prize);
  await ev(()=>mine(12));assert(!await ev(()=>armed(game)));await tap('#back');
  await tap('#start');await tile(await ev(()=>ORE.rocks(game)[0]));
  assert.equal(await save(),prize);
  const group=await ev(()=>MINA.candidates(game).filter(c=>c.grp).sort((a,b)=>a.grp.length-b.grp.length)[0].grp);
  const moves=await ev(()=>game.moves);
  await move(group[0]);await snap('bomba');
  assert.deepEqual(await ev(()=>[S.fuse||false,game.used,game.moves,game.cells[game.firstPower].p,game.pw]),[false,1,moves,'bomb',[5,6,9]]);
  await p.reload();assert(await ev(()=>!S.fuse&&!armed(game)&&game.cells[game.firstPower].p==='bomb'));
  const current=await save();
  for(const name of ['punteria','polvora','cadena','mecha','enfrente','relevos']){
   await open(name);await snap(name);await shot();await snap(name+'Premio');
   assert(await ev(()=>S.fuse&&shooting.g.win));
   await tap('.verdict~#continue');assert(await ev(()=>game.index===S.done&&armed(game)));
   assert.equal(await save(),current);
  }
  // Un reto a medias de la 4.3.0 conserva su tablero. Desde la oferta de la
  // galería 54 se abre el plano nuevo, que también resiste una recarga.
  const stored=range=>ev(n=>{
   const s=JSON.parse(localStorage.getItem('mb-olvidado-v1'));
   s.active=null;s.range=n;delete s.fuse;localStorage.setItem('mb-olvidado-v1',JSON.stringify(s));
  },range);
  const drawing=()=>ev(()=>shooting.number+':'+shooting.g.cells.map(c=>!c?'.':c.k==='r'?'2':c.p.at(-1)).join(''));
  await open();await stored(8);await open();
  assert.equal(await drawing(),'8:..2.......2.V.H.....b.2..');
  await stored(null);await open();
  const offer=await ev(()=>{S.done=54;const n=shootingPlan();S.done=14;startShot(n);return n});
  assert.equal(offer,100000);await p.reload();
  assert.equal(await drawing(),'100000:........2.2H..b...2....V.');
  await shot();assert(await ev(()=>S.fuse&&S.range==null));
  await p.evaluate(x=>localStorage.setItem('mb-olvidado-v1',x),current);
  await open('refugio');await tap('#start');
  for(let k=0;k<30&&await ev(()=>game&&!game.over);k++)await move(await ev(()=>ORE.suggest(game)[0]));
  await tap('#inviteShot');await shot();await tap('.verdict~#continue');
  assert(await ev(()=>game.L.serial===1&&armed(game)));
  assert.equal(await save(),current);
  assert.equal(await ev(()=>localStorage.getItem('mina-brillante-v1')),'partida normal');
  assert.deepEqual(err,[]);
  console.log('OK ·',wk?'WebKit':'Chrome','· sierra, tiro, fallo y recarga, regalo, repetición, seis ensayos, reto antiguo a medias y lago.');
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});

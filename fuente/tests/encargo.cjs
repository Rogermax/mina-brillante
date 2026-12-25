'use strict';
// El encargo de Tomás: reglas del pedido, partida real agotada, recargas,
// premio único y los tres ensayos. Mismo servidor que postales.cjs.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const wk=!!process.env.WEBKIT;
const url=process.env.PRUEBA_URL||'http://127.0.0.1:8842/prueba/';
const code=fs.readFileSync(path.resolve(__dirname,'../olvidado/encargo.js'),'utf8');
const ORDER=new Function(code+'\nreturn ORDER')();

// Todas las secuencias de 2, 3 y 4 pasos contra todas las respuestas posibles.
const all=n=>n?all(n-1).flatMap(s=>[0,1,2].map(k=>[...s,k])):[[]];
let pairs=0;
for(const n of [2,3,4])for(const seq of all(n))for(const answer of all(n)){
 const r=ORDER.create(seq);ORDER.hide(r);
 for(const k of answer)ORDER.place(r,k);
 assert.equal(r.won,answer.join()===seq.join());pairs++;
}
{
 const r=ORDER.create([0,2,1,2]);
 assert.equal(ORDER.place(r,0),null);            // a la vista no se puede responder
 ORDER.hide(r);assert.equal(ORDER.place(r,0),'ok');
 ORDER.look(r);assert.equal(r.step,1);           // mirar conserva los aciertos
 ORDER.hide(r);assert.equal(ORDER.place(r,1),'miss');
 assert.equal(ORDER.place(r,2),null);            // tras un error no se sigue probando
 ORDER.look(r);assert.deepEqual([r.step,r.miss,r.hidden],[0,null,false]);
 ORDER.hide(r);
 assert.deepEqual([0,2,1,2].map(k=>ORDER.place(r,k)),['ok','ok','ok','win']);
 assert.equal(ORDER.place(r,0),null);assert.equal(ORDER.look(r),false);
}
for(const n of [2,3,4])for(let i=0;i<500;i++){
 const seq=ORDER.random(n);
 assert.equal(seq.length,n);assert(seq.every((k,j)=>k!==seq[j-1]));
}

(async()=>{
 const {chromium,webkit}=require('playwright');
 const b=wk?await webkit.launch():await chromium.launch({channel:'chrome'});
 try{
  const p=await b.newPage({viewport:{width:390,height:844},serviceWorkers:'block',locale:'es-ES',isMobile:true,hasTouch:true,reducedMotion:process.env.ANIMACION?'no-preference':'reduce'});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(10500);
  const ev=(f,a)=>p.evaluate(f,a),tap=s=>p.locator(s).first().tap();
  const go=async name=>{await p.goto(url+(name?'?probar='+name:''),{timeout:35000});await ev(()=>document.fonts.ready)};
  const again=async()=>{await p.reload({timeout:35000});await ev(()=>document.fonts.ready)};
  const give=k=>tap('[data-tool="'+k+'"]'),title=()=>p.locator('h1').textContent();
  const slots=()=>ev(()=>[...document.querySelectorAll('.slot')].map(e=>e.dataset.art).join(''));
  const save=()=>ev(()=>localStorage.getItem('mb-olvidado-v1'));
  const shot=async name=>{if(process.env.CAPTURAS){await p.waitForTimeout(400);await p.screenshot({path:path.join(process.env.CAPTURAS,name+'.png')})}};
  // Partida guardada con una galería agotada y las dos clases del aserradero.
  const lost=async change=>{
   await go('encargo');
   const s=await ev(change=>{
    S.practice=0;S.helpLevel=0;S.helpMode='echo';S.sound=false;S.north=newNorth();S.north.tools={wood:true};
    eval(change);return JSON.stringify(S);
   },change||'');
   await ev(s=>{localStorage.setItem('mina-brillante-v1','partida normal');localStorage.setItem('mb-olvidado-v1',s)},s);
   await go();await p.waitForSelector('#practice');
  };
  const change=()=>p.locator('#changeTask').textContent();

  // Antes de conocer a Tomás siguen turnándose los dos retos de siempre.
  await lost('S.north=null');
  assert.equal(await change(),'Cambiar a postal');await tap('#changeTask');assert.equal(await change(),'Cambiar a memoria');
  await lost('S.north.tools={forge:true}');assert.equal(await change(),'Cambiar a postal');
  // Después, un solo botón recorre los tres.
  await lost();
  assert.equal(await change(),'Cambiar a Tomás');await tap('#changeTask');await shot('oferta');
  assert.equal(await change(),'Cambiar a postal');await tap('#changeTask');
  assert.equal(await change(),'Cambiar a memoria');

  for(const d of [0,1,2]){
   await lost(`S.practice=S.helpLevel=${d};S.helpMode='order'`);
   const board=()=>ev(()=>JSON.stringify([game.cells,game.used,game.goal]));
   const before=await board();
   await tap('#practice');
   const seq=await ev(()=>ordering.r.seq),n=d+2;
   assert.equal(seq.length,n);assert.equal(await slots(),seq.join(''));
   await shot('pedido'+n);
   // Con el pedido a la vista las herramientas avisan y no responden.
   await p.locator('[data-tool="'+seq[0]+'"]').tap({force:true});
   assert.deepEqual(await ev(()=>[ordering.r.step,Q('#hint').textContent]),[0,'Primero oculta el pedido.']);
   const top=await ev(()=>Q('#orderAction').getBoundingClientRect().top);
   await tap('#orderAction');assert.equal(await slots(),'?'.repeat(n));
   await give(seq[0]);
   await ev(k=>Q('[data-tool="'+k+'"]').click(),seq[0]);   // doble toque sin querer
   assert.deepEqual(await ev(()=>[ordering.r.step,ordering.r.miss]),[1,null]);
   await tap('#orderAction');assert.equal(await slots(),seq.join(''));
   await tap('#orderAction');assert.equal(await slots(),seq[0]+'?'.repeat(n-1));
   // Un error se ve, vuelve a enseñar el pedido y empieza por la primera.
   await give((seq[1]+1)%3===seq[0]?(seq[1]+2)%3:(seq[1]+1)%3);
   assert(await ev(()=>ordering.r.miss!=null));await shot('error'+n);await tap('.verdict~#continue');
   await p.waitForFunction(()=>!ordering.r.hidden);
   await ev(()=>Q('#orderAction').click());                // toque que llega tarde
   assert.equal(await slots(),seq.join(''));assert.equal(await ev(()=>ordering.r.step),0);
   // Salir, volver y recargar mantienen el mismo pedido.
   await p.keyboard.press('Escape');await tap('#practice');
   assert.deepEqual(await ev(()=>ordering.r.seq),seq);
   await again();assert.deepEqual(await ev(()=>ordering.r.seq),seq);
   await tap('#orderAction');
   assert.equal(await ev(()=>Q('#orderAction').getBoundingClientRect().top),top);
   for(const k of seq.slice(0,-1))await give(k);
   assert.equal(await ev(()=>game.moves),0);
   // El último acierto se ve antes de la victoria y sigue visible después.
   const seen=await ev(async k=>{
    Q('[data-tool="'+k+'"]').click();
    const log=[],t=performance.now(),paid=JSON.parse(localStorage.getItem('mb-olvidado-v1')).active.board.moves;
    while(!dialog.open){
     log.push([...document.querySelectorAll('.slot')].at(-1).dataset.art+Q('h1').textContent);
     await new Promise(r=>setTimeout(r,50));
    }
    return {paid,wait:performance.now()-t,log:[...new Set(log)]};
   },seq.at(-1));
   assert.deepEqual(seen.log,[seq.at(-1)+'¡Pedido completo!']);assert(seen.wait>=900);
   assert.equal(seen.paid,2+2*d);
   assert.equal(await title(),'¡Pedido completo!');assert.equal(await slots(),seq.join(''));
   await shot('premio'+n);
   if(d===1)await again();else if(d){await p.waitForSelector('.verdict~#continue:enabled');await p.keyboard.press('Escape')}else await tap('.verdict~#continue');
   const state=()=>ev(()=>[game.moves,game.over,game.helped,S.practice,S.helpMode,!!game.rescue,dialog.open]);
   const won=[2+2*d,false,true,Math.min(2,d+1),'photo',false,false];
   assert.deepEqual(await state(),won);assert.equal(await board(),before);
   await again();assert.deepEqual(await state(),won);
   await tap('[data-tile="'+await ev(()=>ORE.suggest(game)[0])+'"]');
   await p.waitForSelector('#continue');assert.equal(await ev(()=>S.done),4);
  }
  // Durante un error no suenan ni brillan otros toques. Si el jugador vuelve a
  // mirar y falla otra vez, el segundo error se ve el mismo tiempo que el primero.
  await lost("S.helpMode='order'");await tap('#practice');await tap('#orderAction');
  const twice=await ev(async()=>{
   const row=ordering,wait=ms=>new Promise(r=>setTimeout(r,ms));
   const press=k=>Q('[data-tool="'+k+'"]').click(),bad=(row.r.seq[0]+1)%3;
   let notes=0;const play=tone;tone=(...a)=>{notes++;return play(...a)};
   press(bad);const heard=notes;press((bad+1)%3);press((bad+2)%3);
   const quiet=notes===heard;tone=play;
   await wait(600);Q('#orderAction').click();Q('#orderAction').click();press(bad);
   await wait(700);const kept=row.r.miss===bad&&!dialog.open;
   await wait(700);return [quiet,kept,dialog.open,row.r.step];
  });
  assert.deepEqual(twice,[true,true,true,0]);
  // Cerrar o salir durante la espera de la victoria conserva el premio.
  for(const how of ['recargar','salir']){
   await lost("S.helpMode='order'");await tap('#practice');await tap('#orderAction');
   await ev(()=>{for(const k of ordering.r.seq)Q('[data-tool="'+k+'"]').click()});
   if(how==='salir')await tap('#back');else await again();
   await p.waitForTimeout(1500);
   assert.deepEqual(await ev(()=>[game.moves,game.helped,dialog.open,!!Q('#board')]),[2,true,false,true],how);
  }
  // Los ensayos no leen ni cambian la partida.
  const mine=await save();
  for(const [d,name] of ['encargo','encargo3','encargo4'].entries()){
   await go(name);await tap('#practice');assert.equal((await slots()).length,d+2);await tap('#orderAction');
   for(const k of await ev(()=>ordering.r.seq))await give(k);
   await tap('.verdict~#continue');
   assert.equal(await ev(()=>game.moves),2+2*d);assert.equal(await save(),mine);
  }
  // Nada se corta ni se solapa y los botones miden al menos 44 px.
  await go('encargo4');
  for(const [width,height] of [[320,490],[320,568],[360,640],[390,844],[568,320],[844,390],[1280,800]])for(const big of [false,true]){
   await p.setViewportSize({width,height});
   if(await ev(()=>dialog.open))await tap('#practice');
   if(await ev(()=>large)!==big)await tap('#fontSize');
   const fits=async state=>assert.deepEqual(await ev(()=>{
    const bad=[],boxes=[...document.querySelectorAll('#stage button,h1,#hint,.slots')].map(e=>[e.id||e.className||e.tagName,e.getBoundingClientRect(),e]);
    for(const [n,r,e] of boxes){
     if(r.top<-1||r.bottom>innerHeight+1||r.left<-1||r.right>innerWidth+1)bad.push('fuera '+n);
     if(e.tagName==='BUTTON'&&(r.height<43.5||r.width<43.5))bad.push('pequeño '+n);
     if(e.scrollWidth>e.clientWidth+1||e.tagName==='BUTTON'&&e.scrollHeight>e.clientHeight+1)bad.push('texto '+n);
    }
    for(const [i,[n,r]] of boxes.entries())for(const [m,q] of boxes.slice(i+1))
     if(r.left<q.right-1&&q.left<r.right-1&&r.top<q.bottom-1&&q.top<r.bottom-1)bad.push(n+' sobre '+m);
    return bad;
   }),[],`${state} ${width}x${height}${big?' letra grande':''}`);
   await fits('pedido');await tap('#orderAction');
   await give(await ev(()=>(ordering.r.seq[0]+1)%3));await fits('error');
   if(big)await shot('grande'+width+'x'+height);
   await tap('.verdict~#continue');
   await p.waitForFunction(()=>!ordering.r.hidden);await p.waitForTimeout(750);
  }
  assert.equal(await ev(()=>localStorage.getItem('mina-brillante-v1')),'partida normal');
  assert.deepEqual(errors,[]);
  console.log('OK ·',wk?'WebKit':'Chrome','·',pairs,'respuestas, turno de retos, 3 dificultades, error, recargas, premio único, ensayos y 7 tamaños.');
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});

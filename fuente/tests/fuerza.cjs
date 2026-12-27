'use strict';
// Junta fuerza con toques reales: fundir, sumar, el pico, la vista previa,
// recargar a media galería y las ventanas al ganar y al perder.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const url=process.env.PRUEBA_URL||'http://127.0.0.1:8842/prueba/';
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
  for(const viewport of [{width:390,height:844},{width:360,height:640},{width:844,height:390}]){
   const p=await b.newPage({viewport,serviceWorkers:'block',isMobile:true,hasTouch:true,locale:'es-ES',reducedMotion:'reduce'});
   const err=[];p.on('pageerror',e=>err.push(e.message));p.setDefaultTimeout(10500);
   const ev=f=>p.evaluate(f),tap=s=>p.locator(s).first().tap();
   const tile=async i=>{await tap('[data-tile="'+i+'"]');await p.waitForFunction(()=>!busy)};
   const fits=async()=>assert(await ev(()=>{
    const tray=Q('.tray').getBoundingClientRect(),row=Q('.coming').getBoundingClientRect(),status=Q('.gauge').getBoundingClientRect(),hint=Q('#hint').getBoundingClientRect();
    const side=innerWidth>innerHeight;
    return row.top>=(side?0:status.bottom-1)&&tray.bottom<=(side?innerHeight:hint.top+1)&&document.documentElement.scrollWidth<=innerWidth&&Q('.coming').children.length===game.W;
   }),'Las gemas que caerán y el tablero caben en '+viewport.width+'×'+viewport.height);
   for(const [name,index,boost] of [['fuerza',1,0],['fuerza6',5,0],['fuerza29',28,6]]){
    await p.goto(url+'?probar='+name,{timeout:35000});await tap('#start');
    assert.deepEqual(await ev(()=>[game.index,game.boost,!!game.L.sum]),[index,boost,true]);
    await fits();
    // La gema queda donde se toca y vale lo que sumaba el grupo.
    if(name==='fuerza'){
     assert.match(await p.locator('#hint').textContent(),/tres rubíes/);
     await tile(5);
     assert.deepEqual(await ev(()=>game.cells.filter(c=>c?.v>1).map(c=>[c.c,c.v])),[[0,3]]);
     assert.equal(await p.locator('.loaded b').textContent(),'3');
    }
    // Apretar enseña la suma sin gastar la jugada.
    const seen=await ev(()=>{
     const c=MINA.candidates(game).find(c=>c.grp),used=game.used;
     tile(c.i).dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));
     const o=[Q('#hint').textContent.includes(String(ORE.force(game,c.grp))),document.querySelectorAll('.held.square').length===c.grp.length,game.used===used];
     tile(c.i).dispatchEvent(new PointerEvent('pointerup',{bubbles:true}));
     return [...o,document.querySelectorAll('.held.square').length===0];
    });
    assert.deepEqual(seen,[true,true,true,true]);
    // El guardado conserva los números y las gemas que van a caer.
    assert(await ev(()=>{
     const g=MINA.resume(JSON.parse(JSON.stringify(MINA.snapshot(game))));
     const i=ORE.suggest(game)[0],a=MINA.resume(JSON.parse(JSON.stringify(MINA.snapshot(game))));
     ORE.tap(g,i);ORE.tap(a,i);
     const plain=x=>JSON.stringify([x.cells,x.next].map(l=>l.map(c=>[c?.k,c?.c,c?.v,c?.hp])));
     return plain(g)===plain(a)&&g.next.length===g.W;
    }));
    while(await ev(()=>!!game&&!game.over))await tile(await ev(()=>ORE.suggest(game)[0]));
    await p.waitForSelector('#continue');
    assert.match(await p.locator('#modalName').textContent(),/superada|despejada|a bordo|Ya tienes todo|Llegamos/);
   }
   // Fundir sin romper nada agota las jugadas y ofrece un reto.
   await p.goto(url+'?probar=fuerza6',{timeout:35000});await tap('#start');
   while(await ev(()=>!!game&&!game.over))await tile(await ev(()=>MINA.candidates(game).find(c=>!ORE.breaks(game,c.grp).length).grp[0]));
   await p.waitForSelector('#practice');
   assert.match(await p.locator('#modalName').textContent(),/Sin jugadas/);
   // Una galería a medias guardada con la regla anterior empieza de nuevo.
   await ev(()=>{
    const {sum,...old}=chapters[3],g=ORE.create({...old,map:old.map},0);g.index=3;ORE.tap(g,MINA.candidates(g)[0].i);
    localStorage.setItem('mb-olvidado-v1',JSON.stringify({version:1,done:3,coins:8,stone:6,sound:false,active:MINA.snapshot(g)}));
   });
   await p.goto(url,{timeout:35000});await tap('#start');
   assert.deepEqual(await ev(()=>[game.index,game.used,game.boost]),[3,0,0]);
   assert.deepEqual(err,[]);await p.close();
  }
  console.log('OK · Junta fuerza: fundir, sumar, pico, vista previa, guardado, ganar y perder en tres tamaños.');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

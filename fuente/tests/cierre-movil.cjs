'use strict';
// node fuente/tests/cierre-movil.cjs
// Cierra, recarga, vuelve atrás, corta la red y abre dos pestañas. Cada caso
// usa un perfil temporal y un servidor propio. Termina con error si falla uno.
//   SOLO=clasica   ejecuta los casos cuyo nombre contiene ese texto
//   WEB=ruta       prueba otra copia de la web, por ejemplo la publicada
const assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {valley,classic,serve,launch,persistent,phone,instrument,step,ledger}=require('./cierre-robot.cjs');
const oldValley='valle-de-las-estrellas-prueba-v1';
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const raw=(p,key=valley)=>p.evaluate(k=>localStorage.getItem(k),key);
const read=async(p,key)=>JSON.parse(await raw(p,key));
const ready=p=>p.waitForFunction(()=>typeof S!=='undefined'&&S&&document.querySelector('#stage').children.length>0);
// En la clásica las variables están dentro de una función.
const mine=(p,code)=>p.evaluate(code=>window.__ev(code),code);
const cases=[];
const test=(name,run,opts={})=>cases.push({name,run,opts});

// Partida real a partir de un ensayo de la propia web.
async function borrow(t,preview,change){
 const p=await t.page(t.url+'prueba/?probar='+preview);await ready(p);
 const state=await p.evaluate(change=>{if(change)eval(change);return JSON.stringify(S)},change);
 await p.evaluate(([k,v])=>localStorage.setItem(k,v),[valley,state]);
 await p.close();
 return state;
}
async function robot(p,until,arg){
 for(let quiet=0;quiet<400;){
  if(await p.evaluate(until,arg))return;
  quiet=await p.evaluate('('+step+')()')?0:quiet+1;
  await pause(12);
 }
 throw Error('El robot no puede seguir. '+(await p.evaluate(()=>document.body.innerText)).slice(0,140));
}
const cached=async p=>assert(await p.evaluate(async()=>{
 for(let i=0;i<120;i++){
  const reg=await navigator.serviceWorker.getRegistration();
  if(reg?.active?.state==='activated'&&navigator.serviceWorker.controller===reg.active)return true;
  await new Promise(resolve=>setTimeout(resolve,100));
 }
}),'El juego no termina de descargarse');
// Una página recuperada de la caché de «atrás» no vuelve a cargar, así que
// 'goBack' de Playwright se quedaría esperando.
async function back(p,url){
 await p.evaluate(()=>{setTimeout(()=>history.back())});
 await p.waitForURL(url,{waitUntil:'commit'});await pause(500);await ready(p);
}
async function hide(p){
 await p.evaluate(()=>{
  Object.defineProperty(document,'hidden',{get:()=>true,configurable:true});
  document.dispatchEvent(new Event('visibilitychange'));
 });
}
async function show(p){
 await p.evaluate(()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))});
}

test('valle · cerrar antes del primer grupo conserva la bomba pendiente',async t=>{
 await borrow(t,'punteria','delete S.range;S.fuse=true');
 let p=await t.page(t.url);await ready(p);
 const before=await raw(p),level=await p.evaluate(()=>S.done);
 await p.locator('#start').tap();await p.waitForFunction(()=>!!game);
 const board=await p.evaluate(()=>JSON.stringify(game.cells.map(c=>[c.k,c.c,c.hp])));
 for(const how of ['recargar','cerrar']){
  if(how==='recargar')await p.reload();else{await p.close();p=await t.page(t.url)}
  await ready(p);assert.equal(await raw(p),before,how);
  await p.locator('#start').tap();await p.waitForFunction(()=>!!game);
  assert.deepEqual(await p.evaluate(()=>[game.index,game.used,armed(game),JSON.stringify(game.cells.map(c=>[c.k,c.c,c.hp]))]),[level,0,true,board],how);
 }
 await p.evaluate('('+step+')()');
 // Cerrar en plena animación. La bomba ya está en el tablero guardado.
 const s=await read(p);assert.equal(s.fuse,undefined);
 const bombs=c=>c.filter(x=>x&&x.k==='p'&&x.p!=='dynH'&&x.p!=='dynV').length;
 assert.equal(bombs(s.active.board.cells),1);
 await p.close();p=await t.page(t.url);await ready(p);
 assert.deepEqual(await p.evaluate(()=>[game.used,armed(game),!!S.fuse]),[1,false,false]);
 assert.equal(bombs(await p.evaluate(()=>game.cells)),1);
});
test('valle · las jugadas de un reto se reciben una sola vez',async t=>{
 for(const mode of ['echo','photo','order']){
  await borrow(t,mode==='order'?'encargo':'postal',(mode==='order'?'S.north=newNorth();S.north.tools.wood=true;':'')+"S.helpMode='"+mode+"'");
  let p=await t.page(t.url);await ready(p);
  await robot(p,()=>JSON.parse(localStorage.getItem('mb-olvidado-v1')).active.board.helped);
  const s=await read(p);assert.equal(s.active.board.moves,2,mode);
  await p.close();p=await t.page(t.url);await ready(p);
  assert.deepEqual(await p.evaluate(()=>[game.moves,game.helped,dialog.open,S.practice]),[2,true,false,s.practice],mode);
  assert.deepEqual(ledger(await read(p)),ledger(s),mode);await p.close();
 }
});
test('valle · de /prueba/ a la portada y a mina.html, con vuelta atrás',async t=>{
 const p=await t.page(t.url+'mina.html');
 await mine(p,'S.lvl=41;S.coins=617;S.sound=false;save()');
 const campaign=await read(p,classic);
 await p.goto(t.url+'prueba/');await ready(p);
 await p.locator('#start').tap();await p.locator('[data-tile="0"]').tap();await p.waitForFunction(()=>!busy&&game.used===1);
 const save=await raw(p);
 await p.goto(t.url);await ready(p);
 assert.deepEqual(await p.evaluate(()=>{window.asleep=true;return [game.index,game.used]}),[0,1]);
 await p.goto(t.url+'mina.html');
 assert.deepEqual(await mine(p,'[S.lvl,S.coins]'),[41,617]);assert.equal(await raw(p),save);
 for(const route of ['','prueba/']){
  await back(p,t.url+route);
  if(!route)assert.equal(await p.evaluate(()=>window.asleep),true,'El navegador debe recuperar la página dormida');
  assert.deepEqual(await p.evaluate(()=>[game.index,game.used]),[0,1]);assert.equal(await raw(p),save);
 }
 const now=await read(p,classic);
 assert.deepEqual([now.lvl,now.coins],[campaign.lvl,campaign.coins]);
});
test('valle · dos pestañas, la antigua no pisa a la nueva',async t=>{
 await borrow(t,'taller','S.done=4;S.stone=12;S.coins=14;S.active=null');
 const a=await t.page(t.url);await ready(a);
 const b=await t.page(t.url+'prueba/');await ready(b);
 await robot(b,()=>S.done===5&&dialog.open);
 const newest=await raw(b);
 await a.locator('#start').tap();await a.waitForFunction(()=>!!game);
 await a.evaluate('('+step+')()');
 await a.waitForFunction(()=>typeof S!=='undefined'&&S?.done===5);
 assert.equal(await raw(a),newest);
});
test('valle · al volver a una pestaña antigua se ve la partida reciente',async t=>{
 await borrow(t,'taller','S.done=4;S.stone=12;S.coins=14;S.active=null');
 const a=await t.page(t.url);await ready(a);await hide(a);
 const b=await t.page(t.url);await ready(b);
 await robot(b,()=>S.done===5&&dialog.open);
 const newest=await raw(b);await b.close();
 await show(a);
 await a.waitForFunction(()=>typeof S!=='undefined'&&S?.done===5,null,{timeout:4000});
 assert.equal(await raw(a),newest);
});
test('valle · volver atrás a una página dormida muestra la partida reciente',async t=>{
 await borrow(t,'taller','S.done=4;S.stone=12;S.coins=14;S.active=null');
 const p=await t.page(t.url);await ready(p);
 await p.goto(t.url+'prueba/');await ready(p);
 await robot(p,()=>S.done===5&&dialog.open);
 const newest=await raw(p);
 await back(p,t.url);
 await p.waitForFunction(()=>typeof S!=='undefined'&&S?.done===5,null,{timeout:4000});
 assert.equal(await raw(p),newest);
});
// La segunda pestaña gana un nivel. La primera sigue mostrando el anterior.
async function twoMines(t){
 const a=await t.page(t.url+'mina.html');
 await mine(a,'S.lvl=12;S.coins=100;S.sound=false;for(let i=1;i<12;i++)S.stars[i]=2;save()');
 await a.reload();await a.locator('#playCurrent').waitFor();
 const b=await t.page(t.url+'mina.html');await b.locator('#playCurrent').waitFor();
 await mine(b,'startLevel(12,[],false);G.over=G.win=true;G.used=8;save();void endLevel()');
 await b.waitForFunction(()=>window.__ev('S.lvl')===13&&JSON.parse(localStorage.getItem('mina-brillante-v1')).lvl===13);
 await b.close({runBeforeUnload:true});await pause(300);
 const best=await read(a,classic);assert.equal(best.lvl,13);
 return {a,best};
}
const kept=async(p,best)=>{
 const now=await read(p,classic);
 assert.deepEqual([now.lvl,now.coins,now.stars[12]],[best.lvl,best.coins,best.stars[12]],'La pestaña antigua ha borrado el nivel ganado');
};
test('clasica · tocar Jugar en la pestaña antigua',async t=>{
 const {a,best}=await twoMines(t);
 await a.locator('#playCurrent').tap();await pause(900);
 await kept(a,best);await a.reload();await a.waitForFunction(()=>window.__ev?.('S.lvl')===13);
});
test('clasica · ocultar la pestaña antigua sin tocar nada',async t=>{
 const {a,best}=await twoMines(t);
 await hide(a);await kept(a,best);
 await show(a);await a.waitForFunction(()=>window.__ev?.('S.lvl')===13,null,{timeout:4000});
 await kept(a,best);
});
test('clasica · una sola pestaña guarda, reanuda y borra como antes',async t=>{
 let p=await t.page(t.url+'mina.html');
 await mine(p,'S.lvl=12;S.coins=100;S.sound=false;save();startLevel(12,[],false)');
 await mine(p,'MINA.tap(G,MINA.scored(G)[0].i);save()');await hide(p);
 await p.close();p=await t.page(t.url+'mina.html');
 await p.locator('#resumeLevel').tap();assert.equal(await mine(p,'G.used'),1);
 await mine(p,'load({...fresh(),seen:true});save()');
 assert.equal((await read(p,classic)).lvl,1);
});
test('valle anterior · dos pestañas de valle.html',async t=>{
 const a=await t.page(t.url+'valle.html');await a.waitForFunction(()=>typeof V!=='undefined');
 const b=await t.page(t.url+'valle.html');await b.waitForFunction(()=>typeof V!=='undefined');
 await b.evaluate(()=>{V.dig(s,2);V.win(s,0);V.build(s,0);save()});
 const best=await raw(b,oldValley);assert.deepEqual(JSON.parse(best).built,[0]);await b.close();
 await a.evaluate(()=>{s.sound=!s.sound;save()});await pause(600);
 assert.deepEqual((await read(a,oldValley)).built,[0],'La pestaña antigua ha borrado el puente');
 await a.waitForFunction(()=>typeof s!=='undefined'&&s.built.includes(0));
});
test('red · cortada tras la primera descarga',async t=>{
 let p=await t.page(t.url);await cached(p);
 await p.goto(t.url+'prueba/');await cached(p);await ready(p);
 await p.locator('#start').tap();await p.locator('[data-tile="0"]').tap();await p.waitForFunction(()=>!busy&&game.used===1);
 const save=await raw(p);t.net('cortada');
 for(const route of ['','prueba/','index.html']){
  await p.close();p=await t.page(t.url+route);await ready(p);
  assert.deepEqual(await p.evaluate(()=>[game.index,game.used]),[0,1],route);assert.equal(await raw(p),save);
 }
 await p.goto(t.url+'mina.html');await p.waitForFunction(()=>window.__ev?.('S.lvl')===1);assert.equal(await raw(p),save);
},{sw:true});
test('red · cortada a mitad de la primera descarga no daña la partida',async t=>{
 let p=await t.page(t.url,{waitUntil:'commit'});t.net('cortada');await pause(400);
 await p.close();t.net('bien');
 p=await t.page(t.url);await ready(p);await cached(p);
 await p.locator('#start').tap();await p.locator('[data-tile="0"]').tap();await p.waitForFunction(()=>!busy&&game.used===1);
 t.net('cortada');await p.reload();await ready(p);assert.equal(await p.evaluate(()=>game.used),1);
},{sw:true});
for(const route of ['','prueba/','mina.html'])test('red · conectada pero sin respuesta, abrir /'+route,async t=>{
 let p=await t.page(t.url+route);await cached(p);await p.close();
 t.net('colgada');
 p=await t.page(null);
 await p.goto(t.url+route,{timeout:9000,waitUntil:'domcontentloaded'}).catch(()=>{throw Error('Pantalla en blanco más de 9 segundos con el juego ya descargado')});
},{sw:true});

// Un apagado brusco, sin aviso al navegador. No es un fallo del juego. Mide
// cuánto tarda Chrome en pasar a disco lo que el juego ya ha guardado.
async function blackout(){
 const server=await serve(),out=[];
 for(const wait of [0,2000,4000,6000,8000]){
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'cierre-'));
  let c=await persistent(dir),p=await c.newPage();
  await p.goto(server.url);await ready(p);
  await p.locator('#start').tap();await p.locator('[data-tile="0"]').tap();await p.waitForFunction(()=>!busy&&game.used===1);
  const save=await raw(p);await pause(wait);
  for(const id of fs.readdirSync('/proc').filter(n=>/^\d+$/.test(n)))try{
   if(fs.readFileSync('/proc/'+id+'/cmdline','utf8').split('\0').includes('--user-data-dir='+dir))process.kill(+id,'SIGKILL');
  }catch{}
  await pause(700);fs.rmSync(path.join(dir,'SingletonLock'),{force:true});
  c=await persistent(dir);p=await c.newPage();await p.goto(server.url);
  out.push(wait/1000+' s '+(await raw(p)===save?'conservado':'perdido'));
  await c.close();fs.rmSync(dir,{recursive:true,force:true});
 }
 server.close();
 console.log('INFO · apagado brusco tras el último toque ·',out.join(' · '));
}
(async()=>{
 const browser=await launch(),failed=[];
 try{
  for(const {name,run,opts} of cases.filter(c=>c.name.includes(process.env.SOLO||''))){
   const server=await serve(),errors=[];
   let c;
   try{
    c=await browser.newContext({...phone,serviceWorkers:opts.sw?'allow':'block'});
    await c.addInitScript(instrument,{fast:false});
    c.setDefaultTimeout(8000);
    const page=async(url,o)=>{
     const p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));
     if(url)await p.goto(url,o);return p;
    };
    // Un caso parado cuenta como fallo y no bloquea los siguientes.
    const limit=pause(60000).then(()=>{throw Error('El caso no termina en un minuto')});
    limit.catch(()=>{});
    await Promise.race([run({url:server.url,net:server.net,page}),limit]);assert.deepEqual(errors,[]);
    console.log('OK    ·',name);
   }catch(e){failed.push(name);console.log('FALLO ·',name,'\n       ',e.message.split('\n')[0])}
   finally{await c?.close();server.close()}
  }
  if(process.platform==='linux'&&(!process.env.SOLO||'apagado'.includes(process.env.SOLO)))await blackout();
 }finally{await browser.close()}
 console.log(failed.length?failed.length+' fallos':'Todo correcto');
 process.exit(failed.length?1:0);
})().catch(e=>{console.error(e);process.exitCode=1});

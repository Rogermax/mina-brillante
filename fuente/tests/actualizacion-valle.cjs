'use strict';
// VERSION_ANTERIOR=/ruta/a/web-4.3.0 node fuente/tests/actualizacion-valle.cjs
// Juega la campaña del valle con la web anterior, publica la actual en la
// misma dirección y abre en ella las partidas guardadas. CADA=n espacia la
// muestra. Las del guardián, El cargadero y los retos de Inés entran todas.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {launch,phone,instrument,step,ledger,valley}=require('./cierre-robot.cjs');
const app=path.resolve(__dirname,'../..'),before=process.env.VERSION_ANTERIOR&&path.resolve(process.env.VERSION_ANTERIOR);
assert(before,'Indica la web anterior con VERSION_ANTERIOR');
const versionOf=dir=>fs.readFileSync(path.join(dir,'index.html'),'utf8').match(/MINA_WEB="([^"]+)"/)[1];
const [from,to]=[before,app].map(versionOf),every=Number(process.env.CADA||25);
assert.notEqual(from,to);
let serving=before;
const types={'.html':'text/html','.js':'text/javascript','.webp':'image/webp','.png':'image/png','.webmanifest':'application/manifest+json'};
const server=http.createServer((req,res)=>{
 let file=new URL(req.url,'http://localhost').pathname.replace(/^\/mina-brillante\//,'');
 if(!file||file.endsWith('/'))file+='index.html';
 const full=path.join(serving,file),type=types[path.extname(file)];
 if(!type||file.includes('..')||!fs.existsSync(full)){res.writeHead(404);res.end();return}
 res.setHeader('content-type',type);res.setHeader('cache-control','public, max-age=600');res.end(fs.readFileSync(full));
});
// Avanza con los botones reales hasta que cambie el progreso o se cumpla 'stop'.
async function advance(p,stop){
 for(let quiet=0;quiet<600;){
  if(await p.evaluate(stop))return;
  if(await p.evaluate(step))quiet=0;else{quiet++;await p.waitForTimeout(4)}
 }
 throw Error('La partida no avanza · '+await p.evaluate(()=>document.body.innerText.slice(0,200)));
}
const ready=p=>p.waitForFunction(()=>typeof S!=='undefined'&&S&&document.querySelector('#stage').children.length>0);
const cells=board=>board.cells.map(c=>c&&[c.id,c.k,c.c,c.p,c.hp]);
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const root='http://127.0.0.1:'+server.address().port+'/mina-brillante/',b=await launch();
 try{
  const c=await b.newContext(phone),errors=[];
  c.on('page',p=>p.on('pageerror',e=>errors.push(e.message)));
  await c.addInitScript(instrument,{fast:true});
  const p=await c.newPage();p.setDefaultTimeout(20000);
  await p.goto(root);await ready(p);
  assert.equal(await p.evaluate(()=>window.MINA_WEB),from);
  await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
  await advance(p,()=>!!S.lake&&S.lake.built>=1);
  const saves=[...new Set((await p.evaluate(()=>window.__saves)).filter(([k])=>k===valley).map(([,v])=>v))];
  const last=saves.at(-1);
  // Una pestaña sigue abierta con la versión anterior mientras se publica.
  const stale=await c.newPage();await stale.goto(root);await ready(stale);
  serving=app;
  // Primera apertura tras publicar. La partida y las dos cachés se renuevan.
  await p.reload();await ready(p);
  assert.equal(await p.evaluate(()=>window.MINA_WEB),to);
  assert.deepEqual(ledger(await p.evaluate(()=>S)),ledger(JSON.parse(last)));
  await p.waitForFunction(async v=>{const k=await caches.keys();return k.includes('mina-'+v[1])&&!k.includes('mina-'+v[0])},[from,to]);
  await advance(p,()=>S.lake.step>=1);
  const recent=await p.evaluate(k=>localStorage.getItem(k),valley);
  await stale.evaluate(()=>writeSave()).catch(()=>{});
  await stale.waitForFunction(v=>window.MINA_WEB===v,to);await ready(stale);
  assert.equal(await stale.evaluate(k=>localStorage.getItem(k),valley),recent,'La pestaña antigua no debe pisar el avance');
  await stale.close();
  // La misma partida, por la dirección anterior.
  await p.goto(root+'prueba/');await ready(p);
  assert.deepEqual(ledger(await p.evaluate(()=>S)),ledger(JSON.parse(recent)));
  let opened=0,boards=0,shots=0,restarted=0;
  const picked=saves.filter((v,n)=>{
   const s=JSON.parse(v),i=s.active?.board.index;
   return n%every===0||i===8||i===11||s.range!=null;
  });
  for(const v of picked){
   const s=JSON.parse(v);
   // Desde una página del mismo origen que no escribe la partida.
   await p.goto(root+'manifest.webmanifest');
   await p.evaluate(([k,v])=>localStorage.setItem(k,v),[valley,v]);
   await p.goto(root);await ready(p);
   const now=await p.evaluate(()=>({S:JSON.parse(JSON.stringify(S)),board:game&&JSON.parse(JSON.stringify(MINA.snapshot(game).board)),shot:shooting?.g.cells.map(c=>c&&[c.k,c.p])}));
   // Al llegar «Junta fuerza», una galería a medias de la regla anterior vuelve
   // a empezar: se conserva todo lo ganado y solo se pierde ese tablero.
   const changed=s.active&&!s.active.board.over&&!s.active.board.next&&await p.evaluate(i=>!!chapters[i]?.sum,s.active.board.index);
   if(changed){
    restarted++;
    assert.deepEqual(ledger(now.S),ledger(s));
    assert(!now.board,'La galería '+(s.active.board.index+1)+' debe empezar de nuevo');
   }else if(s.active&&!s.active.board.over){
    boards++;
    assert.deepEqual(ledger(now.S),ledger(s));
    assert.deepEqual(cells(now.board),cells(s.active.board));
    assert.equal(now.board.moves,s.active.board.moves);
   }else if(!s.active)assert.deepEqual(ledger(now.S),ledger(s));
   if(s.range!=null){shots++;assert.equal(now.S.range,s.range);assert(now.shot)}
   // Seguir jugando hasta el siguiente premio o pago.
   const at=JSON.stringify(ledger(now.S));
   await p.evaluate(([at,f])=>{window.__at=at;window.__ledger=eval('('+f+')')},[at,ledger.toString()]);
   await advance(p,()=>JSON.stringify(window.__ledger(S))!==window.__at);
   opened++;
  }
  assert.deepEqual(errors,[]);
  console.log('OK · De la',from,'a la',to,'·',saves.length,'guardados de la campaña,',opened,'abiertos y continuados,',boards,'con el tablero a medias,',restarted,'que vuelven a empezar por la regla nueva y',shots,'con un reto de Inés.');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>{server.closeAllConnections();server.close()});

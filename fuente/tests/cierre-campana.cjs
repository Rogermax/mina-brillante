'use strict';
// node fuente/tests/cierre-campana.cjs
// Juega El valle olvidado desde el primer toque hasta el lago y anota cada
// guardado. Después cierra el juego en cada uno de ellos, lo vuelve a abrir y
// comprueba que el siguiente premio o pago es el mismo que sin el cierre.
//   CADA=10     prueba uno de cada diez cortes
//   VER=1       muestra los cortes que cambian una invitación opcional
const assert=require('node:assert/strict');
const {valley,serve,launch,phone,instrument,step,ledger}=require('./cierre-robot.cjs');
const every=Number(process.env.CADA||1),json=JSON.stringify;
assert(Number.isInteger(every)&&every>0);

// Se ejecuta en la página. Juega hasta 'limit' cambios en el registro.
async function run({stepCode,ledgerCode,key,limit,built}){
 const step=eval('('+stepCode+')'),ledger=eval('('+ledgerCode+')');
 const wire=new MessageChannel(),turn=()=>new Promise(f=>{wire.port1.onmessage=f;wire.port2.postMessage(0)});
 const active=S.active,saves=[],trail=[JSON.stringify(ledger(S))];
 // El tablero reanudado debe ser el guardado, ficha a ficha.
 const same=!game||!active||active.board.over||
  JSON.stringify([game.cells,game.moves,game.used,game.goal])===JSON.stringify([active.board.cells,active.board.moves,active.board.used,active.board.goal]);
 let since=performance.now();
 while(trail.length<=limit){
  if(step())since=performance.now();
  else if(performance.now()-since>8000)return {same,saves,trail,stuck:document.body.innerText.slice(0,160)};
  await turn();
  for(const [k,v] of window.__saves.splice(0))if(k===key){
   saves.push(v);
   const now=JSON.stringify(ledger(JSON.parse(v)));
   if(now!==trail.at(-1))trail.push(now);
  }
  if(built&&S.lake?.built>=built)break;
 }
 return {same,saves,trail};
}
(async()=>{
 const server=await serve(),browser=await launch(),errors=[];
 const args={stepCode:step.toString(),ledgerCode:ledger.toString(),key:valley};
 async function tab(){
  const c=await browser.newContext({...phone,serviceWorkers:'block'});
  await c.addInitScript(instrument,{fast:true});
  const p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));
  return p;
 }
 try{
  const p=await tab();await p.goto(server.url);
  const whole=await p.evaluate(run,{...args,limit:Infinity,built:13});
  await p.context().close();
  assert.equal(whole.stuck,undefined);
  const saves=[...new Set(whole.saves)],path=[];
  const at=saves.map(raw=>{
   const now=json(ledger(JSON.parse(raw)));
   if(path.at(-1)!==now)path.push(now);
   return path.length-1;
  });
  console.log('Campaña completa ·',saves.length,'guardados distintos y',path.length-1,'premios, pagos o avances.');
  const cuts=saves.map((_,k)=>k).filter(k=>k%every===0&&at[k]<path.length-1),total=cuts.length;
  const lost=[],bad=[];
  await Promise.all([1,2,3,4].map(async()=>{
   const p=await tab();
   while(cuts.length){
    const k=cuts.shift();
    // Un archivo cualquiera del mismo origen permite preparar el guardado.
    await p.goto(server.url+'icon-192.png');
    await p.evaluate(([key,v])=>{localStorage.clear();localStorage.setItem(key,v)},[valley,saves[k]]);
    await p.goto(server.url);
    const out=await p.evaluate(run,{...args,limit:1});
    // Una victoria sin cobrar se entrega al abrir, antes de la primera lectura.
    const i=out.trail[0]===path[at[k]]?at[k]:at[k]+1;
    const now=out.trail.map(JSON.parse),want=path.slice(i,i+now.length).map(JSON.parse);
    if(out.same&&!out.stuck&&json(now)===json(want))continue;
    const core=o=>json({...o,extra:null});
    const invited=want[1]&&json(want[1].extra)!==json(want[0].extra)&&core(want[1])===core(want[0]);
    // Solo se admite perder la invitación a un reto opcional.
    const only=out.same&&!out.stuck&&json(now[0])===json(want[0])&&invited&&json(now[1]?.extra)===json(now[0].extra);
    (only?lost:bad).push({k,done:want[0].done,now,want,stuck:out.stuck,same:out.same});
   }
  }));
  if(process.env.VER)console.log(json(lost.map(x=>[x.k,x.done,x.want[1].extra])));
  if(bad.length)console.log(json(bad.slice(0,5),null,1));
  assert.equal(bad.length,0,bad.length+' cortes cambian un premio, un pago o el tablero');
  assert.deepEqual(errors,[]);
  console.log('OK ·',total,'cierres. Ningún premio, pago o tablero cambia. En',lost.length,'solo desaparece la invitación opcional que estaba en pantalla.');
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

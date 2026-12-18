'use strict';
// Partida larga opcional. Juega de verdad con el motor, sin inyectar monedas, victorias ni señales.
// Elige el grupo mejor puntuado, aprende talentos con PE, pide movimientos y resuelve las parejas.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const root='http://127.0.0.1:'+(Number(process.argv[2])||8000)+'/';
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const p=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block',reducedMotion:'reduce'});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(m.type()==='log')console.log(m.text().slice(0,200))});
  await p.addInitScript(()=>{
   let seed=38127;
   Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  });
  await p.goto(root+'mina.html?tren=1');
  const ev=s=>p.evaluate(s=>window.__ev(s),s);
  await ev('S.sound=false;S.hints=false');
  const results=await ev('('+journey.toString()+')()');
  console.log(results);
  assert.equal(results.wins,120);
  assert.equal(results.spent,4355);
  assert.equal(results.built,24);
  assert.equal(results.wins,results.level-1);
  assert.equal(results.exercises,24+results.signals);
  assert.deepEqual(errors,[]);
  await p.reload();
  assert.deepEqual(await ev('[S.lvl,S.tren.built,S.tren.wins,S.coins]'),[121,24,0,results.balance]);
  console.log('OK · Partida nueva hasta la cumbre y recuperación al volver a abrir.');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});

async function journey(){
 let wins=0,moves=0,exercises=0,spent=0,rescues=0;
 const click=sel=>{
  const b=document.querySelector(sel);
  if(!b||b.disabled)throw Error('Falta '+sel+' en el nivel '+S.lvl+' · '+document.querySelector('#sheet').innerText.slice(0,200));
  b.click();
 };
 const until=async selector=>{
  for(let i=0;i<160;i++){
   if(document.querySelector(selector))return;
   await new Promise(resolve=>setTimeout(resolve,35));
  }
  throw Error('Se esperaba '+selector+' en '+S.lvl);
 };
 const mind=async()=>{
  click('[data-game=parejas]');click('#go');
  for(let i=0;i<3;i++){
   await until('#stage:not([data-answered]) .puzzle');
   const groups={};
   for(const b of document.querySelectorAll('.puzzle button'))(groups[b.getAttribute('aria-label')]??=[]).push(b);
   click('#stage .btn');
   for(const cards of Object.values(groups))for(const b of cards)b.click();
  }
  await until('#ok');click('#ok');exercises++;
 };
 const learn=['espejo','tiempo','forja','cantera','margen','taller','seismo','fusion','instante','magnetita','biblioteca','pureza','titan'];
 while(S.tren.built<Rail.total){
  const {q,win,mind:missing,gold}=Rail.status(S);
  if(win||gold){
   while(learn.length&&Talents.learn(S,learn[0]))learn.shift();
   if(wins>159)throw Error('Demasiadas partidas para pagar el tren');
   click('[data-rail=play]');if(!G)click('.mission #go');
   for(let i=0;i<150;i++){
    if(G.over){
     if(G.win)break;
     click('#exm');await mind();rescues++;
    }else{
     const lit=Lessons.target(MINA,G,cur.lesson);
     const next=lit.length?{i:lit[0]}:MINA.scored(G)[0];
     if(!next)throw Error('Sin jugadas en '+S.lvl);
     await hitTile(next.i);moves++;
    }
   }
   if(!G.win)throw Error('El recorrido no ha superado el nivel '+S.lvl+' en '+G.used+' jugadas. Objetivos restantes '+JSON.stringify(G.goal));
   await until('#wonRail');click('.roadDetails summary');click('#wonRail');wins++;
   if(wins%10===0)console.log(wins+' niveles · '+moves+' jugadas · '+S.tren.built+' obras · '+S.coins+' monedas');
   continue;
  }
  if(missing){click('[data-rail=mind]');await mind();continue}
  if(q.puzzle){
   const b=Rail.board(S.tren);
   click('[data-rail=route]');
   for(const i of b.route.slice(1))click('[data-rail=square][data-i="'+i+'"]');
  }
  const coins=S.coins;
  click('[data-rail=build]');
  spent+=coins-S.coins;
  if(S.coins<0)throw Error('Saldo negativo');
  click('.rwRight [data-rail=work]');
 }
 return {level:S.lvl,built:S.tren.built,wins,moves,exercises,rescues,signals:S.tren.brain,spent,balance:S.coins,talents:S.talents.length};
}

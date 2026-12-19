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
  // El modo rápido solo acorta la espera de las animaciones en esta pestaña.
  if(process.env.RAPIDO)await p.addInitScript(()=>{
   const real=window.setTimeout;
   window.setTimeout=(cb,ms,...a)=>real(cb,Math.min(ms,14),...a);
  });
  await p.goto(root+'mina.html?tren=1');
  const ev=s=>p.evaluate(s=>window.__ev(s),s);
  await ev('S.sound=false;S.hints=false');
  const results=await ev('('+journey.toString()+')()');
  console.log(results);
  assert.equal(results.wins,120);
  assert(results.rescues<=results.wins+results.losses);
  assert(results.invested>=224);
  assert(results.losses<100);
  assert.equal(results.spent,4355);
  assert.equal(results.built,24);
  assert.equal(results.wins,results.level-1);
  assert.equal(results.exercises,24+results.signals);
  assert.deepEqual(errors,[]);
  await p.reload();
  assert.deepEqual(await ev('[S.lvl,S.tren.built,S.tren.wins,S.coins]'),[121,24,0,results.balance]);
  console.log('OK · Partida nueva hasta la cumbre y recuperación al volver a abrir.');
  if(process.env.PROFUNDO){
   const go=sel=>p.locator(sel).click();
   await go('#homeMenu');await go('#mAltar');await go('#reb');await go('#yes');
   assert.deepEqual(await ev('[S.lvl,S.pe,S.talents.length,S.rb,S.dp[0].lvl,S.rp]'),[1,0,0,1,121,9]);
   await go('[data-r=r_mov]');await go('[data-r=r_pow]');await go('#x');await go('#x');
   assert.deepEqual(await ev('[S.rp,Descent.total(Descent.active(S)),S.tren.built]'),[4,2,24]);
   const second=await ev('('+journey.toString()+')(true)');
   console.log(second);assert.equal(second.wins,60);assert.equal(second.level,61);
   assert(second.rescues<=second.wins+second.losses);
   assert(second.invested>=80);assert.equal(second.shield,10);
   await p.reload();
   assert.deepEqual(await ev('[S.rb,DEP(),S.lvl,S.tren.built,S.dp[0].lvl]'),[1,1,61,24,121]);
   await go('#homeMenu');await go('#mAltar');await go('#returnMine');
   assert.deepEqual(await ev('[DEP(),S.lvl,passOpts(S.lvl).echo]'),[0,121,2]);
   assert.deepEqual(errors,[]);
   console.log('OK · 60 niveles a 600 m, primer escudo sin PE y vuelta al 121 con doble fuerza.');
  }
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});

async function journey(deep=false){
 let wins=0,moves=0,exercises=0,spent=0,rescues=0,losses=0,shield=0;
 const click=sel=>{
  const b=document.querySelector(sel);
  if(!b||b.disabled)throw Error('Falta '+sel+' en el nivel '+S.lvl+' · '+document.querySelector('#sheet').innerText.slice(0,200));
  b.click();
 };
 const until=async selector=>{
  for(let i=0;i<420;i++){
   if(document.querySelector(selector))return;
   await new Promise(resolve=>setTimeout(resolve,35));
  }
  throw Error('Se esperaba '+selector+' en '+S.lvl);
 };
 const mind=async()=>{
  if(run.id!=='parejas'){click('#changeGame');click('[data-game=parejas]')}
  const hub=run.fromHub;
  click('#go');
  for(let i=0;i<3;i++){
   await until('#stage:not([data-answered]) .puzzle');
   const groups={};
   for(const b of document.querySelectorAll('.puzzle button'))(groups[b.getAttribute('aria-label')]??=[]).push(b);
   click('#stage .btn');
   for(const cards of Object.values(groups))for(const b of cards)b.click();
  }
  if(hub==='rescue'||hub==='shield')await until('#ov[hidden],.mission');
  else if(hub==='starter'){await until('#toMap');click('#toMap')}
  else{await until('#ok');click('#ok')}
  exercises++;
 };
 // El gasto y las ayudas proceden de esta partida. Un fallo obliga a
 // volver a intentarlo y, cuando se agotan las vidas, a ganar otra en Mente.
 while(deep?wins<60:S.tren.built<Rail.total){
  const {q,win,mind:missing,gold}=deep?{win:true}:Rail.status(S);
  if(win||gold){
   if(!S.lives){training('vida',!deep);await mind();if(deep)closeSheet();continue}
   if(losses>=100)throw Error('Demasiados intentos en '+S.lvl);
   if(S.lvl>=4&&(!deep||shield)){
    const goal=Math.min(440,Math.round((S.lvl-1)*2.65));
    const plan=Talents.propose(S,goal);
    if(plan.steps.length&&Talents.applyPlan(S,plan)){setMax();save();hud()}
   }
   if(wins>159)throw Error('Demasiadas partidas para pagar el tren');
   // Si también falta una señal, el taller propone Mente. Seguimos
   // ganando niveles desde la portada antes de reclamar la pieza.
   if(!deep&&missing)click('[data-rail=close]');
   click(deep||missing?'#playCurrent':'[data-rail=play]');
   if(!G&&$('#prepareShield')){
    if(deep&&!shield){
     if(S.talents.length)throw Error('Se invirtieron PE antes del escudo');
     shield=S.lvl;
    }
    click('#prepareShield');
    if(run){await mind();closeSheet();if(!deep)openRail();continue}
    await until('.mission #go');
   }
   if(!G){
    if(LV(S.lvl).bossHp)for(const id of ['star','bomb','dyn'])if(S.bo[id])click('.mission [data-b='+id+']');
    click('.mission #go');
   }
   for(let i=0;i<150;i++){
    if(G.over){
     if(G.win)break;
     if(cur.extra){
      click('#give');losses++;if(!deep)openRail();break;
     }
     await until('.rescuing #go');await mind();rescues++;
    }else{
     const lit=Lessons.target(MINA,G,cur.lesson);
     const next=lit.length?{i:lit[0]}:MINA.scored(G)[0];
     if(!next)throw Error('Sin jugadas en '+S.lvl);
     await hitTile(next.i);moves++;
    }
   }
   if(!G)continue;
   if(!G.win)throw Error('El recorrido no ha superado el nivel '+S.lvl+' en '+G.used+' jugadas. Objetivos restantes '+JSON.stringify(G.goal));
   await until('#continueMap');click('#continueMap');
   if(!deep){click('#homeMenu');click('[data-n=train]')}
   wins++;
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
 return {level:S.lvl,built:S.tren.built,wins,losses,moves,exercises,rescues,shield,invested:Talents.invested(S.talents),signals:S.tren.brain,spent,balance:S.coins,talents:S.talents.length};
}

'use strict';
// Comprobar cada opción de los planos de Inés y la pista tras ganar una
// bomba. Se comparte el motor del lago y se añade la capa del reto.
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const fs=require('node:fs'),path=require('node:path');
const {MINA,ORE,lakeStage,routeGame,chapters,railKit}=require('./motor-lago.cjs');
const read=name=>fs.readFileSync(path.resolve(__dirname,'../olvidado/'+name),'utf8');
const source=read('estaciones.js')+'\n'+read('tiro.js');
const {rangeBoard,shotDays,lateShots,latePlans,stationShots,stationTasks,shootingPlan,state,giftHint,groupWithGift}=new Function('ORE','MINA',source+
 '\nlet S={};return {state:s=>{S=s},rangeBoard,shotDays,lateShots,latePlans,stationShots,stationTasks,shootingPlan,giftHint,groupWithGift}')(ORE,MINA);

const drawing=n=>rangeBoard(n).cells.map(c=>!c?'.':c.k==='r'?'2':c.p).join();
// Un reto a medias guarda solo su número. Estos tableros son los de la 4.3.0
// y no pueden cambiar al añadir planos.
assert.equal(createHash('sha256').update(Array.from({length:2100},(_,n)=>drawing(n)).join('|')).digest('hex').slice(0,16),
 'f15df0cf837377d8','Un número guardado cambia de tablero');
const offered=shotDays.map(done=>{state({done});return shootingPlan()});
assert.deepEqual(offered,[0,1,2,3,4,5,6,7,lateShots,lateShots+1,lateShots+2,11]);
state({done:67,lake:{step:1,built:4}});
assert.equal(shootingPlan(),14);
const picked=require('./candidatos-ines.cjs');
assert.equal(new Set(stationTasks.map(t=>t.plan.join())).size,6);
for(const {plan} of stationTasks)assert(picked.some(c=>c.plan.join()===plan.join()&&!picked.picks.includes(c.id)),'Plano de estación sin validar');
assert.deepEqual(latePlans,picked.picks.map(id=>picked.find(c=>c.id===id).plan));

for(const n of [...Array(50).keys(),...latePlans.map((_,i)=>lateShots+i),...stationTasks.map((_,i)=>stationShots+i)]){
 const g=rangeBoard(n),wins=[];
 for(const [i,c] of g.cells.entries()){
  if(c?.k!=='p')continue;
  const trial=rangeBoard(n);
  assert(MINA.tap(trial,i));
  if(trial.win)wins.push(i);
 }
 assert.deepEqual(wins,[g.aim],'Plano '+n);
}
function play(g,label){
 let gift=true;
 while(!g.over){
  const first=ORE.suggest(g);
  const i=(gift?giftHint(g,first):first)[0];
  if(gift&&g.cells[i].k==='g'){
   const natural=MINA.powerFor(g,MINA.group(g,i));
   const frames=groupWithGift(g,i);
   assert.equal(frames[0].fx.made,natural==='star'?'star':'bomb',label);
   gift=false;
  }else assert(ORE.tap(g,i),label);
  assert(g.used<40,label);
 }
 assert(!gift&&g.win,label);
}
for(const n of shotDays){
 const level=chapters[n];
 const kit=n>=48?{...railKit(6),starlight:n>=56}:n>=18?railKit(level.station):{forge:true};
 play(ORE.create(level,n>=48?3:2,kit),'Galería '+(n+1));
}
for(let built=0;built<4000;built+=2){
 const serial=built*4+1;
 play(routeGame(lakeStage(serial),Math.max(0,built-4)),'Encargo '+(serial+1));
}
console.log('OK · 59 planos con solución única, '+shotDays.length+' galerías y 2.000 encargos con la bomba de Inés.');

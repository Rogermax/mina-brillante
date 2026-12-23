'use strict';
// Comprobar cada opción de los planos de Inés y la pista tras ganar una
// bomba. Se comparte el motor del lago y se añade la capa del reto.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {MINA,ORE,lakeStage,routeGame,chapters,railKit}=require('./motor-lago.cjs');
const source=fs.readFileSync(path.resolve(__dirname,'../olvidado/tiro.js'),'utf8');
const {rangeBoard,shotDays,giftHint,groupWithGift}=new Function('ORE','MINA',source+
 '\nreturn {rangeBoard,shotDays,giftHint,groupWithGift}')(ORE,MINA);

for(let n=0;n<50;n++){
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
console.log('OK · 50 planos con solución única, '+shotDays.length+' galerías y 2.000 encargos con la bomba de Inés.');

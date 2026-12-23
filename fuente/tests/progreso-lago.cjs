'use strict';
// Comprobar la ventaja de la herramienta sin confundirla con la facilidad
// de la semilla. Se vuelven a jugar las mismas vetas siguiendo las pistas.
const assert=require('node:assert/strict');
const {ORE,MINA,lakeStage,routeGame,routeDice,works,firstLights,signalChart,
 lightSolutions,lightPath,bestMirror,turnsToLight}=require('./motor-lago.cjs');

const dice=routeDice(102),seals=1000;
const used=[0,0,0,0];
let matched=0,other=0,pairs=0,random=0,biggest=0;
function play(board,choose){
 while(!board.over){
  assert(board.used<36,'Demasiados golpes en '+board.L.serial);
  assert(ORE.tap(board,choose(board)),'Sin jugada en '+board.L.serial);
 }
 return board.win;
}
for(let n=0;n<seals;n++){
 const trip=9+n;
 const level=lakeStage((trip+works.length)*4+3);
 for(let advantage=0;advantage<=3;advantage++){
  const g=routeGame(level,trip+advantage);
  const original=JSON.stringify(MINA.snapshot(g));
  const clone=()=>MINA.resume(JSON.parse(original));
  if(!advantage){
   biggest+=Number(play(clone(),b=>{
    const moves=MINA.candidates(b);
    return (moves.find(c=>c.p)||moves.sort((a,c)=>c.grp.length-a.grp.length)[0]).i;
   }));
   for(let j=0;j<5;j++)random+=Number(play(clone(),b=>{
    const moves=MINA.candidates(b);return moves[dice(moves.length)].i;
   }));
  }
  // Con dos mejoras importa el color. Con tres, basta cualquier pareja.
  if(advantage>=2){
   for(const c of MINA.candidates(g)){
    if(!c.grp)continue;
    const test=clone(),right=test.cells[c.i].c===level.rune;
    assert(ORE.tap(test,c.i));
    assert.equal(test.win,advantage===3||right,'Color y fuerza en '+level.serial);
    if(advantage===2){if(right)matched++;else other++}
    else if(c.grp.length===2)pairs++;
   }
  }
  assert(play(g,b=>ORE.suggest(b)[0]));
  used[advantage]+=g.used;
 }
}
assert(used[0]>used[1]&&used[1]>used[2]&&used[2]===seals&&used[3]===seals);
assert(matched&&other&&pairs);
console.log('OK ·',seals,'sellos · media de golpes con 0, 1, 2 y 3 mejoras',used.map(v=>v/seals));
console.log('Grupos del color del sello',matched,'· de otro color',other,'· parejas',pairs);
console.log('Al azar',random,'de',5*seals,'· poder o grupo mayor',biggest,'de',seals);

// Desde cualquier posición, la pista debe ahorrar un giro hasta la
// solución más cercana, aunque haya varios caminos posibles.
let states=0,tips=0;
function verify(a){
 const solutions=lightSolutions(a);
 assert(solutions.length);
 assert(a.mask<2**a.glass.length);
 const distance=mask=>Math.min(...solutions.map(m=>turnsToLight(m,mask)));
 for(let mask=0;mask<2**a.glass.length;mask++){
  states++;
  if(lightPath(a,mask).lit)continue;
  const tip=bestMirror(a,mask,solutions);
  assert(tip!=null);
  assert.equal(distance(mask^(1<<tip)),distance(mask)-1);
  tips++;
 }
}
firstLights.forEach(verify);
for(let n=0;n<2500;n++)verify(signalChart(42+12*n));
console.log('OK ·',states,'posiciones de espejos, de ellas',tips,'con pista.');

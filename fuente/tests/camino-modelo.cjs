'use strict';
// node fuente/tests/camino-modelo.cjs
const assert=require('node:assert/strict');
const M=require('../engine'),levels=require('../levels'),moves=require('../moves.json');
const J=require('../camino/avance'),E=require('../camino/temporadas');
const land=J.village(null);
const play=lvl=>({lvl,coins:0,bo:{dyn:0,bomb:0,star:0}});
for(let i=1;i<=12;i++){
 const a=J.progress(play(i),land);
 assert.deepEqual(J.milestones.filter(t=>a[t.id]).map(t=>t.at),[2,3,5,7,10].filter(n=>n<i));
}
for(const s of [{lvl:1,maxLvl:40},{lvl:1,rb:1}])assert(J.milestones.every(t=>J.progress(s,land)[t.id]));
assert(J.progress({lvl:1,talents:['tiempo']},land).tree);
assert(J.progress({lvl:1,tren:{built:2}},land).valley);
assert(J.progress({lvl:1,ex:{ruta:{plays:1}}},land).mind);
assert(J.progress({lvl:1,tren:{wins:1,brain:1}},land).train===false);
assert.deepEqual(J.village({version:1,built:[0,1,2],won:[0]}).built,[0]);
const town=J.village({version:1,built:[1,0,2],won:[0,1,2]});
assert.deepEqual(J.benefits(town,levels[0]),{pick:0,turn:0,star:0});
assert.deepEqual(J.benefits(town,levels[2]),{pick:1,turn:0,star:0});
assert.deepEqual(J.benefits(town,levels[3]),{pick:0,turn:1,star:0});
assert.deepEqual(J.benefits(town,{goals:{rocks:true,gold:1},bossHp:50}),{pick:1,turn:1,star:1});
// La partida guiada se puede terminar tocando cualquier rubí marcado, sin ayuda.
const L1={...levels[0],moves:moves[0]};
const initial=M.newGame(L1,{seed:20261216});
const red=g=>M.scored(g).find(x=>x.grp&&g.cells[x.i].c===0)?.grp;
assert.equal(red(initial).length,9);
for(const i of red(initial)){
 const turn=M.resume(structuredClone(M.snapshot(initial)));M.tap(turn,i);
 assert.equal(turn.goal.g[0],3);assert(red(turn)?.length>=3);
 for(const j of red(turn)){
  const end=M.resume(structuredClone(M.snapshot(turn)));M.tap(end,j);assert(end.win);
 }
}
// Cambio de semana local, ruta interrumpida, un único cobro por etapa y rotación.
for(const monday of [new Date(2026,2,30),new Date(2026,9,26),new Date(2027,0,4)]){
 const sun=new Date(+monday-1);
 assert.equal(E.week(monday)-E.week(sun),1);
}
for(let w=2000;w<2003;w++){
 const s=play(11),v=E.visit(s,w);
 assert.equal(v.step,0);
 assert.equal(E.claim(s,{...v,step:2}),undefined);
 assert.equal(E.claim(s,v).item,'dyn');
 assert.equal(E.claim(s,v),undefined);
 assert.equal(E.visit(s,w+1).step,0);
 assert.equal(E.visit(s,w+3).step,1);
 const second=E.visit(s,w+3);assert.equal(E.claim(s,second).item,'bomb');
 assert.equal(E.claim(s,{...second,w}),undefined);
 assert.equal(E.claim(s,E.visit(s,w+3)).item,'star');
 assert.equal(E.visit(s,w+3).step,3);assert.equal(E.visit(s,w+6).step,0);
 assert.equal(E.claim(s,E.visit(s,w+3)),undefined);
 assert.deepEqual([s.coins,s.bo,s.lvl],[115,{dyn:1,bomb:1,star:1},11]);
}
// El simulador elige un buen grupo en el 60 % de las jugadas y varía el resto.
const distinct=new Set();
for(const m of E.maps){
 const rates=[];
 for(const {level:L} of m.stages){
  distinct.add(L.map.join('/'));
  assert.equal(L.map.length,8);assert(L.map.every(row=>row.length===7));
  assert(Object.keys(L.goals.gems||{}).every(c=>+c<L.colors));
  let won=0;
  for(let seed=1;seed<=240;seed++){
   const g=M.newGame(L,{seed:seed*1663+381});
   for(let j=0;!g.over&&j<L.moves;j++){
    const i=M.botPick(g,.60);assert(i>=0);M.tap(g,i);
   }
   assert(g.over);won+=Number(g.win);
  }
  rates.push(Math.round(100*won/240));
 }
 console.log(m.name,rates);
 assert(rates[0]>=88&&rates[0]>rates[1]&&rates[1]>rates[2]&&rates[2]>=50&&rates[2]<=75);
}
assert.equal(distinct.size,9);
console.log('OK · Primera lección, hitos, ventajas, calendario y 2160 partidas de temporada.');

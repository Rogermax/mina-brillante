'use strict';
// node fuente/tests/equilibrio.cjs [rondas por nivel y perfil]. Las parejas
// de la comparación usan las mismas semillas. No son porcentajes de personas.
const assert=require('node:assert/strict');
const M=require('../engine'),D=require('../camino/profundidad'),T=require('../talentos');
const curve=require('../gen2/curva.json'),C=require('../gen2/curva.cjs');
const rounds=Math.max(8,Number(process.argv[2])||24);
const percent=(n,d)=>Math.round(100*n/d);
function profile(d,k,name){
 const s=C.player(d,k,'none');
 if(d===1)s.rt={r_mov:1,r_pow:1};
 if(name!=='none'){
  const budget=Math.floor((k-1)*(name==='guided'?1.65:2.65));
  s.pe=budget;
  const path=T.propose(s,budget);
  if(path.steps.length)assert(T.applyPlan(s,path));
 }
 if(name==='prepared'&&(d||k>10))s.tren.built=d?18:Math.min(24,Math.floor(k/5));
 return s;
}
function result(L,d,k,name){
 const s=profile(d,k,name),opts=C.options(s,L);
 if(name==='prepared'){
  if(L.bossHp)opts.boosters.unshift('dyn','bomb','star');
  if(L.goals.gold)opts.extraMoves++;
 }
 let first=0,after=0;
 for(let trial=0;trial<rounds;trial++){
  const g=C.play(L,opts,d*19009+k*3623+trial,.9);
  first+=Number(g.win);
  if(!g.win){
   M.addMoves(g,8);
   while(!g.over){
    const c=M.scored(g)[0];assert(c&&M.tap(g,c.i));
    assert(g.used<=L.moves+opts.extraMoves+14);
   }
  }
  after+=Number(g.win);
 }
 return [first,after];
}
assert.deepEqual(curve.map(row=>row.length),[230,60,60,60]);
const groups={},danger=[];
let count=0;
for(const [d,row] of curve.entries()){
 for(let k=1;k<=row.length;k++){
  const template=C.raw(d,k),copy=JSON.stringify(template),L=D.board(template,k,d,curve);
  assert.equal(!!L.bossHp,k%10===0);
  assert.equal(L.moves,row[k-1]);assert(L.moves>=6&&L.moves<=34);
  assert(Object.entries(L.goals.gems||{}).every(([c,n])=>+c<L.colors&&n>0));
  assert.equal(JSON.stringify(template),copy);
  count++;
  // La lección y los primeros dos guardianes tienen pruebas específicas.
  if(!d&&k<=21)continue;
  const section=(d+1)*300+' m · '+(d?(k<=30?'1–30':'31–60'):k<=50?'22–50':k<=100?'51–100':k<=150?'101–150':'151–230');
  const g=groups[section]??={total:0,none:0,guided:0,prepared:0,after:0};
  g.total+=rounds;
  // Se ignora el escudo a propósito para medir el combate físico sin PE.
  g.none+=result(L,d,k,'none')[0];
  g.guided+=result(L,d,k,'guided')[0];
  const [a,b]=result(L,d,k,'prepared');
  g.prepared+=a;g.after+=b;
  if(b<rounds*.1)danger.push([d,k,L.moves,b]);
 }
}
console.table(Object.fromEntries(Object.entries(groups).map(([name,g])=>[name,{
 'sin PE':percent(g.none,g.total),'con árbol':percent(g.guided,g.total),
 'con equipo':percent(g.prepared,g.total),'equipo y rescate':percent(g.after,g.total)
}])));
console.log('Tableros con menos del 10 % de victorias tras el rescate',JSON.stringify(danger));
for(const [stage,g] of Object.entries(groups)){
 assert(g.guided>g.none,stage+' · el árbol debe suponer una ventaja');
 assert(g.after>g.prepared,stage+' · el rescate debe importar');
 assert(g.after/g.total>.52,stage+' · la campaña debe seguir siendo viable');
 if(stage!=='300 m · 22–50')assert(g.none/g.total<.55,stage+' · demasiadas victorias sin PE');
}
for(let d=0;d<=12;d++)for(let k of [1,5,10,20,30,31,60,61,89,90,120,201,230,231,350,460,2010]){
 const L=D.board(C.raw(d,k),k,d,curve);
 assert(L.moves>0);assert.equal(Boolean(L.bossHp),k%10===0);
 assert(L.bossHp==null||L.bossHp<=110);
}
console.log('OK · '+count+' tableros, '+(count-21)*rounds*3+' partidas, ciclos de profundidad y retorno.');

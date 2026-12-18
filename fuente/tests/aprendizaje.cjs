'use strict';
// node fuente/tests/aprendizaje.cjs
// Simula con un azar distinto al de las caídas. Los perfiles parten del mismo tablero.
const assert=require('node:assert/strict');
const M=require('../engine'),T=require('../talentos'),J=require('../camino/avance');
const lessons=require('../camino/inicio'),levels=require('../levels'),moves=require('../moves.json');
const level=k=>k%10?{...levels[k-1],moves:moves[k-1]}:require('../gen2/out/0_'+k+'.json').L;
const data=(k,ids=[])=>{
 const s={lvl:k,pe:300,talents:[]};
 for(const id of ids)T.learn(s,id);
 const po=T.campaign(s,k,0,level(k),{extra:0,pow:[5,7,9],bias:0,ini:[]});
 return {...po,powerTier:J.powers(s).length,extraMoves:po.extra,boosters:po.ini};
};
function newLesson(k,opts={}){
 const L=level(k),o={...data(k),...opts};
 return M.newGame(L,{...o,...lessons.setup(M,L,k,o)});
}
const stock=['dyn','bomb','star'];
for(const k of [1,2,3,4,5,10,11,20,21,30]){
 const g=M.newGame(level(k),{...data(k),boosters:stock,seed:k});
 const pool=J.powers({lvl:k});
 assert.equal(g.bIds.length,pool.length);
 assert(g.cells.every(c=>c?.k!=='p'||pool.some(id=>c.p.startsWith(id))));
 for(const id of stock.filter(id=>!pool.includes(id)))assert.deepEqual(M.giftPower(g,id),[]);
}
for(const [k,n,p] of [[3,3,null],[5,5,'dynH'],[11,7,'bomb'],[21,9,'star']]){
 // Cualquier casilla del grupo, incluso al empezar con un regalo ya colocado.
 for(const boosters of [[],['dyn'],stock]){
  const game=newLesson(k,{boosters});
  const lit=lessons.target(M,game,k);
  assert.equal(lit.length,n);
  for(const i of lit){
   const g=M.resume(structuredClone(M.snapshot(game)));
   assert.equal(M.powerFor(g,lit),p);
   const frames=M.tap(g,i);
   if(!p){
    assert.equal(g.goal.r,5);
    assert.deepEqual(frames[0].cl.filter(c=>c.dmg).map(c=>c.k),['r','r']);
   }else{
    const restored=M.resume(structuredClone(M.snapshot(g)));
    const [a]=lessons.target(M,restored,k);
    assert.equal(restored.cells[a].p,p);
    assert(M.tap(restored,a));
   }
  }
 }
 const g=newLesson(k);
 while(!g.over)M.tap(g,lessons.target(M,g,k)[0]??M.scored(g)[0].i);
 assert(g.win,'Las pistas deben bastar en la lección '+k);
 if(k===3)assert(g.used<=6);
}
const ids=['forja','rumbo','molde'];
for(const [k,axis,choice,result] of [
 [5,'dynV','bomb','dynV'],[11,'dynV','dyn','dynV'],[11,'','', 'bomb'],
 [21,'dynH','dyn','dynH'],[21,'dynV','bomb','bomb'],[21,'dynH','','star']
]){
 const g=newLesson(k,data(k,ids));
 const lit=lessons.target(M,g,k);
 const before=JSON.stringify(g.cells);
 M.powerMode(g,axis,choice);assert.equal(g.used,0);assert.equal(JSON.stringify(g.cells),before);
 assert.equal(M.powerFor(g,lit),result);
 M.tap(g,lit[0]);const a=g.firstPower;
 assert.equal(g.cells[a].p,result);
 if(result.startsWith('dyn')){
  const normal=g.cells[a].defaultAxis;
  M.powerMode(g,'dynH','dyn');assert.equal(g.cells[a].p,'dynH');
  M.powerMode(g,'dynV','dyn');assert.equal(g.cells[a].p,'dynV');
  M.powerMode(g);assert.equal(g.cells[a].p,normal);
  assert.equal(g.used,1);
 }
}
const locked=newLesson(21);
M.powerMode(locked,'dynH','dyn');
assert.equal(locked.choice,'');assert.equal(locked.axis,'');
// En la esquina final hay un grupo de dos que sí rompe hielo.
// No debe ocultarlo un grupo más vistoso en el extremo opuesto.
for(const goal of ['ice','rocks']){
 const L={colors:5,moves:5,map:['.....','.....','.....','.....','....'+(goal==='ice'?'i':'1')],goals:{[goal]:true}};
 const g=M.newGame(L,{layout:['00000','12341','23402','34023','40221'],seed:134});
 const best=M.scored(g)[0];
 assert(best.direct);
 assert(best.grp.includes(23));
 M.tap(g,best.i);
 assert(g.win);
}
function rate(k,path){
 const opts=data(k,path),L=level(k);
 let wins=0;
 for(let i=1;i<=600;i++){
  const g=M.newGame(L,{...opts,seed:i*545+32037});
  let seed=i*99989;
  function roll(){return ((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296}
  while(!g.over){
   const cs=M.scored(g);
   const c=roll()<.6?cs[0]:cs[Math.floor(roll()*Math.min(4,cs.length))];
   assert(M.tap(g,c.i));
  }
  wins+=Number(g.win);
 }
 return wins/6;
}
const a=rate(10,[]),b=rate(10,['tiempo','forja']),c=rate(20,['tiempo','forja']);
console.log('Victoria en 600 partidas por perfil · Primer guardián sin ayudas, con Tiempo y Forja, segundo con ambas',...[a,b,c].map(x=>x.toFixed(1)+'%'));
assert(a>=40&&a<=70);
assert(b>a+8&&b<90);
assert(c>=30&&c<b);
console.log('OK · Grupos de presentación, daños, poderes, elecciones y dificultad.');

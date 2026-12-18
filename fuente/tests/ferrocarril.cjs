'use strict';
const assert=require('node:assert/strict');
const Rail=require('../tren/linea.js');
const blank=()=>({lvl:12,coins:0,bo:{},tren:Rail.load()});
const requirements=['wins','brain','price'].map(Rail.sum);
assert.deepEqual(requirements,[120,24,4355]);
assert.equal(Rail.total,24);
assert.equal(Rail.zones.length,6);
assert.equal(Rail.projects.filter(p=>p.puzzle).length,6);
assert.deepEqual(Rail.load({wins:-2,built:'23',brain:1.6,trips:Infinity,path:'bad'}),Rail.load());
const s=blank();
assert.equal(Rail.opened(s.tren),1);
const locked=id=>{
 const before=structuredClone(s);
 assert.equal(Rail.complete(s,id),false);
 assert.deepEqual(s,before);
};
const restart=()=>{s.tren=Rail.load(JSON.parse(JSON.stringify(s.tren)))};
function checkPowers(){
 const n=Rail.finished(s.tren);
 const get=(k,boss=false)=>Rail.gear(s,k,{bossHp:boss?22:0},{extra:2,ini:['star']});
 assert.deepEqual(get('d'),{extra:2,ini:['star']});
 assert.equal(get(12).extra,n===6?5:n===0?2:3);
 assert.deepEqual(get(12).ini,['star']);
 const regular=n>=4?['star','bomb']:['star'];
 assert.deepEqual(get(3).ini,regular);
 assert.deepEqual(get(10,true).ini,n>=5?[...regular,'dyn']:regular);
}
function solve(id){
 const b=Rail.railPath(s.tren);
 assert(Rail.solved(b,b.route));
 assert(!Rail.valid(b,[b.start,b.start]));
 assert(!Rail.valid(b,[b.start,b.end]));
 locked(id);
 assert.equal(Rail.tap(s.tren,b.start),'undo');
 assert.equal(Rail.tap(s.tren,-1),'neighbor');
 assert.equal(Rail.tap(s.tren,b.route[1]),'move');
 assert.equal(Rail.tap(s.tren,b.start),'undo');
 assert.equal(Rail.tap(s.tren,b.route[1]),'move');
 restart();
 assert.deepEqual(s.tren.path,b.route.slice(0,2));
 for(let step=2;step<b.route.length;step++){
  assert(Rail.hint(s.tren));
  assert(Rail.valid(b,s.tren.path));
 }
 assert(!Rail.hint(s.tren));
 assert(Rail.solved(b,s.tren.path));
}
for(let id=0;id<24;id++){
 const {r,q}=Rail.status(s);
 checkPowers();
 assert.equal(r.built,id);
 assert.equal(Rail.opened(r),Math.min(6,1+Math.floor(id/4)));
 assert.equal(Rail.finished(r),Math.floor(id/4));
 locked(id);
 Rail.earn(s,'wins',q.wins);
 if(q.brain)locked(id);
 Rail.earn(s,'brain',q.brain);
 s.coins=q.price-1;locked(id);s.coins++;
 assert(Rail.status(s).workReady);locked(id+1);
 if(q.puzzle)solve(id);
 assert(Rail.complete(s,id));restart();locked(id);
 assert.equal(s.coins,0);assert.equal(s.tren.wins+s.tren.brain,0);
 assert.deepEqual(s.tren.path,[]);
}
checkPowers();
assert.equal(Rail.status({...s,lvl:3}).q.power,'pico');
s.lvl=21;
const destinations=new Set(),perks=new Set();
for(let i=0;i<96;i++){
 const {q,id}=Rail.status(s);
 assert(q.delivery);assert.equal(id,24+i);locked(id);
 Rail.earn(s,'wins',q.wins);Rail.earn(s,'brain',q.brain);
 if(q.puzzle)solve(id);
 const money=s.coins,power=s.bo[q.power]||0;
 assert(Rail.complete(s,id));locked(id);
 assert.equal(s.tren.trips,i+1);
 assert.equal(s.coins,money+q.reward);assert.equal(s.bo[q.power],power+1);
 destinations.add(q.z);perks.add(q.power);
}
assert.equal(destinations.size,6);assert.equal(perks.size,3);
// Varias victorias antes de pasar por el taller. No se pierde el excedente.
const other=blank();other.coins=120;
Rail.earn(other,'wins',5);Rail.earn(other,'brain',2);
assert(Rail.complete(other,0));assert(!Rail.complete(other,0));
assert.deepEqual(other.tren,{wins:4,brain:2,built:1,trips:0,path:[],colors:[0],paint:0});
assert.equal(other.coins,90);
// Desvío libre, solución alternativa, pista tras un recorrido inválido.
const route=Rail.load({built:3,path:[6,3,4]});
assert.equal(Rail.tap(route,5),'move');
assert.equal(Rail.tap(route,2),'early');
assert.equal(Rail.hint(route),true);assert.deepEqual(route.path,[6,3,0]);
route.path=[6,0,1,77];Rail.railPath(route);assert.deepEqual(route.path,[6]);
assert(Rail.solved(Rail.board(route),[6,3,0,1,4,5,2]));
const alt=Rail.load({built:23,path:[16,11,10,15,20,21,22,17,12]});
const personal=alt.path.slice();
while(Rail.hint(alt))assert.deepEqual(alt.path.slice(0,personal.length),personal);
assert(Rail.solved(Rail.board(alt),alt.path));
// Comprueba todos los prefijos de todos los trazados que admiten una solución.
for(const [zone,count] of [1,1,1,1,2,58].entries()){
 const drawing=Rail.load({built:zone*4+3}),b=Rail.board(drawing),good=new Set();
 let solutions=0;
 function walk(path){
  if(Rail.solved(b,path)){solutions++;return true}
  let some=false;
  for(const i of b.route){
   const next=[...path,i];
   if(Rail.valid(b,next)&&walk(next))some=true;
  }
  if(some)good.add(path.join());
  return some;
 }
 walk([b.start]);assert.equal(solutions,count);
 for(const prefix of good){
  drawing.path=prefix.split(',').map(Number);
  assert(Rail.hint(drawing));
  assert.equal(drawing.path.slice(0,-1).join(),prefix);
  assert(good.has(drawing.path.join())||Rail.solved(b,drawing.path));
 }
}
// Pinturas opcionales. Se pagan una sola vez y no consumen vías ni señales.
const shed=blank();
shed.coins=260;
assert(!Rail.repaint(shed,1));
shed.tren.built=4;
assert(!Rail.repaint(shed,3));
assert(!Rail.repaint(shed,99));
assert(Rail.repaint(shed,1));
assert(!Rail.repaint(shed,1));
assert.equal(shed.coins,0);
shed.tren=Rail.load(shed.tren);
assert.equal(shed.tren.paint,1);
assert(Rail.repaint(shed,0));assert(Rail.repaint(shed,1));
assert.equal(shed.coins,0);
assert.deepEqual(Rail.load({paint:3,colors:[-10,1,1,'2',888]}).colors,[0,1]);
assert.equal(Rail.load({paint:3,colors:[]}).paint,0);
console.log('OK · 24 obras, 6 trazados, 96 pedidos, pago único, excedente, recuperación y mejoras.');

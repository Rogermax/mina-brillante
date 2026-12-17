'use strict';
const assert=require('node:assert/strict');
const V=require('./viaje');
const clone=s=>JSON.parse(JSON.stringify(s));
function route(order){
 const s=V.create();
 for(const id of order){
  const q=V.sites[id];
  if(id!==0)V.dig(s,id===1?1:3);
  assert(V.dig(s,q.spot));
  assert(V.win(s,id));
  assert(V.build(s,id));
  assert(!V.build(s,id));
  assert(s.coins>=0);
  assert.deepEqual(V.restore(s),s);
 }
 assert.equal(s.built.length,3);
 console.log('Orden de las obras',order,'saldo tras la última',s.coins);
 assert(V.dig(s,7));
 assert(V.color(s,'aurora'));
 const balance=s.coins;
 assert(V.color(s,'clear'));
 assert(V.color(s,'aurora'));
 assert.equal(s.coins,balance);
 while(s.dug.length<15){
  const i=Array.from({length:15},(_,j)=>j).find(k=>V.mayDig(s,k));
  assert(V.dig(s,i));
 }
 assert(V.color(s,'shower'));
 assert.equal(s.coins,95);
 assert(!V.project(s,[]));
 assert(!V.project(s,[0,1,1]));
 assert(!V.project(s,[0,1,2,15]));
 assert(!V.project(s,[0,1,0]));
 assert(V.project(s,[10,0,2,8,7,5]));
 assert(V.project(s,[8,7,5]));
 assert.equal(s.coins,15);
 assert.deepEqual(V.restore(s),s);
}
route([0,1,2]);route([0,2,1]);

// La disponibilidad y el saldo futuro dependen de qué se tiene, no del orden de cada lista.
const bits=arr=>arr.reduce((mask,k)=>mask|1<<k,0);
const key=s=>[bits(s.dug),bits(s.won),bits(s.built),s.skies.slice().sort().join(','),s.sky,s.coins,!!s.stars.length].join('/');
const seen=new Set(),pending=[V.create()];
let transitions=0,ends=0,minimum=Infinity;
while(pending.length){
 const s=pending.pop(),id=key(s);
 if(seen.has(id))continue;
 seen.add(id);
 minimum=Math.min(minimum,s.coins);
 assert(s.coins>=0);
 assert.equal(key(V.restore(clone(s))),id);
 let steps=0;
 function add(t){steps++;transitions++;if(!seen.has(key(t)))pending.push(t)}
 for(let j=0;j<15;j++){
  const t=clone(s),res=V.dig(t,j);
  if(!res)continue;
  assert.equal(res.opened[0],j);
  assert(res.opened.length===1||(res.opened.length===2&&s.built.includes(1)));
  assert(!V.dig(t,j));
  if(j===7)assert.equal(t.built.length,3);
  if(res.opened.length===2)assert(![1,2,3,6,7,8].includes(res.opened[1]));
  add(t);
 }
 for(let q of V.sites){
  let t=clone(s);
  if(V.win(t,q.id)){
   assert(t.dug.includes(q.spot));
   assert(!V.win(t,q.id));
   add(t);
  }
  t=clone(s);
  if(V.build(t,q.id)){
   assert(t.won.includes(q.id));
   assert(!V.build(t,q.id));
   add(t);
  }
  if(s.won.includes(q.id)&&!s.built.includes(q.id))assert(s.coins>=q.price);
 }
 for(const sky of V.skies){
  const t=clone(s);
  if(s.skies.includes(sky.id))continue;
  if(V.color(t,sky.id)){
   assert(s.dug.includes(7));
   assert.equal(s.coins-t.coins,sky.price);
   add(t);
  }
 }
 if(!s.stars.length){
  const t=clone(s);
  if(V.project(t,[4,5,8])){
   assert(s.dug.includes(7));
   assert(V.finds.every(f=>s.dug.includes(f.spot)));
   assert.equal(s.coins-t.coins,V.planetarium);
   add(t);
  }
 }
 if(!steps){
  assert.equal(s.dug.length,15);assert.equal(s.built.length,3);
  assert.equal(s.skies.length,3);assert.equal(s.coins,15);assert(s.stars.length);
  ends++;
 }
}
assert(ends);
for(const corrupt of [null,{}, {version:1}, {...V.create(),dug:[7]}, {...V.create(),coins:999999},{...V.create(),dug:[2,2]}]){
 assert.deepEqual(V.restore(corrupt),V.create());
}
console.log({estados:seen.size,transiciones:transitions,finales:ends,saldoMinimo:minimum});

'use strict';
// Sin navegador. Verifica los límites de la economía y las partidas heredadas.
const assert=require('node:assert/strict');
const D=require('../camino/profundidad'),T=require('../talentos'),X=require('../camino/retos');
const make=()=>({
 lvl:30,rb:0,vd:0,stars:{1:3,2:2},records:{'0-1':2},best:{1:1100},lives:6,lifeT:48,
 pe:92,peTotal:500,talents:['tiempo','mina-vida1'],streak:3,rp:0,rt:{},aim:'titan',
 inv:{pico:17},coins:1520,bo:{star:8},ex:{parejas:{unlocked:3,chosen:2}},tren:{built:12}
});
assert.deepEqual([0,29,30,39,40,59,80,150,200,100000].map(D.souls),[0,0,4,4,5,6,8,10,11,11]);
const s=make(),before=structuredClone(s);
assert(!D.reset(s));assert.deepEqual(s,before);
s.lvl=31;s.pending={};assert(!D.reset(s));delete s.pending;
assert(D.reset(s));
for(const key of ['records','peTotal','inv','coins','bo','ex','tren'])assert.deepEqual(s[key],before[key]);
assert.deepEqual([s.pe,s.talents,s.aim,s.stars,s.best,s.lives,s.lifeT,s.streak],[0,[],undefined,{},{},5,0,0]);
assert.deepEqual([s.rb,s.vd,s.lvl,s.rp,s.maxLvl],[1,1,1,4,30]);
assert.deepEqual(s.dp[0],{lvl:31,stars:before.stars,best:before.best});
assert(!D.reset(s));assert.equal(s.rp,4);
assert(D.buy(s,'r_mov'));assert(!D.buy(s,'r_mov'));assert(D.buy(s,'r_suerte'));
s.rp=400;assert(!D.buy(s,'r_ini'));assert.equal(D.total(D.active(s)),2);
assert.equal(D.refund(s),4);assert.equal(D.refund(s),0);assert.equal(s.rp,404);
assert(D.buy(s,'r_pow'));assert(D.buy(s,'r_mov'));assert(!D.buy(s,'r_suerte'));assert.equal(s.rp,399);
s.vd=0;s.lvl=31;
assert(!D.canReset(s));assert.equal(T.echo(s,31,0),2);assert.equal(T.echo(s,32,0),1);
s.lvl=32;assert.equal(T.echo(s,32,0),1.35);
s.vd=1;assert.equal(T.echo(s,32,1),1);assert(D.canReset(s));assert(D.reset(s));
assert(D.buy(s,'r_mov'));assert(!D.buy(s,'r_mov'));assert.equal(D.total(D.active(s)),3);
assert(D.buy(s,'r_pow'));assert.equal(D.total(D.active(s)),4);
const old={...make(),lvl:61,rb:1,vd:1,rt:Object.fromEntries(D.relics.map(t=>[t.id,t.price.length])),
 dp:{0:{lvl:201,stars:{200:2}}}};
D.migrate(old);
assert.equal(old.returnAt[0],201);
assert.equal(D.value(old),42);assert.equal(D.count(old),18);
assert.deepEqual(D.active(old),{r_mov:1,r_pow:1});
assert(D.prioritize(old,'r_ini'));assert(D.prioritize(old,'r_suerte'));
assert.deepEqual(D.active(old),{r_suerte:1,r_ini:1});assert(!D.prioritize(old,'r_suerte'));
assert.equal(D.value(old),42);assert.equal(old.rp,0);
for(let i=2;i<=10;i++){
 old.lvl=61;assert(D.reset(old));assert.equal(old.rb,i);
 for(const t of D.relics){
  D.prioritize(old,t.id);
  const a=D.active(old);
  assert.equal(D.total(a),Math.min(18,2*i));assert(Object.values(a).every(r=>r<=i));
 }
}
assert.deepEqual(D.active(old),old.rt);const wallet=old.rp;
assert.equal(D.refund(old),42);assert.equal(old.rp,wallet+42);
old.rp=150;for(const t of D.relics)for(const cost of t.price)assert(D.buy(old,t.id));
D.migrate(old);assert.equal(old.rp,0);assert.equal(D.value(old),150);
assert.equal(D.refund(old),150);assert.equal(old.rp,150);
assert.equal(D.requirement({lvl:10},10),0);
for(const [d,req] of [[0,[0,6,18,36,56,80]],[1,[4,12,24,36,56,80]]]){
 const player={rb:d,vd:d,pe:400,talents:[]};
 for(let k=10;k<=210;k+=10){
  player.lvl=k;
  const goal=D.requirement(player,k);
  if(k<=60)assert.equal(goal,req[k/10-1]);else assert(goal>=104&&goal<=360);
  assert.equal(D.requirement(player,k-10),0);assert.equal(D.requirement(player,k-1),0);
  const save=structuredClone(player),plan=T.propose(player,goal);
  assert.deepEqual(player,save);
  if(plan.steps.length){
   assert(!T.applyPlan({...player,pe:plan.cost-1},plan));
   assert(T.applyPlan(player,plan));
   const learned=structuredClone(player);
   assert(!T.applyPlan(player,plan));assert.deepEqual(player,learned);
  }
  assert(T.invested(player.talents)>=goal);
  assert.equal(T.invested(player.talents)+player.pe,400);
 }
}
assert.equal(D.allowance(11,0),3);assert.equal(D.allowance(1,1),3);assert.equal(D.allowance(1,0),Infinity);
assert.equal(Object.keys(X.levels).length,12);
for(const id in X.levels){
 const data={d:1},steps=X.levels[id];assert.equal(new Set(steps).size,5);
 for(let tier=1;tier<=5;tier++){
  assert.deepEqual(X.status(id,data),{ceiling:tier,tier,d:steps[tier-1]});
  assert(!X.record(data,id,tier,false));assert.equal(X.status(id,data).ceiling,tier);
  assert.equal(X.record(data,id,tier,true),tier<5);
  assert.equal(X.reward(tier,2),[5,6,7,8,10][tier-1]);
  if(tier>1)assert(X.reward(tier)>X.reward(tier-1));
 }
 assert(!X.record(data,id,2,true));assert.equal(X.status(id,data).ceiling,5);
 assert.equal(X.status(id,data).tier,2);assert.equal(X.status(id,{d:99}).ceiling,5);
 assert.equal(X.status(id,{d:1,chosen:5}).tier,1);
}
assert.equal(X.need(3,5),3);assert.equal(X.need(5,5),4);
const late=make();
D.log(late,4,{win:true});assert(!late.pace);
for(let i=0;i<120;i++)D.log(late,30,{win:i%2===0,aid:i%4===0?3:0});
assert.equal(late.pace.length,80);const r=D.report(late);
assert.deepEqual([r.total,r.wins,r.rescued,r.hardest],[20,10,5,['30',10]]);
late.rb=late.vd=1;assert.equal(D.report(late).total,0);
console.log('OK · Renacer, reservas, 42 almas, 210 niveles de escudos, 12 juegos y dificultad local.');

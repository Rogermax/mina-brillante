// Desde la raíz: node fuente/tests/expedicion.cjs
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
let seed=27;
const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const env={GAMES:{},GKEYS:[],ICON:{},U:String,DEP:()=>0,
 S:{lamps:[],trips:0,records:{},pe:0,inv:{iman:0}},
 giveItem:(key,n)=>env.S.inv[key]+=n,addPE:n=>env.S.pe+=n,
 shuffle:a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../expedicion.js'),'utf8'),env);
for(let d=1;d<=30;d++)for(let j=0;j<100;j++){
 const {values,solution,count,target}=env.makeChange(d);
 assert.equal(solution.length,count);
 assert.equal(new Set(values).size,values.length);
 assert(solution.every(x=>values.includes(x)));
 assert.equal(solution.reduce((s,n)=>s+n,0),target);
 const {n,start,exit,rocks,gems,path:steps}=env.makeRoute(d);
 assert.equal(steps[0],start);
 assert.equal(steps.at(-1),exit);
 assert(gems.every(x=>steps.includes(x)));
 steps.forEach((v,i)=>{
  assert(v>=0&&v<n*n&&!rocks.includes(v));
  if(i){
   const u=steps[i-1];
   assert.equal(Math.abs(v%n-u%n)+Math.abs(Math.floor(v/n)-Math.floor(u/n)),1);
  }
 });
}
assert.equal(env.solveRoute({n:3,start:0,exit:8,rocks:[1,3],gems:[2]}),undefined);
assert.equal(env.solveRoute({n:3,start:0,exit:2,rocks:[3,5],gems:[7]}).length,7);
for(const id of ['parejas','parejas','ruta'])env.markTrial(id);
assert.equal(env.S.lamps.length,2);
assert.equal(env.S.inv.iman,0);
env.markTrial('cambio');
assert.equal(env.S.inv.iman,1);
assert.equal(env.S.trips,1);
assert.equal(env.S.lamps.length,0);
assert.equal(env.goldTarget(1,{}),5);
assert.equal(env.goldTarget(30,{}),14);
env.awardGold(1,{},6);assert.equal(env.S.pe,0);
env.awardGold(1,{},5);env.awardGold(1,{},4);env.awardGold(1,{},7);
assert.equal(env.S.pe,2);
assert.equal(env.S.records['0-1'],4);
env.DEP=()=>1;
env.awardGold(1,{moves:20,cls:'N'},12);
assert.equal(env.S.pe,4);
console.log('OK · 3000 rutas y sumas, faroles, premios y trofeos');

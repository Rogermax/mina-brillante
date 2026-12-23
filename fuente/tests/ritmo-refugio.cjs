'use strict';
// Verifica ejemplos de cada encargo sin acceder al navegador ni al guardado.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const src=path.resolve(__dirname,'../olvidado');
const files=['../engine.js','reglas.js','aventura.js','bosque.js','guardian.js','norte.js','tren.js','crater.js','cartas.js','rutas.js'];
const code=files.map(name=>fs.readFileSync(path.join(src,name),'utf8').split('// ENGINE END')[0]).join('\n');
const {ORE,MINA,lakeForest,lakeChart,skyTip,chainCut,nextCut,lakeStage,routeGame,routeType,yearOf,routeDice,works}=new Function(code+'\nreturn {ORE,MINA,lakeForest,lakeChart,skyTip,chainCut,nextCut,lakeStage,routeGame,routeType,yearOf,routeDice,works}')();
const dice=routeDice(34211),n=Number(process.env.ENCARGOS||2000),names={r:'roca',g:'gemas',h:'hierro',c:'cristal',w:'bosque',a:'carta'};
function play(l,rank,random){
 const g=routeGame(l,rank);
 while(!g.over){
  const legal=MINA.candidates(g);
  assert(legal.length&&g.used<34,l.title);
  const target=random?legal[dice(legal.length)].i:ORE.suggest(g).at(-1);
  assert(ORE.tap(g,target));
 }
 if(!random)assert(g.win,'Encargo '+l.serial);
 return g;
}
const stats={};
let old=0;
for(let i=0;i<n;i++){
 const j=i<Math.ceil(.8*n)?i:10000000+i;
 const kind=routeType(j),rank=Math.max(0,yearOf(j)-works.length);
 const s=stats[kind]??={n:0,min:100,max:0,wins:0,sum:0};
 s.n++;
 let used;
 if(kind==='w'){
  const b=lakeForest(j);used=0;
  while(b.taken.length<b.logs.length){
   const next=nextCut(b);
   assert(next>=0);b.taken.push(...chainCut(b,next));used++;
  }
 }else if(kind==='a'){
  const a=lakeChart(j),line=[a.stars[0]];
  while(line.length<a.stars.length){
   const next=skyTip(a,line);assert(next!=null);line.push(next);
  }
  assert.equal(line.at(-1),a.stars.at(-1));used=line.length-1;
 }else{
  const l=lakeStage(j);
  assert.deepEqual(lakeStage(j),l);
  const guided=play(l,rank,false);
  used=guided.used;
  if(j%4===0&&rank>=4)assert(guided.starter!=null,'Falta cohete en '+j);
  s.wins+=Number(play(l,rank,true).win);
  if(l.forge){
   const replay=play(l,rank+3,false);
   assert.equal(replay.used,1);
   old++;
  }
 }
 if(j<26&&process.env.DETALLE)console.log(j,names[kind],used);
 s.min=Math.min(s.min,used);s.max=Math.max(s.max,used);s.sum+=used;
}
for(const [kind,s] of Object.entries(stats)){
 console.log(names[kind],s.n,'de',s.min,'a',s.max,'media',(s.sum/s.n).toFixed(1),...'aw'.includes(kind)?[]:['al azar',Math.round(s.wins*100/s.n)+'%']);
}
console.log('OK ·',n,'encargos. Con tres baños más,',old,'vetas de un golpe.');

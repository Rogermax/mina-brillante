'use strict';
// Compara la versión del cráter con la misma secuencia de decisiones en
// cada ejecución. El acierto al azar no representa a un jugador humano.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const src=path.resolve(__dirname,'../olvidado');
const files=['../engine.js','reglas.js','aventura.js','guardian.js','norte.js','tren.js','crater.js','cartas.js'];
const code=files.map(name=>fs.readFileSync(path.join(src,name),'utf8').split('// ENGINE END')[0]).join('\n');
const {chapters,ORE,MINA,firstMoon,endMoon,atlas}=new Function(code+'\nreturn {chapters,ORE,MINA,firstMoon,endMoon,atlas}')();
let seed=7273295;
const rand=n=>Math.floor(((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)*n);
const runs=Number(process.env.PARTIDAS||180);
assert(Number.isInteger(runs)&&runs>0);
const signature=g=>[g.goal,g.moves,g.cells.map(c=>[c.k,c.c,c.p,c.hp])];
function run(l,t,mode){
 const kit={forge:true,carriage:true,starlight:t===4||l.part>=2};
 let g=ORE.create(l,t,kit);
 while(!g.over){
  const legal=MINA.candidates(g);
  assert(legal.length>0&&g.used<36,l.title);
  if(mode==='random'||mode==='large'){
   const i=l.teach!=null&&!g.used?l.teach:mode==='random'?legal[rand(legal.length)].i:
    legal.sort((a,b)=>(b.grp?.length||30)-(a.grp?.length||30))[0].i;
   assert(ORE.tap(g,i));continue;
  }
  const group=ORE.suggest(g);
  const same=MINA.resume(JSON.parse(JSON.stringify(MINA.snapshot(g))));
  assert(ORE.tap(same,group.at(-1)));
  assert(ORE.tap(g,group[0]));
  assert.deepEqual(signature(g),signature(same));
  g=MINA.resume(JSON.parse(JSON.stringify(MINA.snapshot(g))));
  if(l.teach!=null&&l.part===2&&g.used===1)assert(g.cells.some(c=>c.p==='star'));
 }
 if(mode==='guide')assert(g.win,'Sin ruta por las pistas en '+l.title+' con grado '+t);
 return g;
}
assert.equal(firstMoon,48);assert.equal(endMoon,66);
const totals=atlas.map(()=>0);
let big=0;
for(let i=firstMoon;i<endMoon;i++){
 const l=chapters[i];let wins=0;
 const g=run(l,3,'guide'),better=run(l,4,'guide');
 big+=Number(run(l,3,'large').win);
 for(let j=0;j<runs;j++)wins+=Number(run(l,3,'random').win);
 totals[l.part]+=wins;
 if(process.env.DETALLE)console.log(i+1,l.title,g.used,better.used,Math.round(wins*100/runs)+'%');
}
assert.equal(run(chapters[endMoon],4,'guide').used,3);
console.log('OK · cráter con diamante y acero. Siempre el grupo más grande',big,'de 18.');
console.log(runs*18,'partidas al azar por los cuatro tramos',totals.map((n,i)=>Math.round(n*100/(runs*atlas[i].length))+'%').join(', '));

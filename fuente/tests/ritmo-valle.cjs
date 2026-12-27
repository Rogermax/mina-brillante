'use strict';
// Modelo reproducible para comparar cambios de dificultad. El porcentaje
// mide jugadas legales al azar, nunca el rendimiento de jugadores reales.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const src=path.resolve(__dirname,'../olvidado');
const files=['../engine.js','reglas.js','aventura.js','guardian.js','norte.js','tren.js'];
const code=files.map(name=>fs.readFileSync(path.join(src,name),'utf8').split('// ENGINE END')[0]).join('\n');
const {chapters,ORE,MINA,firstLoad,firstForge,firstRail,railKit,routes}=new Function(code+'\nreturn {chapters,ORE,MINA,firstLoad,firstForge,firstRail,railKit,routes}')();
let seed=2946507;
const rand=n=>Math.floor(((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)*n);
const runs=Number(process.env.PARTIDAS||180);
assert(Number.isInteger(runs)&&runs>0);
function run(index,mode){
 const l=chapters[index];
 const skills=l.rail?railKit(l.station):{forge:index>=firstForge};
 let g=ORE.create(l,2,skills);
 while(!g.over){
  const legal=MINA.candidates(g);
  assert(legal.length>0&&g.used<45, 'Sin jugadas en '+(index+1));
  const i=l.teach!=null&&!g.used?l.teach:mode==='guide'?ORE.suggest(g)[0]:
   mode==='top'?legal[0].i:legal[rand(legal.length)].i;
  if(mode==='guide'){
   const group=MINA.group(g,i);
   // Al juntar fuerza la pista señala la casilla exacta, porque ahí queda la gema.
   if(group.length>1&&!l.sum){
    const same=MINA.resume(JSON.parse(JSON.stringify(MINA.snapshot(g))));
    assert(ORE.tap(same,group.at(-1)));
    assert(ORE.tap(g,i));
    const signature=row=>row.cells.map(c=>[c?.k,c?.c,c?.p,c?.hp]);
    assert.deepEqual(signature(g),signature(same),'La pista debe valer en todo el grupo');
    assert.deepEqual(g.goal,same.goal);
   }else assert(ORE.tap(g,i));
  }else assert(ORE.tap(g,i));
  if(mode==='guide'){
   // Usar realmente la serialización y restauración en cada movimiento.
   g=MINA.resume(JSON.parse(JSON.stringify(MINA.snapshot(g))));
   assert(g);
  }
  assert(g.used<=l.moves+Number(!!skills.carriage));
 }
 if(mode==='guide'){
  assert(g.win,'Galería '+(index+1)+' sin ruta por las pistas. Queda '+ORE.remaining(g));
  assert.equal(ORE.remaining(g),0);
 }
 return g;
}
assert.equal(chapters.length,48);
assert.equal(chapters.slice(firstLoad,firstForge).reduce((n,l)=>n+l.haul,0),8);
for(const [a,b] of [[firstLoad,firstForge],[firstForge,firstRail]])assert.equal(chapters.slice(a,b).reduce((n,l)=>n+l.loot[1],0),12);
let wins=0,simple=0,count=0;
const trek=[];
for(let index=firstLoad;index<chapters.length;index++){
 const l=chapters[index],guide=run(index,'guide');
 const top=run(index,'top').win;
 let random=0;
 for(let j=0;j<runs;j++)random+=Number(run(index,'random').win);
 if(process.env.DETALLE)console.log(index+1,l.title,guide.used,guide.moves,'azar',Math.round(100*random/runs)+'%',top?'primera':'');
 if(index>=firstRail){
  const route=routes[l.station];
  assert(route.first<=index&&route.end>index);
  wins+=random;simple+=Number(top);count++;trek[l.station]=(trek[l.station]||0)+random;
 }
}
console.log('OK ·',chapters.length-firstLoad,'galerías con pistas y recargas, sin ayudas extra.');
console.log('Tren ·',runs*count,'partidas al azar, victorias por estación',trek.map((n,i)=>Math.round(n*100/(runs*routes[i].jobs.length))+'%').join(', '));
console.log('Global',Math.round(wins*100/(runs*count))+'% al azar · siempre primera opción',simple,'de',count);

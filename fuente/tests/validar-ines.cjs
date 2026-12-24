'use strict';
// Validar los candidatos de Inés con rangeBoard y MINA.tap, los mismos que
// usa el juego. Con --informe imprime las tablas de candidatos-ines.md.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {MINA,ORE}=require('./motor-lago.cjs');
const candidates=require('./candidatos-ines.cjs');
const source=fs.readFileSync(path.resolve(__dirname,'../olvidado/tiro.js'),'utf8');
const load=()=>new Function('ORE','MINA',source+'\nreturn {shotPlans,rangeBoard}')(ORE,MINA);
const current=load().shotPlans.map(p=>[...p]);

// Los dos primeros planos del juego no giran. En la tercera posición y sin
// más planos, rangeBoard recorre las ocho orientaciones del mismo diseño.
function turns(plan){
 const range=load();
 range.shotPlans.splice(0,Infinity,plan,plan,plan);
 return Array.from({length:8},(_,n)=>()=>range.rangeBoard(2+n));
}
const letters={dynH:'h',dynV:'v',bomb:'b'};
const drawing=g=>g.cells.map(c=>!c?'.':c.k==='r'?'2':letters[c.p]).join('');
const signature=plan=>turns(plan).map(make=>drawing(make())).sort()[0];
const powers=g=>g.cells.flatMap((c,i)=>c?.k==='p'?[i]:[]);
const rocks=g=>g.cells.flatMap((c,i)=>c?.k==='r'?[i]:[]);
const near=(a,b)=>Math.abs(a%5-b%5)+Math.abs(Math.floor(a/5)-Math.floor(b/5))===1;

// Cada onda anota sus rocas rotas y qué poder la encendió.
function shoot(make,i){
 const g=make(),before=rocks(g);
 const direct=MINA.powerArea(g,i,g.cells[i].p).filter(j=>before.includes(j)).length;
 const frames=MINA.tap(g,i).filter(f=>f.kind==='clear');
 const broken=new Set(frames.flatMap(f=>f.cl.filter(c=>c.k==='r'&&!c.hp).map(c=>c.i)));
 const seen=new Set(frames.flatMap(f=>f.fx.area||[]));
 const start=make(),depth=new Map([[i,0]]);
 for(const at of depth.keys())for(const j of MINA.powerArea(start,at,start.cells[at].p))
  if(start.cells[j]?.k==='p'&&!depth.has(j))depth.set(j,depth.get(at)+1);
 return {i,win:g.win,direct,fired:frames.map(f=>f.fx.at),steps:1+Math.max(...depth.values()),
  merged:frames.some(f=>f.fx.type==='merge'),
  hidden:[...broken].filter(j=>!seen.has(j)),
  unbroken:before.filter(j=>seen.has(j)&&!broken.has(j)),
  left:before.filter(j=>!broken.has(j))};
}
function inspect(plan){
 assert(plan.length===5&&plan.every(r=>/^[.2hvb]{5}$/i.test(r)),'Tablero de 5 × 5');
 assert.equal(plan.join('').replace(/[^HVB]/g,'').length,1,'Una sola marca de pista');
 const all=turns(plan).map(make=>{
  const g=make(),shots=powers(g).map(i=>shoot(make,i));
  assert.deepEqual(shots.filter(s=>s.win).map(s=>s.i),[g.aim],'Una única solución y es la de la pista');
  for(const s of shots){
   assert(!s.merged&&!powers(g).some(i=>powers(g).some(j=>near(i,j))),'Sin poderes contiguos, que se fusionan');
   assert.deepEqual([s.hidden,s.unbroken],[[],[]],'Se rompen justo las rocas iluminadas');
   assert(s.left.length<rocks(g).length,'Todos los disparos rompen alguna roca');
  }
  const aim=shots.find(s=>s.win);
  for(const at of aim.fired){
   const others=new Set(aim.fired.filter(j=>j!==at).flatMap(j=>MINA.powerArea(g,j,g.cells[j].p)));
   assert(MINA.powerArea(g,at,g.cells[at].p).some(j=>g.cells[j]?.k==='r'&&!others.has(j)),'Cada explosión de la solución hace falta');
  }
  return {g,shots,aim};
 });
 const {g,shots,aim}=all[0];
 return {g,shots,aim,options:shots.length,rocks:rocks(g).length,steps:aim.steps,
  trace:shots.reduce((n,s)=>n+s.fired.length,0),
  greedy:Math.max(...shots.filter(s=>!s.win).map(s=>s.direct))>aim.direct};
}
function noCopies(plans){
 const known=new Map(current.map((p,n)=>[signature(p),'el plano actual '+(n+1)]));
 for(const {id,plan} of plans){
  const key=signature(plan);
  assert(!known.has(key),id+' repite '+known.get(key));
  known.set(key,id);
 }
}

// El validador tiene que rechazar los errores que busca.
{
 const plan=candidates[0].plan;
 const turned=[...'01234'].map(x=>[...'01234'].map(y=>{
  const s=plan[y][x];return ({h:'v',v:'h',H:'V',V:'H'})[s]||s;
 }).join(''));
 const mirrored=current[4].map(r=>[...r].reverse().join(''));
 assert.throws(()=>noCopies([candidates[0],{id:'girado',plan:turned}]),/girado repite/);
 assert.throws(()=>noCopies([{id:'espejo',plan:mirrored}]),/plano actual 5/);
 assert.throws(()=>inspect(['.....','.....','2H.h2','.....','.....']),/única solución/);
 assert.throws(()=>inspect(['.....','...B.','2h2.2','.....','v....']),/única solución/);
 assert.throws(()=>inspect(['.....','..2..','.Hb.2','.....','.....']),/contiguos|única/);
}
noCopies(candidates);
const results=candidates.map(c=>{
 try{return {...c,...inspect(c.plan)}}catch(e){e.message=c.id+' · '+e.message;throw e}
});
const count=name=>results.filter(r=>r.group===name);
for(const name of ['enseñar','anticipar','encadenar'])assert.equal(count(name).length,4,name);
for(const r of results){
 const lit=r.aim.fired.slice(1).map(i=>r.g.cells[i].p);
 if(r.group==='enseñar')assert(r.options===3&&r.steps<=2,r.id);
 if(r.group==='anticipar')assert(r.steps===2&&lit.includes('bomb')&&r.greedy,r.id);
 if(r.group==='encadenar')assert(r.steps>=4,r.id);
}
// De menos a más: explosiones seguidas de la solución y, a igualdad,
// explosiones que hay que imaginar para revisar todas las opciones.
for(let n=1;n<results.length;n++){
 const a=results[n-1],b=results[n];
 assert(a.steps<b.steps||a.steps===b.steps&&a.trace<=b.trace,'Orden: '+a.id+' antes que '+b.id);
}
assert(candidates.picks.length===3&&candidates.picks.every(id=>results.some(r=>r.id===id)));

const names={dynH:'cohete ↔',dynV:'cohete ↕',bomb:'bomba'};
const place=i=>'F'+(1+Math.floor(i/5))+'C'+(1+i%5);
const label=(r,i)=>names[r.g.cells[i].p]+' '+place(i);
if(process.argv.includes('--informe')){
 console.log('| N.º | Plano | Grupo | Poderes | Rocas | Pasos | Explosiones por revisar | Solución |\n|---:|---|---|---:|---:|---:|---:|---|');
 results.forEach((r,n)=>console.log(`| ${n+1} | ${r.title}${candidates.picks.includes(r.id)?' ★':''} | ${r.group} | ${r.options} | ${r.rocks} | ${r.steps} | ${r.trace} | ${label(r,r.aim.i)} |`));
 results.forEach((r,n)=>{
  console.log(`\n### ${n+1}. ${r.title}\n\n${r.idea}\n\n\`\`\`text\n${r.plan.join('\n')}\n\`\`\`\n\n| Disparo | Enciende | Resultado |\n|---|---|---|`);
  for(const s of [...r.shots].sort((a,b)=>b.win-a.win||a.i-b.i)){
   const lit=s.fired.slice(1).map(i=>label(r,i)).join(', ')||'nada';
   console.log(`| ${s.win?'**':''}${label(r,s.i)}${s.win?'**':''} | ${lit} | ${s.win?'Rompe todas':'No alcanza '+s.left.map(place).join(', ')} |`);
  }
 });
}else console.log('OK · '+results.length+' candidatos en 8 orientaciones, '+
 8*results.reduce((n,r)=>n+r.options,0)+' disparos, una solución por tablero y ninguna copia de los '+current.length+' planos actuales.');
if(require.main!==module)module.exports=results;

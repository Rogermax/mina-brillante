'use strict';
// node fuente/tests/perfiles-valle.cjs
// Mide las 67 galerías con cuatro maneras de jugar. No escribe en el juego.
//   SEMILLA=n              cambia el azar de los jugadores
//   PARTIDAS=n             secuencias al azar por galería, 200 como mínimo
//   TABLA=ruta.md          guarda la tabla y las acciones en un archivo
//   VER=12:objetivo        muestra una galería toque a toque
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {Worker,isMainThread,parentPort}=require('node:worker_threads');
const {open}=require('./valle-sin-pantalla.cjs');
const {dice,guided,choose,play,campaign}=require('./perfiles-jugadores.cjs');
const seed=Number(process.env.SEMILLA||20261224),runs=Number(process.env.PARTIDAS||200);
assert(Number.isInteger(seed));
assert(Number.isInteger(runs)&&runs>=200,'Hacen falta al menos 200 secuencias por galería');
const {v}=open(),{MINA,ORE,chapters}=v;
const fixed=['grande','objetivo','pista'],prizes=v.stepsForHelp.map(s=>s.turns);
const freeze=G=>JSON.stringify(MINA.snapshot(G));
const rate=wins=>Math.round(1000*wins/runs)/10;
const toolName=(t,forge)=>['madera','piedra',forge?'trueno':'hierro','diamante','acero lunar'][t];
const cells=(L,taps)=>taps.map(i=>'f'+(1+Math.floor(i/L.map[0].length))+'c'+(1+i%L.map[0].length)).join(' ');
const zone=i=>i<v.workshop?'Taller':i<=v.gate?'Río':i<v.firstForge?'Mina de hierro':i<v.firstRail?'La sierra':
 i<v.firstMoon?'Tren '+(chapters[i].station+1):i<v.endMoon?'Cráter '+(chapters[i].part+1):'Puerta';

// Repetir una decisión 'runs' veces con dados distintos y reproducibles.
function sample(key,start,profile,tap){
 let wins=0;
 for(let k=0;k<runs;k++)wins+=Number(play(v,start,profile,{rand:dice(seed,key,profile,k),tap}).win);
 return rate(wins);
}
// La pista ilumina el grupo entero. Una persona puede tocar cualquiera de
// sus casillas, no solo la primera.
function anyLit(key,start,tap=ORE.tap){
 // Al juntar fuerza solo se ilumina la casilla donde conviene dejar la gema.
 if(JSON.parse(start).board.L.sum)return play(v,start,'pista',{tap}).win?100:0;
 let wins=0;
 for(let k=0;k<runs;k++){
  const rand=dice(seed,key,'casilla',k);
  wins+=Number(play(v,start,'pista',{tap(G,i){
   const lit=guided(v,G)||MINA.group(G,i);
   return tap(G,lit[rand(lit.length)]);
  }}).win);
 }
 return rate(wins);
}
// Tras perder se pueden ganar 2, 4 o 6 jugadas con un reto. Se calcula el
// premio mínimo siguiendo igual y siguiendo las pistas desde ese punto.
function rescue(start,lost,profile){
 const smallest=how=>prizes.find(n=>{
  const G=MINA.resume(JSON.parse(start));
  for(const i of lost.taps)ORE.tap(G,i);
  MINA.addMoves(G,n);
  while(!G.over)ORE.tap(G,choose(v,G,how));
  return G.win;
 })??null;
 return {same:smallest(profile),hints:smallest('pista')};
}
function withBomb(start,profile){
 const G=MINA.resume(JSON.parse(start));
 while(!G.over){
  let i=choose(v,G,profile);
  if(!G.touchedGroup&&G.cells[i].k==='g'){
   if(profile==='pista')i=v.giftHint(G,MINA.group(G,i))[0];
   assert(v.groupWithGift(G,i));
  }else assert(ORE.tap(G,i));
 }
 return G.win;
}
function measure(key,b){
 const r={key,i:b.i,repeat:b.repeat,tier:b.tier,forge:!!b.tools.forge,moves:b.moves,random:sample(key,b.start,'azar')};
 for(const p of fixed){
  r[p]=play(v,b.start,p);
  if(!r[p].win)r[p].rescue=rescue(b.start,r[p],p);
 }
 // Sensibilidad. Es otra estrategia, la misma con los empates al azar.
 r.loose={grande:sample(key,b.start,'grande'),objetivo:sample(key,b.start,'objetivo')};
 r.lit=anyLit(key,b.start);
 if(!b.repeat&&v.shotDays.includes(b.i))r.bomb=Object.fromEntries(fixed.map(p=>[p,withBomb(b.start,p)]));
 return r;
}
const slim=log=>({wins:log.wins.length,stop:log.stop,acts:log.acts,tries:log.wins.filter(w=>w.tries>1||w.helped||w.light)
 .map(({i,helped,light,tries})=>({i,helped,light,tries}))});

// Ideas de cambio. Todas viven en memoria. 'stage' altera los datos de la
// galería y 'tap' el registro del toque.
const ideas=[
 {id:'C',i:39,name:'Galería 40. Una jugada más',stage:{moves:chapters[39].moves+1}}
];
function compare(idea,boards){
 return boards.filter(b=>b.i===idea.i&&!b.repeat).map(b=>{
  const make=(stage,tier=b.tier)=>freeze(ORE.create({...chapters[b.i],...stage},tier,b.tools));
  assert.deepEqual(plain(make()),plain(b.start),'El tablero de partida debe ser el del juego');
  const row=(stage,tap)=>{
   const start=make(stage),o={random:sample(b.key,start,'azar',tap),lit:anyLit(b.key,start,tap),
    loose:{grande:sample(b.key,start,'grande',tap),objetivo:sample(b.key,start,'objetivo',tap)}};
   for(const p of fixed)o[p]=play(v,start,p,{tap});
   // Tres grados más, o el acero lunar si no existe un pico tan alto.
   o.back=play(v,make(stage,Math.min(4,b.tier+3)),'pista',{tap});
   return o;
  };
  return {id:idea.id,key:b.key,tier:b.tier,before:row(),after:row(idea.stage,idea.tap)};
 });
}
// El cargadero con sesenta caídas de gemas seguidas, desde la de la 4.3.0.
// Sirve para saber si el resultado es del mapa o de una caída concreta.
function drops(b){
 const base=6854;
 return Array.from({length:60},(_,n)=>{
  const start=freeze(ORE.create({...chapters[b.i],seed:base+n},b.tier,b.tools));
  return {seed:base+n,hints:play(v,start,'pista').win,goal:sample(b.key,start,'objetivo')};
 });
}
// Los identificadores de las gemas dependen de cuántas se hayan creado antes.
function plain(start){
 const {board,random}=JSON.parse(start);
 return {random,moves:board.moves,goal:board.goal,cells:board.cells.map(({id,...c})=>c)};
}

async function analyse(){
 const guide={};
 for(const route of ['directa','clases'])guide[route]=await campaign('pista',{route});
 for(const log of Object.values(guide)){
  assert.equal(log.stop,null);
  // Los toques registrados por la pantalla del juego y los del simulador
  // deben dar la misma partida en todas las galerías.
  assert.equal(log.wins.length,log.boards.length);
  log.boards.forEach((b,n)=>assert.deepEqual(play(v,b.start,'pista').taps,log.wins[n].taps));
 }
 assert.deepEqual([...new Set(guide.directa.wins.map(w=>w.i))].sort((a,b)=>a-b),Array.from(chapters,(_,i)=>i));
 // La única galería con recursos distintos según la ruta es el guardián.
 const boards=[];
 for(const b of guide.directa.boards){
  const twin=guide.clases.boards.find(x=>x.i===b.i&&x.repeat===b.repeat&&(!b.repeat||x.tier===b.tier));
  const name=String(b.i+1)+(b.repeat?' · regreso con '+toolName(b.tier):'');
  if(b.i===v.gate){
   assert.notEqual(twin.tier,b.tier);
   boards.push({...b,key:name+' · piedra'},{...twin,key:name+' · hierro'});
  }else{assert.deepEqual(plain(twin.start),plain(b.start));boards.push({...b,key:name})}
 }
 const rows=boards.map(b=>measure(b.key,b));
 // Tocar cualquier casilla iluminada debe ganar ante el guardián, y seguir
 // el consejo del hierro debe servir en El cargadero.
 for(const r of rows.filter(r=>r.i===v.gate))assert.equal(r.lit,100,'La pista del guardián debe valer en todo el grupo');
 const loader=rows.find(r=>r.i===11);
 assert(loader.objetivo.win&&loader.loose.objetivo===100,'Tocar junto al hierro debe ganar en El cargadero');
 const journeys=[];
 for(const profile of ['grande','objetivo'])for(const route of ['directa','clases'])for(const extra of [false,true]){
  const log=await campaign(profile,{route,rescue:extra});
  // La campaña y la medida aislada coinciden hasta la primera derrota.
  if(!extra)for(const w of log.wins){
   const b=boards.find(b=>b.i===w.i&&b.repeat===w.repeat&&b.tier===log.boards.find(x=>x.i===w.i&&x.repeat===w.repeat).tier);
   assert.deepEqual(play(v,b.start,profile).taps,w.taps);
  }
  journeys.push({profile,route,extra,...slim(log)});
 }
 // Ventaja de volver con un pico tres grados superior.
 const back=boards.filter(b=>!b.repeat&&b.tier+3<=4).map(b=>({key:b.key,i:b.i,
  now:play(v,b.start,'pista').used,later:play(v,freeze(ORE.create(chapters[b.i],b.tier+3,b.tools)),'pista').used}));
 // Con «Junta fuerza», dos golpes ya son el mínimo de una galería sencilla.
 for(const b of back)assert(b.later<b.now||b.now===2&&b.later===2&&chapters[b.i].sum,b.key+': volver con tres grados más debe costar menos golpes, '+b.later+' y '+b.now);
 // Los dos primeros toques de la partida, con cualquiera de los dos rubíes.
 for(const first of [0,1]){
  const G=MINA.resume(JSON.parse(boards[0].start));
  ORE.tap(G,first);ORE.tap(G,ORE.suggest(G)[0]);assert(G.win);
 }
 return JSON.parse(JSON.stringify({rows,journeys,back,acts:{directa:guide.directa.acts,clases:guide.clases.acts},
  ideas:ideas.flatMap(idea=>compare(idea,boards)),drops:drops(boards.find(b=>b.i===11))}));
}

const pct=n=>String(n).replace('.',',')+' %';
const extra=r=>r.win?'':r.rescue?` · reto ${r.rescue.same?'+'+r.rescue.same:'no basta'} · con pistas ${r.rescue.hints?'+'+r.rescue.hints:'no basta'}`:'';
const cell=r=>r.win?`Gana ${r.used} (${r.left})`:`**Pierde ${r.used}** · falta ${r.remaining}${extra(r)}`;
function report(d){
 const out=[],line=(...t)=>out.push(t.join(''));
 const table=(head,body)=>{line('| ',head.join(' | '),' |');line('|',head.map(()=>'---').join('|'),'|');for(const r of body)line('| ',r.join(' | '),' |');line()};
 const stops=profile=>d.journeys.find(j=>j.profile===profile&&j.route==='directa'&&!j.extra).stop.i;
 line('# Perfiles del valle · tabla completa');line();
 line('Generado con `node fuente/tests/perfiles-valle.cjs`. Semilla ',seed,', ',runs,' secuencias por galería. Dos ejecuciones idénticas.');line();
 line('«Gana 6 (2)» son 6 jugadas usadas y 2 restantes. «Falta» es la resistencia, el recorrido del hierro o las gemas que quedan. ',
  '«Reto» es el premio mínimo de 2, 4 o 6 jugadas que da la victoria si se sigue jugando igual, y «con pistas» si a partir de ahí se siguen las pistas. ',
  'El asterisco marca un estado preparado. Ese perfil no llega por sí solo a la galería sin retos.');line();
 line('«Empates» repite la misma estrategia con los empates al azar. Mide si el resultado fijo depende de la costumbre de elegir arriba a la izquierda.');line();
 table(['Galería','Zona','Pico','Jugadas','1 · Azar','2 · Grupo grande','Empates','3 · Objetivo','Empates','4 · Pistas','Cualquier casilla iluminada'],d.rows.map(r=>{
  // Los regresos al río ocurren tras el guardián y tras el último tren.
  const place=r.repeat?(r.tier===2?v.gate:v.firstMoon-1):r.i;
  const mark=p=>place>stops(p)?'* ':'';
  return [r.key+' · '+chapters[r.i].title,zone(r.i),toolName(r.tier,r.forge),r.moves,pct(r.random),mark('grande')+cell(r.grande),pct(r.loose.grande),
   mark('objetivo')+cell(r.objetivo),pct(r.loose.objetivo),cell(r.pista),pct(r.lit)];
 }));
 line('## Hasta dónde llega cada campaña');line();
 table(['Perfil','Ruta','Retos al perder','Resultado','Galerías que necesitaron ayuda'],d.journeys.map(j=>[j.profile==='grande'?'2 · Grupo grande':'3 · Objetivo',
  j.route==='clases'?'Acepta las clases':'Salta lo opcional',j.extra?'Sí':'No',
  j.stop?`Se detiene en la ${j.stop.i+1}${j.extra?' tras '+j.stop.tries+' intentos':''}`:'Termina la campaña',
  j.tries.map(t=>(t.i+1)+(t.helped?' reto':'')+(t.light?' luciérnaga':'')).join(', ')||'Ninguna']));
 line('## Acciones obligatorias entre galerías');line();
 line('Botones que cobran o cambian el equipo en la campaña guiada que salta lo opcional. Los pulsa el código del juego.');line();
 table(['Antes de la galería','Acción','Coste','Pico después'],d.acts.directa.map(a=>[a.before,a.label,a.cost.map(([k,n])=>n+' de '+k).join(', ')||'Sin coste',toolName(a.tier,a.tools.forge)]));
 line('## Bomba de Inés');line();
 line('Las doce galerías con invitación, si se gana la bomba en el reto anterior.');line();
 table(['Galería','Grupo grande','Con bomba','Objetivo','Con bomba','Pistas con bomba'],d.rows.filter(r=>r.bomb).map(r=>{
  const y=b=>b?'Gana':'Pierde';return [r.key,y(r.grande.win),y(r.bomb.grande),y(r.objetivo.win),y(r.bomb.objetivo),y(r.bomb.pista)];
 }));
 line('## Volver con un pico tres grados superior');line();
 table(['Galería','Golpes la primera vez','Golpes al volver'],d.back.map(b=>[b.key,b.now,b.later]));
 line('## Cambios simulados');line();
 for(const idea of ideas){
  line('### ',idea.id,' · ',idea.name);line();
  for(const c of d.ideas.filter(c=>c.id===idea.id)){
   const f=(name,get)=>[name,get(c.before),get(c.after)];
   table(['Galería '+c.key,'Antes','Después'],[
    f('1 · Azar',x=>pct(x.random)),
    f('2 · Grupo grande',x=>cell(x.grande)),f('2 · Empates al azar',x=>pct(x.loose.grande)),
    f('3 · Objetivo',x=>cell(x.objetivo)),f('3 · Empates al azar',x=>pct(x.loose.objetivo)),
    f('4 · Pistas',x=>cell(x.pista)),f('4 · Cualquier casilla iluminada',x=>pct(x.lit)),
    f('Pistas al volver con '+toolName(Math.min(4,c.tier+3)),x=>cell(x.back))]);
  }
 }
 const good=d.drops.filter(x=>x.hints);
 line('### El cargadero con otras caídas');line();
 line('Mismo mapa y mismas jugadas con las semillas ',d.drops[0].seed,' a ',d.drops.at(-1).seed,'. Las pistas ganan en ',good.length,' de ',d.drops.length,
  '. Tocar siempre junto al hierro, con los empates al azar, gana siempre en ',d.drops.filter(x=>x.goal===100).length,', al menos la mitad de las veces en ',
  d.drops.filter(x=>x.goal>=50).length,' y nunca en ',d.drops.filter(x=>x.goal===0).length,' (',d.drops.filter(x=>x.goal===0).map(x=>x.seed).join(', '),').');line();
 line('## Acciones para reproducir');line();
 line('Fila y columna de cada toque desde el tablero inicial. `VER=12:objetivo node fuente/tests/perfiles-valle.cjs` dibuja cada paso.');line();
 table(['Galería','2 · Grupo grande','3 · Objetivo','4 · Pistas'],d.rows.map(r=>[r.key,...fixed.map(p=>cells(chapters[r.i],r[p].taps))]));
 return out.join('\n');
}
async function watch(spec){
 const [,n,,style]=spec.match(/^(\d+)(:(\w+))?$/)||assert.fail('Usa VER=galería:perfil');
 const profile=style||'pista';assert(fixed.includes(profile),'Perfiles: '+fixed.join(', '));
 const {boards}=await campaign('pista'),b=boards.find(b=>b.i===n-1&&!b.repeat);
 assert(b,'No existe esa galería');
 const G=MINA.resume(JSON.parse(b.start));
 const draw=()=>{for(let y=0;y<G.H;y++)console.log(G.cells.slice(y*G.W,(y+1)*G.W).map(c=>
  (c.k==='r'?'#'+c.hp:c.k==='n'?'[]':c.k==='p'?{dynH:'<>',dynV:'^v',bomb:'**',star:'++'}[c.p]:'rzeta'[c.c]).padStart(4)).join(''))};
 console.log(n,G.L.title,'· semilla',G.L.seed,'·',toolName(b.tier,b.tools.forge),'·',G.moves,'jugadas');
 console.log('Gemas por inicial. Rubí, zafiro, esmeralda, topacio y amatista. # roca, [] hierro, <> ^v cohetes, ** bomba, ++ estrella');draw();
 while(!G.over){
  const i=choose(v,G,profile);ORE.tap(G,i);
  console.log('\nToque',G.used,cells(G.L,[i]),'· quedan',G.moves,'jugadas · falta',ORE.remaining(G));draw();
 }
 console.log(G.win?'\nGana':'\nPierde');
}
async function main(){
 if(process.env.VER)return watch(process.env.VER);
 // La segunda ejecución parte de cero en otro hilo, con la misma semilla.
 const second=new Promise((resolve,reject)=>{
  const w=new Worker(__filename);w.once('message',resolve);w.once('error',reject);
 });
 const [a,b]=await Promise.all([analyse(),second]);
 assert.deepEqual(a,b,'Dos ejecuciones con la misma semilla deben coincidir');
 const text=report(a);
 if(process.env.TABLA)fs.writeFileSync(process.env.TABLA,text);else console.log(text);
 const count=p=>a.rows.filter(r=>!r.repeat&&!r.key.endsWith('hierro')&&r[p].win).length;
 console.error('OK ·',chapters.length,'galerías. Ganan con piedra ante el guardián · grupo grande',count('grande'),'· objetivo',count('objetivo'),'· pistas',count('pista'),'· dos ejecuciones idénticas.');
}
if(isMainThread)main().catch(e=>{console.error(e);process.exitCode=1});
else analyse().then(d=>parentPort.postMessage(d));

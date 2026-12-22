// Cada tramo del cráter entrega las piezas de una carta celeste. El avance
// en la mina y el dibujo de la carta se guardan por separado.
const firstMoon=chapters.length;
const moonBlueprints=[
 ['El primer cristal',['.....','..1..','.....','....1','.....']],
 ['A ambos lados',['.....','.1.1.','.....','.1.1.','.....']],
 ['Un arco de luz',['......','.1..1.','1....1','......','.1..1.','..11..']],
 ['La corona',['.1..1.','..11..','......','1....1','..11..','.1..1.']],
 ['Doble capa',['......','.2..2.','......','......','.2..2.','......']],
 ['Las escaleras',['....1.','...2..','..1..2','.2..1.','1..2..','......']],
 ['El espejo',['..11..','1....1','.2..2.','..11..','.1..1.','......']],
 ['La espiral',['......','.1221.','.1..2.','....1.','.1..1.','.211..']],
 ['La estrella',['1....1','..2...','......','......','...2..','1....1']],
 ['El lucero',['...1..','1.2..1','....2.','.2....','1..2.1','..1...']],
 ['Dos lunas',['.1..1.','2....2','1....1','2....2','.1..1.','......']],
 ['La luna nueva',['..21..','.1..2.','2....1','1....2','.2..1.','..12..']],
 ['El cinturón',['1....1','..22..','1....2','.2..1.','..11..','2....2']],
 ['Hielo azul',['2..1.2','......','.2..2.','..22..','......','2.1..2']],
 ['La grieta',['.2.1..','...2.1','.1.1..','2...2.','..2...','1.1.21']],
 ['El laberinto',['....1.','.12.2.','.2..1.','.1..2.','.2.21.','.1....']],
 ['La oscuridad',['.2..2.','1.11.1','.2..2.','.2..2.','1....1','..22..']],
 ['El eclipse',['..22..','.2..2.','2.11.2','2....2','.2..2.','..22..']]
];
const atlas=[
 {name:'El rayo',length:4,size:4,stars:[0,1,2,6,10,11,15]},
 {name:'La copa',length:4,size:4,stars:[0,4,8,9,5,6,10,11,7,3]},
 {name:'El cisne',length:5,size:5,stars:[21,20,15,10,11,16,17,12,7,2,3,4,9]},
 {name:'El dragón',length:5,size:5,stars:[0,1,2,7,8,9,14,13,18,23,22,21,16,15,10,11,12,17]}
];
const moonTuning=[
 [50289,4,3],[50828,4,3],[51294,6,3],[51794,8,4],[52280,8,3],[52784,8,3],
 [53285,9,4],[53789,10,4],[54354,6,3],[54820,9,4],[55290,10,4],[55779,10,4],
 [56279,12,5],[56780,11,4],[57295,11,4],[57802,10,5],[58290,14,4],[58780,15,4],
];
function moonRock(k,seed,moves,colors){
 const [title,map]=moonBlueprints[k];
 const L={title,seed,moves,colors,map,loot:[0,0],crystal:true,tip:'Toca grupos al lado de los cristales.'};
 if(k===0)Object.assign(L,{teach:11,layout:['21122','12021','10012','21121','12022']});
 if(k===4)L.tip='Dos anillos, dos golpes. Busca sus lados.';
 if(k===8)Object.assign(L,{teach:13,layout:['210121','121122','100001','200002','122211','210120']});
 return L;
}
for(const [part,chart] of atlas.entries()){
 chart.first=chapters.length;
 for(let j=0;j<chart.length;j++){
  const k=chapters.length-firstMoon;
  chapters.push({...moonRock(k,...moonTuning[k]),part});
 }
 chart.end=chapters.length;
}
const endMoon=chapters.length;
const moonPreviews=['crater','carta','estrella','acero'];
const newMoon=()=>({count:0,line:[],gift:false});
function previewMoon(){
 previewRail();
 S.tier=3;S.north.secret=true;
 if(lakePreviews.includes(chapterPreview))return previewLake();
 if(chapterPreview==='crater')return;
 const m=S.moon=newMoon();
 if(chapterPreview==='carta')S.done=atlas[0].end;
 else{
  const ready=chapterPreview==='acero';
  m.count=ready?atlas.length:2;m.gift=!ready;
  S.north.tools.starlight=true;
  S.done=ready?endMoon:atlas[2].first;
 }
}
function beginMoon(){
 if(S.moon||S.done!==firstMoon)return;
 S.moon=newMoon();writeSave();home();
}
function chartBar(part){
 const a=atlas[part];
 return jobProgress('Fragmentos',S.done-a.first,a.length,'lunarGem');
}
function craterHome(more){
 const m=S.moon;
 if(!m)return story({...more,kind:'vault',kicker:'Capítulo V',title:'La cámara celeste',
  words:'Una vía cruza la puerta y llega a la Luna. Al otro lado te espera Elia.',
  action:'Viajar al cráter',start:beginMoon});
 if(m.count===atlas.length)return lunarSmith(more);
 const a=atlas[m.count],teacher=m.count===0&&S.done===firstMoon;
 if(m.gift){
  const special=m.count===2;
  return story({...more,kind:'astronomer',kicker:'Elia · Astrónoma',title:special?'¡Poder de estrella!':'¡'+atlas[m.count-1].name+'!',
   words:special?'«Toca un grupo de ocho gemas o más. La estrella elimina todas las del color que más abunda».':
    m.count===1?'«Con cuatro constelaciones podremos forjar acero lunar. Ya tienes la primera».':
    '«Solo falta una constelación para conseguir tu nuevo pico».',
   extra:special?`<div class="tokenSky">${icon('starPower')}</div>`:skySeals(),
   action:special?'Probar la estrella':'Volver al cráter',start:()=>{
    m.gift=false;writeSave();mine(S.done);
   }});
 }
 if(S.done===a.end){
  const saved=m.line.length>1;
  return story({...more,kind:'astronomer',kicker:'Elia · Astrónoma',title:a.name,
   words:'«Une todas las estrellas de una en una. Empieza en el sol y acaba en la luna».',
   action:saved?'Continuar el dibujo':'Unir las estrellas',start:()=>traceChart()});
 }
 return story({...more,kind:'crater',kicker:'Constelación '+(m.count+1)+' de 4',title:'El cráter lunar',
  words:teacher?'Los cristales guardan un mapa. Toca grupos de gemas a su lado para abrirlos.':
   'Completa el mapa de '+a.name+' para encender otra constelación.',
  extra:chartBar(m.count),action:teacher?'Buscar el primer cristal':'Jugar la galería '+(S.done+1),start:()=>mine(S.done)});
}
function minedMoon(L){
 const more=S.done<atlas[L.part].end;
 clearTurn();
 sheet(more?'¡Un fragmento!':'¡Mapa completo!',`${chartBar(L.part)}
 ${mainButton('continue',more?'Siguiente galería':'Visitar a Elia')}
 ${more?mainButton('valley','Volver al valle','quiet'):''}`,home);
 on('#continue',()=>more?mine(S.done):home());on('#valley',home);
}
function skySeals(){
 return `<div class="seals" aria-label="${S.moon.count} de 4 constelaciones">
  ${atlas.map((a,i)=>`<svg class="seal ${i<S.moon.count?'lit':''}" viewBox="0 0 100 100" aria-label="${a.name}">
  <circle cx="50" cy="50" r="48" stroke="currentColor" fill="#091a34" stroke-width="2"/>
  ${skySigil(a)}</svg>`).join('')}</div>`;
}
function lunarSmith(more){
 if(S.tier===4)return afterForge(more);
 story({...more,kind:'smith',kicker:'Inés · Forja del cráter',title:'El acero lunar',
  words:'«Con tus cuatro constelaciones puedo triplicar la fuerza del pico».',
  extra:skySeals(),action:'Forjar el pico lunar',start:forgeLunar});
}
async function forgeLunar(){
 if(S.tier!==3||S.moon.count!==atlas.length)return;
 S.tier=4;writeSave();busy=true;
 const rack=Q('.seals');
 Q('.actions').innerHTML='<div class="celebrate">¡Acero lunar!</div>';live('¡Acero lunar!');
 if(motion())for(const [i,el] of [...rack.children].entries()){
  el.animate([{translate:'0px'},{translate:((1.5-i)*el.clientWidth)+'px 0px',rotate:'125deg',scale:.3,opacity:0}],
   {duration:705,fill:'forwards',easing:'ease-in'});
 }
 thud(3);await sleep(730);
 rack.innerHTML=tool(4);sparks(rack,['#c29bff','#fff3bd','#acebff'],45,1.35);forgeNote(4);
 await sleep(1450);busy=false;home();
}
// La misma veta del río, ahora reforzada. Nueve rocas de fuerza 27.
// Con acero lunar se ven caer tres de un golpe.
chapters.push({...ORE.trial,title:'La puerta lunar',lab:false,part:atlas.length,
 eclipse:true,hp:27,moves:3,loot:[0,0],tip:'Con tu pico puedes romper tres rocas de un golpe.'});
function afterForge(more){
 if(S.done===endMoon)return story({...more,kind:'crater',kicker:'El cráter lunar',title:'¡Acero lunar!',
  words:'Un muro tapa la vía. Prueba tu pico en la puerta del cráter.',
  extra:`<div class="held">${tool(4)} Pico de acero lunar</div>`,action:'Abrir la puerta',start:()=>mine(endMoon)});
 portalHome(more);
}
function eclipseWon(){
 clearTurn();anticipate('umbral');
 sheet('¡Vía libre!',`<div class="prize">${tool(4)}</div>
  <p>Nueve rocas en ${one(S.records[endMoon],'golpe')}. La puerta se ha abierto.</p>
  ${mainButton('continue','Mirar al otro lado')}`,home);
 on('#continue',home);
}
function portalHome(more){
 if(S.lake)return lakeHome(more);
 anticipate('ruinas');
 story({...more,kind:'portal',kicker:'Capítulo V completado',title:'El portal',
  words:'Tras el portal hay una casa abandonada a orillas de un lago. Podría ser tu refugio.',
  action:'Cruzar el portal',start:settle});
}

// Cada expedición tiene su propia semilla. Una vuelta conserva el tablero,
// incluso si se juega con un pico de una expedición posterior.
const firstBeacon=4;
const works=[
 {title:'El embarcadero',jobs:'rhgw',action:'Reparar el muelle',result:'¡Ya tenemos barca!'},
 {title:'El jardín',jobs:'hgwc',action:'Plantar el jardín',result:'¡Primeras flores!'},
 {title:'El refugio',jobs:'grwh',action:'Encender el hogar',result:'¡Bienvenido a casa!'},
 {title:'El observatorio',jobs:'chga',action:'Montar el telescopio',result:'¡Mira las estrellas!'}
];
const lakes=['Lago del Alba','Isla de los Pinos','Cala de Nácar','Paso del Viento','Lago de Plata','Isla de las Grullas','Bahía de Coral','Risco del Sol'];
const skyNames=['El águila','La caracola','La cometa','El timón','La ballena','El zorro','El velero','La lira'];
const voyages=['hgwr','char','gcwr','ghar','hcwr','cgar'];
const yearOf=serial=>Math.floor(serial/4);
const routeType=serial=>{
 const y=yearOf(serial),rank=y-works.length;
 if(rank>=6&&rank%3===0&&serial%4===2)return 'm';
 return (works[y]?.jobs||voyages[(y-works.length)%voyages.length])[serial%4];
};
function routeDice(serial){
 let n=Math.imul(serial+1,0x793d711b);
 return size=>{
  n=(Math.imul(n,1664525)+1013904223)>>>0;
  return Math.floor(n*size/4294967296);
 };
}
// Cada punto nuevo toca el anterior. Se exigen bifurcaciones, no una
// línea que se pueda seguir de principio a fin sin elegir.
function lakeChart(serial){
 const dice=routeDice(serial),a={name:skyNames[yearOf(serial)%skyNames.length],size:5};
 const length=14+dice(6);
 for(let pass=0;pass<72;pass++){
  const path=[dice(25)];
  let links=0;
  while(path.length<length){
   const next=[-1,1,-5,5].map(d=>path.at(-1)+d).filter(i=>i>=0&&i<25&&!path.includes(i)&&skyNear(a,path.at(-1),i));
   if(!next.length)break;
   const node=next[dice(next.length)];
   links+=path.filter(i=>skyNear(a,i,node)).length-1;
   path.push(node);
  }
  if(path.length===length&&links>=4)return {...a,stars:path};
 }
 return {...a,stars:atlas[3].stars};
}
// Al colocar un tronco solo se acepta una dirección si puede salir sin
// tocar los ya colocados. El orden inverso es por tanto una solución.
// Cada corte libera casillas y nunca bloquea una salida anterior.
function lakeForest(serial){
 const dice=routeDice(serial),b={name:'Los cedros',size:6,logs:[],taken:[],twin:true};
 let best=[];
 for(let pass=0;pass<12;pass++){
  b.logs=[];const used=new Set();
  for(let trial=0;trial<145&&b.logs.length<13;trial++){
   const h=dice(2),n=2+(dice(5)===0?1:0),x=dice(h?7-n:6),y=dice(h?6:7-n);
   const spots=Array.from({length:n},(_,i)=>6*y+x+i*(h?1:6));
   if(spots.some(i=>used.has(i)))continue;
   const sides=h?'EW':'NS',first=dice(2);
   const log=[x,y,n,sides[first]],j=b.logs.push(log)-1;
   if(blocker(b,j)!==-1)log[3]=sides[1-first];
   if(blocker(b,j)!==-1){b.logs.pop();continue}
   spots.forEach(i=>used.add(i));
  }
  if(b.logs.length>best.length)best=b.logs;
  if(best.length>=12)break;
 }
 return {...b,logs:best};
}
const lakeKit={forge:true,wood:true,carriage:true,starlight:true,tip:true};
function lakeSpec(serial,dice){
 const type=routeType(serial),y=yearOf(serial),seed=1+dice(2147483646);
 const colors=(y<2?3:4)+dice(2);
 let l;
 if(type==='c'){
  l=moonRock(10+dice(8),seed,25,colors);
  l.title='Cristales del lago';
 }else{
  const k=dice(60),target=type==='r'?82+dice(24):16+dice(9);
  l=expressStage(y%6,type,k,seed,25,target,colors);
  if(type==='r'){
   l.rune=dice(colors);
   l.tip='Con '+pluralGem[l.rune]+' golpeas el triple.';
   if(y>=works.length)l.title='El sello de la isla';
  }
 }
 return {...l,expedition:true,serial};
}
// Un sello nuevo se ajusta al acero de esa expedición. En un sello más
// antiguo cada baño de luz triplica el golpe. Tres bastan para romper
// la veta más dura completa, incluso tras miles de expediciones.
function routeGame(l,rank){
 const trip=yearOf(l.serial)-works.length,job=l.serial%4;
 // Las vetas profundas conservan resistencia y distribución al volver
 // con una herramienta mejor. Se alcanza el tope a partir del viaje 11.
 if(l.forge&&trip>=9)l={...l,tide:true,hp:l.hp+(trip===9?12:22),title:'El sello de la marea'};
 if(l.crystal&&trip>=11)l={...l,frost:true,title:'Lunas de hielo',map:l.map.map(row=>row.replaceAll('2','3'))};
 const g=baseRoute(l,rank);
 // Las obras ayudan en el viaje nuevo y en las repeticiones. No se toca
 // el plano del sello ni se regenera una veta que ya estaba en juego.
 if(rank>=6)g.moves++;
 if(rank>=7)g.talents.radio=1;
 if(rank>=8&&l.forge&&trip>=0)g.starWake=true;
 if(trip>=firstBeacon&&job===0)dockPower(g,['dynH','dynV']);
 if(trip>=5&&job===1)dockPower(g,['bomb']);
 if(l.forge&&rank>=7&&rank===trip){
  const copy=MINA.resume(JSON.parse(JSON.stringify(MINA.snapshot(g))));
  copy.moves=32;
  while(!copy.over&&ORE.tap(copy,ORE.suggest(copy)[0])){}
  if(copy.win)g.moves=Math.max(g.moves,copy.used+1);
 }
 return g;
}
function baseRoute(l,rank){
 const g=ORE.create(l,4,lakeKit);
 g.index=-1;
 g.pw=[rank>=1?4:5,rank>=2?5:6,rank>=3?7:8];
 const past=Math.max(0,rank-Math.max(0,yearOf(l.serial)-works.length));
 if(l.forge){
  g.strength*=3**Math.min(3,past);
  g.talents={mechas:170,honda:260,destello:190};
 }
 return g;
}
// Antes de ofrecer una veta se juega con las mismas reglas y pistas.
// La simulación no consume la semilla de la partida real. Se descartan
// los extremos y se da un pequeño margen sobre una solución conocida.
function lakeStage(serial){
 const dice=routeDice(serial),type=routeType(serial);
 const rank=Math.max(0,yearOf(serial)-works.length);
 const spare=serial<4?3:serial<12?2:1;
 let best,score=Infinity;
 for(let attempt=0;attempt<10;attempt++){
  const l=lakeSpec(serial,dice);
  const g=baseRoute(l,rank);
  while(!g.over&&g.used<18){
   if(!ORE.tap(g,ORE.suggest(g)[0]))break;
  }
  if(!g.win)continue;
  if(l.rune!=null){
   const start=baseRoute(l,rank);
   if(!MINA.candidates(start).some(c=>start.cells[c.i].c===l.rune))continue;
  }
  const diff=Math.max(0,(type==='c'?4:6)-g.used,g.used-13);
  if(diff<score){score=diff;best={...l,moves:g.used+spare-1}}
  if(!score)break;
 }
 if(best)return best;
 // Respaldo acotado y reproducible para móviles lentos o semillas extremas.
 const ref={h:chapters[firstRail+1],g:chapters[firstRail+2],c:chapters[endMoon-1],r:chapters[firstRail]}[type];
 return {...ref,expedition:true,serial,moves:16,...(type==='r'?{map:topography.r[0],sum:null,hp:82,rune:0,tip:'Con rubíes golpeas el triple.'}:{})};
}

// Cada regalo de Marina ocupa una gema y trae su propia jugada. Se ensayan
// primero las líneas con más objetivos sin cambiar la semilla ni la caída
// de la partida. Solo se eligen posiciones con una solución comprobada.
function dockPower(g,powers){
 const options=[],lines=new Set();
 for(let i=0;i<g.cells.length;i++){
  const c=g.cells[i];
  if(c?.k!=='g'||c.c===g.L.parcel)continue;
  for(const p of powers){
   // Varias posiciones de la misma línea eliminan las mismas piezas.
   const id=p+(p==='bomb'?i:p==='dynH'?Math.floor(i/g.W):i%g.W);
   if(lines.has(id))continue;
   lines.add(id);
   const line=MINA.powerArea(g,i,p);
   let score;
   if(g.L.haul)score=ORE.cargo(g).reduce((n,j)=>n+line.filter(k=>k>j&&(k-j)%g.W===0).length,0);
   else if(g.L.crystal)score=ORE.rocks(g).reduce((n,j)=>n+(line.includes(j)?2:line.some(k=>ORE.distance(g,j,k)===1)?1:0),0);
   else score=line.filter(j=>g.cells[j]?.c===g.L.parcel).length;
   options.push({i,p,score});
  }
 }
 options.sort((a,b)=>b.score-a.score);
 const base=JSON.stringify(MINA.snapshot(g));
 const arm=(board,{i,p})=>{
  board.cells[i]={id:board.cells[i].id,k:'p',p};
  board.starter=i;board.moves++;
 };
 let best,needed=Infinity;
 for(const option of options){
  const copy=MINA.resume(JSON.parse(base));
  arm(copy,option);copy.moves=32;
  while(!copy.over&&ORE.tap(copy,ORE.suggest(copy)[0])){}
  if(copy.win&&copy.used<needed){
   best=option;needed=copy.used;
   if(needed<=g.moves)break;
  }
 }
 // El regalo altera el orden de las gemas. Si ninguna de sus líneas
 // funciona con el margen inicial, conservar una jugada de cortesía.
 if(best){
  arm(g,best);
  g.moves=Math.max(g.moves,needed+1);
 }
}

// Un disparo con el motor de la mina. Las mayúsculas marcan la salida
// para la pista. El acierto lo decide el tablero, nunca esa marca.
const shotPlans=[
 ['..2..','h....','..V..','....h','..2..'],
 ['v.2.v','.....','.2B2.','.....','..2..'],
 ['..2..','.....','H.v.2','.....','..2.b'],
 ['.22..','.2B.2','2h...','.....','..b.v'],
 ['...h2','.....','.2.2.','...2b','2B.v.'],
 ['2....','h.b2.','2b.2.','.2...','V....'],
 ['.....','b..B2','2..22','v.2h.','.....'],
 ['.....','..b22','...b.','....2','.2v2H']
];
// Planos nuevos con numeración propia. Añadirlos a shotPlans cambiaría el
// reparto de giros y el tablero de quien tenga un reto a medias.
const latePlans=[
 ['.....','...2.','2H..b','...2.','...v.'],
 ['22...','b..H2','22...','.....','v...h'],
 ['.H2.v','....2','...2.','.h.v2','..2.b']
];
const lateShots=100000;
const shotDays=[14,17,20,26,32,38,44,50,54,58,62,65];
const shotPreviews=['punteria','polvora','cadena','mecha','enfrente','relevos'];
const ammo={v:'dynV',h:'dynH',b:'bomb'};
function shootingPlan(){
 if(S.lake){
  const n=S.lake;
  return n.step===1&&n.built%2===0?shotDays.length+n.built/2:-1;
 }
 // Tras los ocho diseños base llegan los nuevos en vez de tres repetidos.
 const turn=shotDays.indexOf(S.done),late=turn-shotPlans.length;
 return late>=0&&late<latePlans.length?lateShots+late:turn;
}
function rangeBoard(number){
 const late=stationTasks[number-stationShots]?.plan||latePlans[number-lateShots];
 const id=number<shotPlans.length?number:2+(number-2)%(shotPlans.length-2);
 const spin=late?0:Math.floor(Math.max(0,number-2)/(shotPlans.length-2))%8;
 const layout=(late||shotPlans[id]).join('').split('');
 const board=Array(25);
 for(let i=0;i<25;i++){
  let x=i%5,y=Math.floor(i/5),s=layout[i];
  if(spin&1)x=4-x;
  if(spin&2)y=4-y;
  if(spin&4){
   [x,y]=[y,x];
   s=({h:'v',v:'h',H:'V',V:'H'})[s]||s;
  }
  board[5*y+x]=s;
 }
 const g=ORE.create({map:board.join('').replace(/[hvb]/gi,'.').match(/.{5}/g),seed:57,colors:3,moves:1},2);
 g.cells=g.cells.map((c,i)=>{
  const mark=board[i];
  if(mark==='.')return null;
  if(mark==='2')return c;
  if(mark===mark.toUpperCase())g.aim=i;
  return {k:'p',id:c.id,p:ammo[mark.toLowerCase()]};
 });
 return g;
}
function previewShot(){
 previewNorth();
 const i=shotPreviews.indexOf(chapterPreview);
 S.done=[20,26,32][i]??32;S.grove=groves.length+northWoods.length;
 const diamonds=routes.findIndex(r=>S.done>=r.first&&S.done<r.end);
 Object.assign(S.north,{wheel:true,saw:true,sluice:true,running:true,departed:true,diamonds,tools:railKit(diamonds)});
 S.range=[0,1,7][i]??lateShots+i-3;
}
function inviteShot(){
 if(S.fuse||shootingPlan()<0||!Q('#continue')||Q('#found,#inviteHide'))return;
 Q('#continue').insertAdjacentHTML('afterend',`<button class="found" id="inviteShot">
  ${icon('seaBomb')}<span><b>A un golpe</b><span>Gana una bomba</span></span>${icon('beamRocket')}
 </button>`);
 on('#inviteShot',()=>startShot(shootingPlan()));
}
let shooting=null;
function startShot(number){
 // El tiro de una estación da su diamante, no la bomba, y no deja otro a medias.
 const station=number>=stationShots;
 if(busy||game||shooting||number<0||S.fuse&&!station)return;
 if(!station){S.range=number;writeSave()}
 const g=rangeBoard(number);
 shooting={g,number};
 resize.disconnect();
 const pieces=g.cells.map((c,i)=>{
  const at=`data-tile="${i}"`;
  if(!c)return `<span class="square slab" ${at} aria-hidden="true"></span>`;
  const place='Fila '+(1+Math.floor(i/g.W))+', columna '+(1+i%g.W);
  if(c.k==='r')return `<span class="square targetRock" ${at} role="img" aria-label="Roca. ${place}">${icon('ore','piece ore')}</span>`;
  return `<button type="button" class="square launcherBox" ${at} aria-label="${pieceName(c)}. ${place}">${badge(c)}</button>`;
 }).join('');
 show('range',`${header('Reto de Inés','Volver al valle')}
  <div class="play level shooting">
   <section class="info"><h1>A un golpe</h1>
   <div class="held" id="rangeGoal">${icon('ore')}Rompe las ${g.goal.r} rocas</div></section>
   <div class="grid-space"><div class="tray">
    <div id="board" style="--cols:5" role="group" aria-label="Elige un poder">${pieces}</div>
   </div></div>
   <section class="under"><div id="hint"></div>${mainButton('shotAction','Pista','secondary')}</section>
  </div>`);
 on('#back',exitShot);
 for(const rock of root.querySelectorAll('.targetRock'))rock.onclick=()=>{
  if(busy||shooting?.g!==g||shooting.finished)return;
  tone(262,.14);hint('Las rocas no se encienden. Toca un cohete o una bomba.');
 };
 for(const btn of root.querySelectorAll('.launcherBox'))btn.onclick=()=>tryShot(+btn.dataset.tile);
 on('#shotAction',showShotHint);
 fit();resize.observe(Q('.grid-space'));
 hint(number===0?'Toca el cohete que alcanza las dos.':number===1?'Elige la bomba o un cohete.':'Un poder puede encender otro. Elige uno.');
}
function exitShot(){
 if(!shooting||busy)return;
 shooting=null;delete S.range;writeSave();home();
}
function showShotHint(){
 if(!shooting||busy)return;
 const {g}=shooting,i=g.aim,p=g.cells[i].p;
 for(const j of MINA.powerArea(g,i,p))tile(j).classList.add('pathShot');
 tile(i).classList.add('cue');
 hint(p==='dynV'?'El cohete ilumina su columna.':p==='dynH'?'El cohete ilumina su fila.':'La bomba alcanza dos casillas.');
 tile(i).focus({preventScroll:true});
}
async function tryShot(i){
 if(!shooting||busy||shooting.finished)return;
 const {g,number}=shooting;
 if(g.cells[i]?.k!=='p')return;
 busy=true;shooting.finished=true;
 const frames=MINA.tap(g,i);
 const station=number>=stationShots;
 let last=false;
 if(g.win){
  if(station)last=finishStop();
  else{delete S.range;S.fuse=true;writeSave()}
 }
 Q('#shotAction').style.visibility='hidden';
 for(const e of root.querySelectorAll('.shooting .square')){
  e.classList.remove('pathShot','cue');if(e.tagName==='BUTTON')e.disabled=true;
 }
 // Mostrar el recorrido de cada onda por separado, también al fallar.
 for(const frame of frames){
  if(frame.kind!=='clear')continue;
  for(const j of frame.fx.area||[])tile(j).classList.add('hitShot');
  await explode(g,[frame]);
  for(const e of frame.cl)if(!e.hp)tile(e.i).classList.add('emptyShot');
 }
 const goal=Q('#rangeGoal');
 if(g.win){
  hint('¡De un solo golpe!');chord([392,523,659,784,1047]);
  sparks(Q('#board'),['#ffee9d','#67e3e3','#fffef2'],42,1.35);
  await sleep(970);
  if(station){busy=false;shooting=null;stopOutcome(last);return}
  goal.innerHTML='¡Bomba de Inés!';busy=false;
  outcome({won:true,title:'¡De un solo golpe!',art:icon('seaBomb'),
   text:'Has ganado una bomba. La tendrás con tu primer grupo de gemas.',
   action:'Seguir jugando',go:()=>{shooting=null;if(S.lake)goLake();else mine(S.done)}});
 }else{
  const left=g.goal.r===1?'Queda una roca':'Quedan '+g.goal.r+' rocas';
  goal.innerHTML=icon('ore')+left;hint('Este tiro no llega a todas.');
  await sleep(900);busy=false;
  outcome({title:'¡Casi!',text:left+'. Prueba otro tiro. No pierdes nada.',
   action:'Volver a probar',go:()=>{shooting=null;startShot(number)},other:'Volver al valle',alt:exitShot});
 }
}
function armed(g){
 if(lab||g.demo||!S.fuse||g.L.aimLesson||g.L.teach!=null||g.touchedGroup||g.starWake)return false;
 return g.L.expedition?g.L.serial===lakeIndex()&&S.lake.step<4:g.index===S.done;
}
// Solo el primer grupo válido de una galería pendiente usa el regalo.
// Conserva una estrella natural y deja una jugada para lanzar el poder.
function groupWithGift(g,i){
 const thresholds=g.pw;
 let frames;
 try{
  g.pw=[2,2,thresholds[2]];
  frames=ORE.tap(g,i);
 }finally{g.pw=thresholds}
 if(frames&&!g.win)MINA.addMoves(g,1);
 return frames;
}

// Una bomba cambia la caída de las gemas. Validar la primera pista
// en una copia evita dirigir al jugador hacia una ruta sin salida.
function giftHint(g,first){
 if(g.L.sum||g.cells[first[0]]?.k!=='g')return first;
 const state=JSON.stringify(MINA.snapshot(g));
 const groups=[first,...MINA.candidates(g).filter(c=>c.grp&&!c.grp.includes(first[0])).map(c=>c.grp)];
 for(const group of groups){
  const copy=MINA.resume(JSON.parse(state));
  if(!groupWithGift(copy,group[0]))continue;
  while(!copy.over&&ORE.tap(copy,ORE.suggest(copy)[0])){}
  if(copy.win)return group;
 }
 return first;
}

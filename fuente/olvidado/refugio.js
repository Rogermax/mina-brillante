// Las cuatro obras y las expediciones se guardan aparte de las galerías.
// 'step' llega a cuatro al ganar. La obra se entrega al tocar el botón.
const lakePreviews=['album',...hidePreviews,'refugio','muelle','lago','imbuir',...lightPreviews,...boatPreviews];
const newLake=()=>({built:0,step:0,line:[],cut:[],trial:false,last:0});
const lakeRank=()=>Math.max(0,S.lake.built-works.length);
const lakeIndex=()=>S.lake.built*4+S.lake.step;
const sealIndex=rank=>(rank+works.length)*4-1;
function previewLake(){
 S.tier=4;S.done=endMoon+1;S.north.tools.starlight=true;
 S.moon={count:atlas.length,line:[],gift:false};
 const n=S.lake=newLake();
 if(chapterPreview==='album'||hidePreviews.includes(chapterPreview)){
  n.built=12;n.light={count:1,gift:false};S.album={pages:[0,1,2],spent:2,drafts:{}};return;
 }
 if(boatPreviews.includes(chapterPreview))return boatPreview(n);
 if(lightPreviews.includes(chapterPreview))return beaconPreview(n);
 if(chapterPreview==='muelle')n.step=4;
 if(['lago','imbuir'].includes(chapterPreview))n.built=works.length;
 if(chapterPreview==='imbuir'){n.step=4;n.pending=7}
}
function settle(){
 if(S.lake||S.done!==endMoon+1)return;
 S.lake=newLake();writeSave();home();
}
const shore=rank=>'shore island'+(rank%lakes.length);
const lakeTasks={
 r:'Romper las rocas',h:'Bajar el hierro',g:'Recoger gemas',
 m:'Girar los espejos',w:'Cortar madera',a:'Unir las estrellas',c:'Abrir cristales'
};
function lakeView(){
 const stage=Math.min(works.length,S.lake.built);
 return `<div class="restoration stage${stage}">
  ${['pier','flowers','house','dome'].map((cls,i)=>`<div class="${cls} ${stage>i?'made':''}"></div>`).join('')}
  <i class="firelight"></i><i class="nova"></i><i class="workSite"></i>
 </div>`;
}
const lakeMeter=()=>jobProgress('Encargos',S.lake.step,4,works[S.lake.built]?'ore':'skyPoint');
function lakeHome(more){
 const n=S.lake,work=works[n.built],rank=lakeRank(),ready=n.step===4;
 if(beaconDue(n))return beaconHome(more);
 if(atDock(n)||n.boatGift)return yardHome(more);
 const next=nextLakeTask();
 const away=!work&&!n.trial&&!ready&&(rank||n.step);
 const kind=away?shore(rank):docked(n)?'shipyard':'refuge';
 if(!work&&!away)anticipate(rank%8<4?'islas':'costas');
 if(n.trial)return story({kind,kicker:'Acero lunar · Grado 1',title:'¡Triple fuerza!',
  words:'Prueba el pico en el mismo sello. Antes tardaste '+one(n.last,'golpe')+'.',
  action:'Probar el pico',start:()=>goLake(sealIndex(1)),other:'Seguir el viaje',alt:()=>{n.trial=false;writeSave();home()}});
 const title=work?.title||lakes[rank%lakes.length];
 const kicker=work?'Tu refugio · Obra '+(n.built+1)+' de 4':'Expedición '+(rank+1);
 const words=work?
  ['Reúne materiales para llegar en barca.','Devuelve el color a la orilla.','Arregla el tejado y abre las ventanas.','Elia necesita una cúpula para mirar el cielo.'][n.built]:
  rank===0?'Completa el viaje para imbuir tu pico con luz lunar.':
  !n.step&&rank<4?['','Cuatro gemas juntas ya crean un cohete.','Cinco gemas juntas ya crean una bomba.','Siete gemas juntas ya crean una estrella.'][rank]:
  !n.step&&rank>=8?'La Aurora lleva un cohete y una bomba para el viaje.':
  !n.step&&rank>=4?'Marina te deja un cohete al empezar cada viaje.':
  n.step===3&&rank>=8?'La estrella de la Aurora está lista para el sello.':
  n.step===3&&dockAt(n)?'Abre el sello y podrás mejorar tu barco.':
  dockAt(n)?dockAt(n).goal:
  'Acero lunar de grado '+rank+'. Gana otro baño de luz.';
 const action=ready?work?.action||'Imbuir el pico':next==='r'&&!work?'Romper el sello':
  n.signal?'Seguir con los espejos':n.cut.length?'Seguir cortando':n.line.length?'Seguir el dibujo':lakeTasks[next];
 const prize=work?'Ya tienes los materiales.':rank+1===firstBeacon?
  'El cuarto baño te abrirá la escuela del faro.':'La luz triplicará tu fuerza en los sellos anteriores.';
 story({...more,kind,kicker,title,words:ready?prize:words,
  extra:lakeMeter(),action,start:ready?restoreLake:()=>goLake()});
}
function advanceLight(n){
 if(!works[n.built]){n.last=n.pending;delete n.pending}
 n.built++;n.step=0;n.trial=lakeRank()===1;
}
async function restoreLake(){
 const n=S.lake,work=works[n.built];
 if(n.step!==4||busy)return;
 busy=true;
 const phase=n.built;
 advanceLight(n);writeSave();
 const text=work?.result||'¡Acero de grado '+lakeRank()+'!';
 const el=Q('.restoration')||Q('.vessel'),part=work?el.children[phase]:Q('.nova')||Q('.polaris');
 const actions=Q('.actions');
 actions.style.minHeight=actions.offsetHeight+'px';
 actions.innerHTML=`<div class="celebrate">${text}</div>`;live(text);
 thud(1);await sleep(175);thud(2);
 part.classList.add('made');el.classList.add('building');
 await sleep(475);
 sparks(work?Q('.workSite'):part,work?['#ffedb9','#ffb74a','#fffce4']:['#d39bff','#95efff','#fffad5'],46,1.35);
 if(work)chord([330,392,494,659,784]);else forgeNote(4);
 await sleep(1450);busy=false;home();
}
// Guardar el plano solo mientras haya un dibujo o un corte pendiente.
// Al actualizar la aplicación una partida a medias conserva su geometría.
function goLake(serial=lakeIndex()){
 const n=S.lake;
 if(busy||!n||serial<0)return;
 const old=serial!==lakeIndex();
 if(old&&(!lakeRank()||serial>sealIndex(lakeRank())||serial<sealIndex(1)||serial%4!==3))return;
 if(!old&&n.step===4)return;
 const type=old?routeType(serial):nextLakeTask();
 if(type==='m')return sailSignal(serial);
 if(type==='w'){
  n.plan??=lakeForest(serial);
  return showWood({...n.plan,expedition:true,index:-1,taken:n.cut.slice()});
 }
 if(type==='a'){
  n.plan??=lakeChart(serial);
  return openChart(n.plan,n,()=>{delete n.plan;n.step++});
 }
 game=routeGame(lakeStage(serial),lakeRank());
 loadBoard();
}
function canResumeLake(g){
 if(!S.lake||!g?.L?.expedition||g.index!==-1||g.tier!==4||S.done!==endMoon+1)return false;
 const id=g.L.serial;
 return (id===lakeIndex()&&S.lake.step<4)||(id>=sealIndex(1)&&id<=sealIndex(lakeRank())&&id%4===3);
}
function lakeWood(taken,last){
 const n=S.lake;
 n.cut=last?[]:taken.slice();
 if(last){delete n.plan;n.step++}
 writeSave();
}
function lakeWon(){
 const n=S.lake,{L,used}=game;
 if(L.serial!==lakeIndex()){
  n.trial=false;clearTurn();
  const recent=L.serial===sealIndex(lakeRank());
  sheet('¡Sello abierto!',`<div class="prize">${tool(4)}</div>
   <p>${recent?'Antes, '+one(n.last,'golpe')+'. ':''}Ahora, ${one(used,'golpe')}.</p>
   ${mainButton('continue','Seguir el viaje')}`,home);
  on('#continue',home);return;
 }
 if(L.forge&&n.built>=works.length)n.pending=used;
 n.step++;clearTurn();lakePrize();
}
function lakePrize(){
 const n=S.lake,ready=n.step===4,title=works[n.built]?.title||lakes[lakeRank()%lakes.length];
 const image=works[n.built]?'':`<div class="postcard ${shore(lakeRank())}" aria-hidden="true"></div>`;
 sheet(ready?'¡Todo listo!':'¡Buen trabajo!',`${image}<p>${title}</p>${lakeMeter()}
  ${mainButton('continue',ready?atDock(n)?'Ir al astillero':docked(n)?'Volver al barco':'Volver al refugio':lakeTasks[nextLakeTask()])}
  ${ready?'':mainButton('valley',works[n.built]?'Volver al refugio':'Ver el destino','quiet')}`,home);
 on('#continue',()=>ready?home():goLake());on('#valley',home);
 if(ready)offerPhoto(n.built===0?6:n.built===11?7:-1);
 else inviteShot();
}

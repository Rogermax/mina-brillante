const params=new URLSearchParams(location.search);
const lab=params.has('picos');
// 'principio' es la aventura desde cero sin guardar.
const nightPreviews=['principio',...nightList.map(m=>m.id)];
const previewParam=params.get('probar');
let chapterPreview=nightTrial?'noche':!lab&&['taller','clase','arboleda','guardian','hierro','oficios','tren','diamante',...moonPreviews,...lakePreviews,...photoPreviews,...orderPreviews,...albumPreviews,...shotPreviews,...stationPreviews,...planPreviews,...forcePreviews,...nightPreviews].includes(previewParam)?previewParam:null;
let game=null,busy=false,hintTimer=0,large=false;
const live=text=>Q('#announce').textContent=text;
const on=(sel,fn)=>{const el=Q(sel);if(el)el.onclick=fn};
const one=(n,w,m=w+'s')=>n+' '+(n===1?w:m);
function close(){if(dialog.open)dialog.close();dialog.innerHTML=''}
function sheet(title,content,back){
 clearTimeout(hintTimer);dialog.innerHTML=`<h2 id="modalName">${title}</h2>${content}`;
 dialog.oncancel=e=>{e.preventDefault();if(!busy&&back)back()};
 if(!dialog.open)dialog.showModal();
}
const mainButton=(id,label,cls='primary')=>`<button class="${cls}" id="${id}">${label}</button>`;
const soundIcon=()=>musicOn()?noteIcon:icon(enabled?'i-sound':'i-mute');
function header(title,goBack=false){
 const showBook=!goBack&&!lab&&discovered(0);
 return `<header class="bar">${goBack?`<button aria-label="${typeof goBack==='string'?goBack:'Salir del nivel'}" class="round" id="back">${icon('i-back')}</button>`:showBook?bookButton()+(S?mindButton():''):icon('i-compass','brand')}
 <span>${chapterPreview?(goBack?'Ensayo · '+title:'Ensayo sin guardar'):/*ACCESO_CLASICO*/showBook?'':title}</span>
 ${goBack?undoButton():nightButton()}<button class="round" aria-label="Tamaño de letra grande" aria-pressed="${large}" id="fontSize">Aa</button>
 <button class="round" aria-label="${soundState()}" aria-pressed="${enabled}" id="sound">${soundIcon()}</button></header>`;
}
// Precargar únicamente el paisaje del paso siguiente mientras se juega.
// Las direcciones, incluidos los datos del archivo portátil, están en CSS.
let upcoming=null;
function anticipate(name){
 if(!name||upcoming?.name===name)return;
 const url=getComputedStyle(document.documentElement).getPropertyValue('--img-'+name).trim();
 if(!url.startsWith('url('))return;
 upcoming=new Image();upcoming.name=name;
 upcoming.src=url.slice(4,-1).replace(/^['"]|['"]$/g,'');
 if(upcoming.decode)upcoming.decode().catch(()=>{});
}
function show(scene,html){
 sight=null;
 clearTimeout(hintTimer);close();document.body.dataset.scene=scene;
 Q('#sky').className='';
 root.innerHTML=html;
 on('#undo',undoMove);
 on('#nightOpen',nightHome);
 on('#journal',()=>{if(!busy)albumHome()});on('#mind',mindHome);
 on('#sound',()=>{
  if(!musicStep())enabled=!enabled;
  unlock();musicTick();Q('#sound').innerHTML=soundIcon();Q('#sound').setAttribute('aria-pressed',String(enabled));
  Q('#sound').setAttribute('aria-label',soundState());live(soundState());
  if(enabled)chord([440,660]);if(!lab)preferences();
 });
 on('#fontSize',()=>{
  large=!large;document.body.classList.toggle('large',large);Q('#fontSize').setAttribute('aria-pressed',String(large));fit();
  if(!lab)preferences();
 });
}
function fit(){
 const area=Q('.grid-space'),tray=Q('.tray');if(!area||!tray)return;
 const s=Math.floor(Math.min(area.clientWidth,area.clientHeight-(area.classList.contains('sums')?Q('.coming').offsetHeight:0),592));
 if(s>6)tray.style.height=tray.style.width=(s-6)+'px';
}
const resize=new ResizeObserver(()=>fit());
window.addEventListener('resize',fit);
function toolList(){
 return `<div class="picks" role="group" aria-label="Elige un pico. Cada cambio restaura la veta.">${ORE.tools.map((m,i)=>`<button data-pick="${i}" aria-pressed="${game.tier===i}">
 ${tool(i)}<span>${m}</span></button>`).join('')}</div>`;
}
const meter=()=>`<div class="oreMeter"><div class="gauge"><i></i></div></div>`;
function leftToWin(g){
 return g.L.haul?g.goal.n:g.L.parcel!=null?ORE.remaining(g):g.goal.r;
}
function points(){
 const g=game;
 if(g.L.first||g.L.aimLesson)return '';
 const art=g.L.crystal?'lunarGem':g.L.parcel!=null?'cielo-g'+g.L.parcel:g.L.haul?'cart':'ore';
 return `<div class="status">
 <div class="metric">${icon(art)}<span>${g.L.haul?'Hierro':g.L.lab?'Rocas':'Faltan'}</span><b id="remain">${leftToWin(g)}</b></div>
 <div class="metric moves">${bugReady(g)?icon('glowBug','waitingBug')+'<span class="sr" id="reserve">Dos jugadas de reserva.</span>':''}<span>${g.L.lab?'Toques':g.L.daily?'Golpes':'Jugadas'}</span><b id="turns">${g.L.lab||g.L.daily?g.used:g.moves}</b></div>
 </div>${meter()}`;
}
function refreshMeter(){
 if(game.L.first||game.L.aimLesson)return;
 Q('#turns').textContent=game.L.lab||game.L.daily?game.used:game.moves;
 Q('#remain').textContent=leftToWin(game);
 Q('.gauge i').style.width=(100*ORE.remaining(game)/Math.max(1,game.total))+'%';
 Q('.moves').classList.toggle('low',!game.L.lab&&game.moves<=3&&!game.win);
}
function badge(c){
 if(c.k==='n')return icon('ingot','piece ingot');
 if(c.k==='r'&&game.L.crystal)return icon(c.hp>=3?'icyGem':c.hp>1?'sealedGem':'lunarGem','piece moonGem');
 if(c.k==='r'&&game.L.sum)return `<span class="piece asks"><svg class="ore" aria-hidden="true"><use href="#ore"/></svg><b>${c.hp}</b></span>`;
 if(c.k==='r')return `<svg class="ore piece" aria-hidden="true"><use href="#ore"/>${c.hp<c.max?'<use href="#crack"/>':''}</svg>`;
 if(c.k==='p')return icon(c.p==='star'?'starPower':c.p==='bomb'?'seaBomb':'beamRocket','piece '+c.p);
 if(c.v>1)return `<span class="piece loaded">${icon('cielo-g'+c.c)}<b>${c.v}</b></span>`;
 return icon('cielo-g'+c.c,'piece gem');
}
function pieceName(c,i,groups){
 if(c.k==='n')return 'Lingote de hierro. Toca un grupo al lado o debajo.';
 if(c.k==='r'&&game.L.crystal&&game.tier>=4)return (c.hp>=3?'Luna de hielo, dos golpes.':'Cristal lunar, un golpe.')+' Toca un grupo a dos casillas o menos.';
 if(c.k==='r'&&game.L.crystal)return 'Cristal lunar, '+one(c.hp,'golpe')+'. Toca un grupo a su lado.';
 if(c.k==='r')return (game.L.sum?'Roca, pide ':'Roca, resistencia ')+c.hp;
 if(c.k==='p')return c.p==='star'?'Estrella':c.p==='bomb'?'Bomba':c.p==='dynH'?'Cohete horizontal':'Cohete vertical';
 return ORE.gems[c.c]+(c.v>1?' de '+c.v:'')+(groups.get(i)?', grupo de '+groups.get(i):', sin grupo');
}
function grid(previous,focus=-1){
 const g=game,board=Q('#board'),positions=new Map(),groups=new Map();
 if(previous)previous.forEach((v,i)=>{if(v)positions.set(v.id,i)});
 for(const c of MINA.candidates(g))if(c.grp)for(const i of c.grp)groups.set(i,c.grp.length);
 board.style.setProperty('--cols',g.W);
 board.classList.toggle('guided',!g.used&&(!!g.L.first||g.L.rocket!=null||g.L.teach!=null));
 board.innerHTML=g.cells.map((c,i)=>{
  if(!c)return '<div></div>';
  return `<button type="button" class="square ${(Math.floor(i/g.W)+i)%2?'light':''}" data-tile="${i}" aria-label="${pieceName(c,i,groups)}">${badge(c)}</button>`;
 }).join('');
 const row=Q('.coming');
 if(row)row.innerHTML=(g.next||[]).map(c=>icon('cielo-g'+c.c)).join('');
 if(focus>=0)tile(focus)?.focus({preventScroll:true});
 if(previous&&motion()){
  g.cells.forEach((v,i)=>{
   if(!v)return;
   const prev=positions.get(v.id);
   if(prev===i)return;
   const el=tile(i).firstElementChild,delta=prev==null?Math.floor(i/g.W)+1:(i-prev)/g.W;
   const y=-Math.min(5,delta)*100;
   el.animate([{transform:'translateY('+y+'%)',opacity:prev==null?0:1},
    {transform:'translateY(5%)',opacity:1,offset:.81},{transform:'translateY(0%)'}],
    {duration:185+Math.min(155,35*delta),easing:'cubic-bezier(.4,.02,.58,1)'});
  });
 }
}
function hint(text){
 const h=Q('#hint');if(h&&text!==h.textContent){h.textContent=text;live(text)}
}
function cue(now=false){
 clearTimeout(hintTimer);
 const g=game;
 const pulse=()=>{
  if(game!==g||!g||busy||dialog.open||g.over||g.demo)return;
  const sel=g.L.aimLesson?[12]:g.L.first&&!g.used?[0,1]:g.L.rocket!=null&&!g.used?MINA.group(g,g.L.rocket):ORE.suggest(g);
  const suggested=armed(g)?giftHint(g,sel):sel;
  suggested.forEach(i=>tile(i)?.classList.add('cue'));
 };
 if(now)pulse();else hintTimer=setTimeout(pulse,6200);
}
function guide(){
 const g=game;
 if(g.demo)return 'Mira cómo lo hago yo.';
 if(g.L.aimLesson)return g.L.tip;
 if(g.starter!=null&&!g.used)return g.cells[g.starter].p==='bomb'?
  '¡Bomba de regalo! Tócala para usarla.':'¡Cohete de regalo! Tócalo para apuntar.';
 if(armed(g))return 'Tu primer grupo te dará una bomba.';
 if(g.starWake&&!g.used)return 'Tu primer grupo creará una estrella.';
 if(g.L.frost&&ORE.rocks(g).some(i=>g.cells[i].hp===3))return 'Golpea dos veces las lunas con hielo.';
 if(g.L.crystal&&g.tier===4&&(g.used||g.L.teach==null))return 'El acero golpea hasta dos casillas más allá.';
 if(g.L.sum&&g.L.teach!=null&&g.used<2)return g.used?'Ahora júntala con más rubíes al lado de la roca.':'Toca los tres rubíes. Se juntan donde tocas.';
 if(g.L.crystal&&g.L.teach!=null&&!g.used)return g.L.part===0?'Toca los rubíes que hay junto a la luna.':'Toca los ocho rubíes para crear una estrella.';
 if(g.L.forge&&g.L.teach!=null&&!g.used)return 'Toca los seis rubíes para crear una bomba.';
 const power=g.cells.some(c=>c?.k==='p')?g.cells[ORE.suggest(g)[0]]?.p:null;
 if(power?.startsWith('dyn')&&canAim(g,ORE.suggest(g)[0]))return 'Toca el cohete para apuntar.';
 if(power==='star')return 'Toca la estrella. Se llevará un color entero.';
 if(power==='bomb'&&g.talents.radio)return 'La bomba alcanza hasta tres casillas.';
 if(power==='bomb')return g.L.guard?'Con la bomba ganas 2 jugadas.':'Toca la bomba para romper lo que la rodea.';
 if(g.L.haul){
  if(power)return 'Lanza el cohete para abrir paso.';
  if(g.L.teach!=null&&!g.used)return 'Toca las gemas bajo el lingote.';
  return g.L.tip;
 }
 if(g.L.lab)return g.used?'Prueba otro pico en la misma veta.':'Toca dos o más gemas iguales juntas.';
 if(g.L.rocket!=null&&!g.used)return 'Toca el grupo de cinco rubíes.';
 if(g.L.guard&&power)return 'Lanza el cohete para ganar 2 jugadas.';
 if(power)return 'Toca el cohete para barrer una línea.';
 if(g.L.guard)return g.tier>1?'¡Rompe la coraza con tu pico de hierro!':'Junta 5 gemas para crear un cohete.';
 if(g.L.first&&!g.used)return 'Toca uno de los dos rubíes con luz.';
 if(g.L.first&&g.used===1)return '¡Bien! Toca otro grupo de dos o más.';
 if(g.index===workshop&&g.tier===3)return '¡Prueba tu pico de diamante!';
 if(g.index===workshop&&g.tier===4)return '¡Ahora tienes un pico de acero lunar!';
 if(g.index===workshop&&g.tier===2)return '¡Ahora tienes un pico de hierro!';
 return g.L.tip||'Toca dos o más gemas iguales juntas.';
}
async function hit(i,keyboard,aimed=false){
 if(!game||busy||game.over||dialog.open)return;
 const g=game,prev=g.cells.slice(),c=g.cells[i],old=ORE.remaining(g);
 // Mientras Inés enseña solo juega Inés.
 if(g.demo){if(!g.turn)return;g.turn=false}
 if(g.L.teach!=null&&!g.used&&!MINA.group(g,g.L.teach).includes(i)){hint(guide());cue(true);return}
 if(g.L.first&&!g.used&&i!==0&&i!==1){hint('Empieza por los dos rubíes de arriba.');cue(true);return}
 if(g.L.rocket!=null&&!g.used&&!MINA.group(g,g.L.rocket).includes(i)){hint(guide());cue(true);return}
 if(sight)return aimCell(i,keyboard);
 if(g.L.aimLesson&&i!==12){hint('Toca el cohete del centro.');cue(true);return}
 if(!aimed&&canAim(g,i))return selectRocket(i,keyboard);
 const gift=c?.k==='g'&&armed(g);
 const kept=lastBoard;rememberBoard(g);
 const frames=gift?groupWithGift(g,i):ORE.tap(g,i);
 if(gift&&frames&&!g.win)delete S.fuse;
 if(!frames){
  lastBoard=kept;
  hint(c?.k==='n'?'Toca las gemas de debajo.':c?.k==='g'?'Está sola. Toca un grupo de iguales.':g.L.crystal?'Toca un grupo junto a la luna.':g.L.sum?'Esta roca pide '+c.hp+'.'+(g.boost?' Tu pico pone '+g.boost+'.':''):'Golpea la roca tocando un grupo de gemas.');
  tone(175,.1,.047);
  if(motion())tile(i)?.firstElementChild?.animate([{translate:'-3px'},{translate:'3px'},{translate:'0px'}],{duration:175});
  cue(true);return;
 }
 busy=true;clearTimeout(hintTimer);
 Q('#board').classList.remove('guided');
 document.querySelectorAll('.cue').forEach(el=>el.classList.remove('cue'));
 const rescued=spendLight(g);
 if(rescued)lastBoard=null;
 if(!lab&&!g.L.aimLesson&&!g.demo)saveTurn();
 await explode(g,frames);
 if(g.L.haul)await landCargo(prev,frames);
 if(game!==g)return;
 if(!rescued)refreshMeter();
 if(!g.win)grid(prev,keyboard?i:-1);
 else document.querySelectorAll('#board .piece').forEach(el=>el.getAnimations().length&&el.getAnimations().forEach(a=>a.finish()));
 if(g.win){
  for(const f of frames)if(f.kind==='clear'&&f.fx.type!=='gold')for(const e of f.cl)if(!e.hp){
   const el=tile(e.i)?.firstElementChild;if(el)el.style.visibility='hidden';
  }
  const n=prev.filter(r=>r?.k==='r').length;
  hint(g.L.crystal?'¡La veta vuelve a brillar!':g.L.parcel!=null?'¡Ya están todas las gemas!':g.L.haul?'¡El hierro está a salvo!':g.L.guard?'¡Has roto la coraza!':g.L.first?'¡Has sacado una piedra!':g.L.sum?'¡Has abierto la veta!':n>=3?'¡Derrumbe! '+n+' rocas de un golpe.':'¡Has abierto la veta!');
  chord();buzz([18,60,18,60,40]);await sleep(motion()?850:650);
  if(!g.demo)await party(g);
 }else if(rescued){
  await flyLight();
 }else{
  const loss=old-ORE.remaining(g);
  applaud(g,prev,frames,loss);
  if(gift)hint(frames.some(f=>f.fx?.made==='star')?'¡Una estrella! Tócala para usarla.':'¡Bomba de Inés! Tócala para lanzarla.');
  else if(g.starWake&&g.used===1)hint('¡Una estrella! Tócala para quitar un color.');
  else if(g.L.sum&&frames[0].fx.fused&&g.used>1)hint('Ya tienes '+frames[0].fx.fused+(g.boost?'. Con el pico, '+(frames[0].fx.fused+g.boost):'')+'.');
  else if(g.L.sum&&loss)hint(prev.filter(r=>r?.k==='r').length-ORE.rocks(g).length>1?'¡Dos rocas de un golpe!':'¡Roca rota!');
  else if(g.L.crystal&&!loss&&!g.cells.some(c=>c?.k==='p'))hint('Acércate a una luna para romperla.');
  else if(g.L.haul&&frames.some(f=>f.fx?.type==='gold'))hint('¡Lingote recogido!');
  else if(g.L.rune!=null&&c.c===g.L.rune)hint('¡Golpe triple! Busca otro grupo igual.');
  else if(g.L.guard&&c.k==='p')hint('¡Ganas 2 jugadas!');
  else if(g.L.lab&&loss>1)hint('¡Qué golpe! '+loss+' puntos de fuerza.');
  else if(loss>(g.strength??ORE.power(g.tier))&&(g.L.bonus||g.L.largeGroup))hint('¡Golpe doble! '+(g.L.largeGroup?'Busca otro grupo de 4.':'Busca otra roca cercana.'));
  else hint(guide());
  await sleep(motion()?215:90);
  // El último golpe se ve antes de la ventana y un toque rápido no la cierra.
  if(g.over&&!lab&&!g.L.aimLesson){hint('¡Te has quedado sin jugadas!');tone(206,.3,.055,0,'triangle',152);await sleep(750)}
 }
 busy=false;readyUndo(g);
 if(g.over)return lab?labFinish():finishTurn();
 cue((g.L.rocket!=null||g.L.teach!=null)&&g.used===1);
}
// Al apretar se ve cuánto suma el grupo y qué rompe. Si el dedo se va a
// otro sitio antes de soltar, no se gasta la jugada.
function foresee(board){
 const clear=()=>board.querySelectorAll('.held,.falls').forEach(el=>el.classList.remove('held','falls'));
 board.onpointerdown=e=>{
  const i=+e.target.closest('button')?.dataset.tile,g=game;
  clear();if(busy||g.over||g.cells[i]?.k!=='g')return;
  const group=MINA.group(g,i);if(group.length<2)return;
  const n=MINA.weight(g,group),broken=ORE.breaks(g,group);
  group.forEach(j=>tile(j).classList.add('held'));broken.forEach(j=>tile(j).classList.add('falls'));
  hint((g.boost?n+' y '+g.boost+' del pico: '+(n+g.boost):'Suman '+n)+(broken.length?'. ¡Rompe!':'.'));
 };
 board.onpointerup=board.onpointercancel=board.onpointerleave=clear;
}
function loadBoard(){
 const g=game;
 resize.disconnect();
 show(g.L.crystal||g.L.eclipse?'moonMine':g.L.haul?'haul':'mine',`${header(lab?'Prueba de picos':g.L.aimLesson?'Práctica':g.L.daily?'Reto del '+dayName(g.L.daily):g.L.expedition?'Encargo '+(g.L.serial+1):'Galería '+(g.index+1),!lab)}
 <div class="play ${g.L.forge?'deep ':''}${lab?'lab':'level'}">
 <section class="info">
  <h1>${g.L.title}</h1>
  ${lab?toolList():levelIntro()}
  ${points()}
 </section>
 <div class="grid-space ${g.L.sum?'sums':''}"><div class="tray">${g.L.sum?'<div class="coming" aria-hidden="true"></div>':''}<div id="board" role="group" aria-label="Tablero de gemas"></div></div></div>
 <div class="under">
  <div id="hint"></div>
  ${lab?mainButton('retry',icon('i-again')+' Repetir la veta','quiet'):''}
 </div></div>`);
 if(g.L.expedition)anticipate('refugio');
 else if(g.L.crystal)anticipate('elia');
 if(g.L.eclipse)anticipate('umbral');
 if(g.L.expedition&&yearOf(g.L.serial)>=works.length)Q('#sky').className=shore(yearOf(g.L.serial)-works.length);
 else if(g.L.rail&&!g.L.expedition)Q('#sky').className='journey stop'+g.L.station;
 if(!lab&&g.index===firstForge-1)anticipate('abandono');
 if(!lab&&g.index===workshop&&S.stars)anticipate('hierro');
 if(!lab&&g.index===workshop-1)anticipate('ines');
 if(!lab&&g.index===workshop+1)anticipate('guardianes');
 const board=Q('#board');fit();resize.observe(Q('.grid-space'));
 grid();refreshMeter();hint(guide());
 board.onclick=e=>{
  const btn=e.target.closest('button');
  if(btn)hit(+btn.dataset.tile,!e.detail);
 };
 if(g.L.sum)foresee(board);
 if(g.L.daily)thinkToday(g);
 if(g.index>=0&&!lab&&!g.demo)parSoon(g.index,()=>{},()=>game===g&&!g.over);
 board.onkeydown=e=>{
  const i=+e.target.dataset.tile,x=i%g.W;
  const delta={ArrowDown:g.W,ArrowUp:-g.W,ArrowRight:x<g.W-1?1:0,ArrowLeft:x?-1:0}[e.key];
  if(delta!=null){e.preventDefault();tile(i+delta)?.focus({preventScroll:true})}
 };
 root.querySelectorAll('[data-pick]').forEach(btn=>btn.onclick=()=>{if(!busy&&+btn.dataset.pick!==g.tier)practice(+btn.dataset.pick)});
 on('#retry',()=>{if(!busy)practice(g.tier)});
 on('#back',()=>leaveLevel());
 cue(!g.used&&(lab||g.starter!=null||g.L.first||g.L.rocket!=null||g.L.teach!=null));
}
function practice(tier){
 close();busy=false;game=ORE.create(ORE.trial,tier);loadBoard();forgeNote(tier);
}
function labFinish(){
 const t=game.tier;
 sheet(game.used===1?'¡De un solo golpe!':'¡Veta despejada!',`<div class="prize">${tool(t)}</div>
  <p>${one(game.used,'toque')} con el pico de ${ORE.tools[t].toLowerCase()}.</p>
  ${mainButton('nextTool',t<3?'Probar '+ORE.tools[t+1].toLowerCase():'Volver a la madera')}
  ${mainButton('repeat','Elegir otro pico','quiet')}`,()=>practice(t));
 on('#nextTool',()=>practice((t+1)%4));on('#repeat',()=>practice(t));
}
document.addEventListener('keydown',e=>{if(e.key!=='Escape'||dialog.open||lab)return;
 // Evitar que el navegador cierre también el diálogo que se abre al volver.
 e.preventDefault();
 if(shooting)exitShot();else if(hiding)exitHide();else if(mosaic)exitPhoto();else if(Q('.collection,.framed,.plans,.mind'))Q('#back').click();else if(optics)closeGlass();else if(chartGame)exitChart();else if(course)exitCourse();else if(lesson)stopRhythm();else if(ordering)exitOrder();else if(table)exitTable();else if(spelling)exitWord();else if(pairs)exitIron();else if(forest)exitWood();else if(game)leaveLevel()});
document.addEventListener('visibilitychange',refreshSave);
window.addEventListener('pageshow',e=>{if(e.persisted)refreshSave()});
if('serviceWorker' in navigator&&/^https?:/.test(location.protocol))
 navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(()=>{});
/*ENLACES_ANTIGUOS*/if(lab)practice(0);else boot();

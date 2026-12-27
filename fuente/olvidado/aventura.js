// Cada galería deja sus materiales una sola vez. Las visitas posteriores
// conservan la herramienta actual y permiten comparar el número de golpes.
const chapters=[
 {...ORE.trial,title:'La roca del río',lab:false,first:true,sample:8,loot:[1,2]},
 {title:'La entrada',seed:600,colors:3,moves:7,teach:0,loot:[2,3],sum:[4,5],tip:'Junta gemas del mismo color hasta llegar al número.',
  map:['.....','.1...','.....','...1.','.....']},
 {title:'Las dos orillas',seed:146,colors:3,moves:10,loot:[3,3],sum:[4,5,5],tip:'Junta fuerza lejos y acércala a la roca.',
  map:['.....','.1.1.','.....','..1..','.....']},
 {title:'El filón de oro',seed:1107,colors:4,moves:12,loot:[3,4],sum:[5,5,6],tip:'La gema se queda donde tocas. Elige bien el sitio.',
  map:['......','.1..1.','......','......','..1...','......']},
 {title:'Las tres columnas',seed:2137,colors:4,moves:17,loot:[3,5],sum:[5,6,6,7],tip:'Junta el mismo color varias veces.',
  map:['......','.1.1..','......','..1.1.','......','......']},
 {title:'Los cimientos',seed:3065,colors:4,moves:18,loot:[4,7],sum:[6,6,8,8],tip:'Mira qué gemas caerán y prepara el siguiente golpe.',
  map:['......','.1..1.','......','......','.1..1.','......']},
 {...ORE.trial,title:'La roca del río',lab:false,moves:8,loot:[0,12],tip:'¡El pico de piedra golpea el triple!'},
 {title:'La otra orilla',seed:6083,colors:4,moves:8,powers:1,rocket:2,loot:[3,10],
  tip:'Junta 5 gemas para crear un cohete.',
  map:['.2..2.','.2..2.','.2..2.','.2..2.','.2..2.','..22..'],
  layout:['220110','210131','320230','120211','310322','122001']},
 {title:'El guardián',seed:24724,colors:4,moves:7,powers:1,guard:true,loot:[0,20],
  tip:'Cada cohete que lances da 2 jugadas.',
  map:['......','.3333.','3..3.3','3.3..3','.3333.','......'],
  layout:['000002','132210','121023','231111','211130','211111']}
];
const storeName='mb-olvidado-v1';
const workshop=6;
let S=null,lastSave=null,volatile=false;
// Enlaces para revisar un momento concreto sin leer ni modificar el
// guardado del jugador. Nunca aparecen en el recorrido de la campaña.
function previewStart(){
 if(chapterPreview==='principio')return;
 const trial=nightList.find(m=>m.id===chapterPreview);
 if(trial){nightAfter=trial.start();return}
 if(stationPreviews.includes(chapterPreview)){previewNorth();return previewStation()}
 if(forcePreviews.includes(chapterPreview))return previewForce();
 if(planPreviews.includes(chapterPreview))return previewPlan();
 if(shotPreviews.includes(chapterPreview))return previewShot();
 if([...photoPreviews,...orderPreviews].includes(chapterPreview))return previewHelp();
 if(albumPreviews.includes(chapterPreview))return previewPage();
 if(['hierro','oficios','tren','diamante',...moonPreviews,...lakePreviews].includes(chapterPreview))return previewNorth();
 const wins=chapterPreview==='taller'?workshop:chapterPreview==='guardian'?gate:workshop+1;
 S.done=wins;
 for(let i=0;i<wins;i++){
  const [stone,coins]=chapters[i].loot;
  S.stone+=stone;S.coins+=coins;
 }
 if(wins>workshop){
  S.stone-=16;S.coins-=24;S.tier=1;S.restored=true;S.records[workshop]=6;
 }
 if(chapterPreview==='arboleda'||chapterPreview==='guardian'){
  S.coins-=12;S.axe=true;S.paid=true;
 }
 if(chapterPreview==='guardian'){S.bridge=true;S.grove=groves.length}
}
// Las tres paradas para probar «Junta fuerza»: la que enseña, la última del
// taller y una del tren, donde el pico también suma.
const forcePreviews=['fuerza','fuerza6','fuerza29'];
function previewForce(){
 if(chapterPreview==='fuerza29'){
  previewNorth();previewRail();
  Object.assign(S.north,{diamonds:2,tools:railKit(2)});S.done=28;return;
 }
 S.done=chapterPreview==='fuerza'?1:5;
 for(const {loot:[stone,coins]} of chapters.slice(0,S.done)){S.stone+=stone;S.coins+=coins}
}
function boot(){
 if(chapterPreview==='noche')return nightHome();
 let source;
 if(!chapterPreview)try{lastSave=localStorage.getItem(storeName);source=JSON.parse(lastSave)}catch{volatile=true}
 S={version:1,north:null,done:0,coins:0,stone:0,wood:0,bridge:false,restored:false,tier:0,records:{},active:null,
    large:false,sound:true,paid:false,axe:false,song:null,grove:0,cut:[],practice:0};
 if(chapterPreview)previewStart();
 else if(source?.version===1&&Number.isInteger(source.done)&&source.done>=0){
  if(source.done>chapters.length){return incompatible()}
  Object.assign(S,source);
 }else if(lastSave){return incompatible()}
 large=!!S.large;enabled=!!S.sound;
 document.body.classList.toggle('large',large);
 if(S.active){
  const g=MINA.resume(S.active);
  if(canResumeLake(g)||canResumeToday(g)){game=g;loadBoard();if(g.over)finishTurn();return}
  // Una galería a medias de antes de «Junta fuerza» vuelve a empezar.
  if(g&&chapters[g.index]&&g.index<=S.done&&g.tier===S.tier&&!!g.next===!!chapters[g.index].sum){
   game=g;game.L={...game.L,...chapters[g.index]};
   loadBoard();if(g.over)finishTurn();return;
  }
  S.active=null;
 }
 if(S.range!=null&&!S.fuse)return startShot(S.range);
 if(chapterPreview==='album')return albumHome();
 if(hidePreviews.includes(chapterPreview)||S.album?.hide?.open&&canHide())return startHide();
 if(S.album?.open!=null&&discovered(S.album.open))return startPage(S.album.open);
 if(nightAfter){const go=nightAfter;nightAfter=null;return go()}
 home();
}
function incompatible(){
 show('mine',`<div class="notice"><h1>Tu partida sigue guardada</h1>
 <p>Vuelve a abrir la prueba con conexión para cargar la última versión.</p>
 ${mainButton('refresh','Actualizar')}</div>`);
 on('#refresh',()=>location.reload());
}
function writeSave(){
 if(chapterPreview||volatile)return;
 try{
  if(lastSave!==localStorage.getItem(storeName)){location.reload();return}
  const value=JSON.stringify(S);localStorage.setItem(storeName,value);lastSave=value;
 }catch{volatile=true;live('No se puede guardar en este navegador.')}
}
// Al volver a una pestaña antigua se muestra la partida más reciente antes
// de empezar un reto que no se podría guardar.
function refreshSave(){
 if(lab||chapterPreview||volatile||document.hidden)return;
 try{if(lastSave!==localStorage.getItem(storeName))location.reload()}catch{}
}
function preferences(){S.sound=enabled;S.large=large;writeSave()}
function saveTurn(){S.active=MINA.snapshot(game);writeSave()}
function clearTurn(){game=null;S.active=null;writeSave()}
const pickName=()=>S.tier===4?'Pico de acero lunar':S.tier===3?'Pico de diamante':S.north?.tools.forge?'Pico de trueno':'Pico de '+ORE.tools[S.tier].toLowerCase();
const axeName=()=>S.north?.tools.wood?'Hacha gemela':'Hacha de Inés';
function levelIntro(){
 if(game.L.daily)return `<div class="held">En los menos golpes posibles</div>`;
 if(game.L.aimLesson)return '<div class="held">Derriba las cuatro rocas</div>';
 if(game.L.rune!=null)return `<div class="held rune">${icon('cielo-g'+game.L.rune)} ${ORE.gems[game.L.rune]} · Golpe triple</div>`;
 return `<div class="held ${game.L.guard?'mask':''}">${tool(game.tier)}<span>${pickName()}${game.L.sum&&game.boost?' · suma '+game.boost:''}</span></div>`;
}
function mine(i){
 if(i===endMoon&&S.tier<4)return;
 if(i>=firstMoon&&(!S.north?.secret||!S.moon||chapters[i]?.part>S.moon.count))return;
 if(i>=firstRail&&(!S.north?.departed||chapters[i]?.station>(S.north.diamonds||0)))return;
 if(i>=firstLoad&&!S.north||i>=firstForge&&!S.north?.tools.forge)return;
 if(busy||!chapters[i]||i>S.done||i===workshop&&!S.tier||i>workshop&&!S.bridge)return;
 game=ORE.create(chapters[i],S.tier,S.north?.tools);game.index=i;useLucky(i);loadBoard();
}
function leaveLevel(){
 if(busy||dialog.open||!game)return;
 if(sight)return cancelAim(true);
 if(game.demo)return mine(game.index);
 if(!game.used){game=null;home();return}
 const resume=()=>{close();cue()};
 const out=game.L.expedition?'Salir del encargo':'Volver al valle';
 const body=game.L.expedition?'El encargo empezará de nuevo. Conservas lo que ya has ganado.':
  'Al volver empezarás esta galería desde el principio. Conservas tus materiales.';
 sheet('¿'+out+'?',`<p>${body}</p>
 ${mainButton('stay','Seguir jugando')}${mainButton('leave',out,'quiet')}`,resume);
 on('#stay',resume);on('#leave',()=>{clearTurn();home()});
}
function mats(stone,coins,plus=false){
 const show=(symbol,n,word)=>`<span>${icon(symbol)}${plus?'+':''}${n} ${word}</span>`;
 return `<div class="goods">${stone?show('ore',stone,stone===1?'piedra':'piedras'):''}${coins?show('i-coin',coins,'de oro'):''}</div>`;
}
function progress(){
 return `<div class="workbar"><span>Taller</span><meter min="0" max="16" value="${S.stone}"></meter><span>${S.stone} de 16</span></div>`;
}
function replay(i,previous,used){
 sheet('¡Galería despejada!',`<div class="prize">${tool(S.tier)}</div>
  <p>${one(used,'golpe')} con el ${pickName().toLowerCase()}.${previous&&previous!==used?' Tu primera vez, '+one(previous,'golpe')+'.':''}</p>
  ${mainButton('continue','Volver al valle')}${mainButton('retry','Repetir','quiet')}`,home);
 on('#continue',home);on('#retry',()=>mine(i));
}
function retryMine(){
 const {index,L}=game;clearTurn();
 if(L.expedition)goLake(L.serial);else if(wantsLesson(index))offerLesson(index);else mine(index);
}
function missed(){
 if(game.rescue&&!game.helped){
  const {level,mode,playing}=game.rescue;
  return playing?beginHelp(level,mode):askHelp(level,mode);
 }
 if(game.L.guard&&S.tier<2)return suggestIron();
 if(!game.helped)return askHelp();
 const back=()=>{clearTurn();home()};
 sheet('¡Sin jugadas!',`<p>${stillLeft(game)} ${game.L.tip}</p>${mainButton('retry','Volver a intentar')}
 ${mainButton('leave',game.L.expedition?'Salir del encargo':'Volver al valle','quiet')}`,back);
 on('#retry',retryMine);on('#leave',back);
}
function finishTurn(){
 if(!game?.over)return;
 if(game.demo)return lessonOver(game);
 if(game.L.aimLesson)return lessonShot();
 if(game.L.daily)return game.win?todayWon():startToday();
 if(!game.win)return missed();
 if(game.L.expedition){countWin(game.L.serial===lakeIndex());lakeWon();return offerChest()}
 const {index:i,used,L}=game,had=medalOf(i)?.n||0;
 if(i===workshop&&S.stars&&S.tier>=2&&!S.north)return findMine(used);
 if(i===workshop&&S.tier===3&&!S.north?.secret)return findVault(used);
 const stars=earnStars(i,used);
 countWin(i===S.done,stars?.n>had);
 if(i<S.done){
  clearTurn();replay(i,S.records[i],used);showStars(stars);return offerChest();
 }
 const [stone,coins]=L.loot;
 S.stone+=stone;S.coins+=coins;S.done++;S.records[i]=used;
 galleryPrize(i,L,stone,coins,used);
 offerPhoto(mailStops.indexOf(S.done));inviteShot();showStars(stars);offerChest();
}
function galleryPrize(i,L,stone,coins,used){
 if(L.eclipse)return eclipseWon();
 if(L.crystal)return minedMoon(L);
 if(L.rail)return sendFreight(L.station);
 if(L.haul)return loadWon(game);
 if(L.forge)return forgeWon(game);
 clearTurn();
 const ready=S.done===workshop,first=i===0,river=i===workshop,across=i>workshop;
 const label=across?'Ver el valle':ready?'Ir al taller':river?'Ver el camino':first?'Buscar piedra':'Galería '+(S.done+1);
 const next=()=>ready||river||across?home():mine(S.done);
 sheet(L.guard?'¡Guardián vencido!':across?'¡Nueva galería abierta!':first?'¡Tu primera piedra!':ready?'¡Ya tienes todo!':river?'¡Camino abierto!':'¡Galería superada!',
  `${mats(stone,coins,true)}${first?'<p>La roca aún tapa el camino. Repara el taller para conseguir un pico mejor.</p>':
   ready?'<p>Ya puedes reparar el taller.</p>':river?'<p>Has atravesado la roca del río en <strong>'+one(used,'golpe')+'</strong>.</p>':across?'':progress()}
  ${mainButton('continue',label)}${ready||river||across?'':mainButton('valley','Volver al valle','quiet')}`,home);
 on('#continue',next);on('#valley',home);
}
function view(kind){
 return `<div class="land ${kind} ${!S.done?'arrival':S.done<=workshop?'workshop':''}" aria-hidden="true"><div class="landscape ${S.stars?'stars':''} ${S.restored?'lit':''} ${S.bridge?'crossed':''}">
  <div class="tower"></div><div class="mill"></div><div class="span"></div><i class="glow"></i>${kind==='sawmill'?millView():kind==='refuge'?lakeView():kind==='lighthouse'?beamsView():kind==='shipyard'?schooner():''}
 </div>${livingAir(kind)}</div>`;
}
function story(scene){
 const {kind='valley',kicker,title,words='',extra='',action,start,other='',alt}=scene;
 resize.disconnect();
 show(kind,`${header('Mina Brillante')}<div class="tale">
  <div class="vista">${view(kind)}${todayChip()}${planStrip()}</div><section class="page">
  <div class="eyebrow">${kicker}</div>
  <h1>${title}</h1>${words?'<p>'+words+'</p>':''}${extra}
  <div class="actions">${mainButton('start',action)}${other?mainButton('more',other,'quiet'):''}</div>
  ${volatile?'<p class="warn">En este navegador la partida no se guarda.</p>':''}
  </section></div>`);
 if(!S.done)anticipate(matchMedia('(min-aspect-ratio:6/5) and (min-width:500px)').matches?'panorama':'caverna');
 else if(S.done===workshop&&!S.restored)anticipate('ines');
 else if(kind==='smith'&&S.tier)anticipate('camara');
 else if(S.bridge&&S.done===workshop+1)anticipate('guardianes');
 on('#plan',()=>planHome(scene));
 on('#today',()=>{if(!busy)showToday()});
 on('#start',()=>{if(!busy){seePlan();start()}});on('#more',()=>{if(!busy)alt()});live(title);
}
function gallery(){
 let wood=false,island=false,i=S.done-1;
 const seals=S.lake&&lakeRank();
 function choose(){
  const last=island?seals-1:wood?S.grove-1:S.done-1;
  sheet('Volver a jugar',`${S.grove?`<div class="selection">
   ${mainButton('toMine','Mina',!wood&&!island?'primary':'secondary')}${mainButton('toGrove','Arboleda',wood?'primary':'secondary')}
   ${seals?mainButton('lakeGallery','Lago',island?'primary':'secondary'):''}</div>`:''}
  <p class="repeatText">${!island&&!wood&&mejora('estrellas')?pickName():island?'Acero lunar de grado '+seals:(wood?axeName():pickName())+' · Premio recogido'}</p>
  ${island||wood?'':starShelf(i)}
  <div class="pager">
   <button id="prev" class="round" aria-label="Anterior" ${i===0?'disabled':''}>${icon('i-back')}</button>
   <b>${i+1} · ${island?lakes[i%lakes.length]:wood?groveAt(i).name:chapters[i].title}</b>
   <button id="next" class="round" aria-label="Siguiente" ${i===last?'disabled':''}>${icon('i-back')}</button>
  </div>${mainButton('again','Jugar de nuevo')}${!island&&!wood&&mejora('estrellas')&&starMissing(i)>=0?`<div class="pair">${mainButton('lacking','Sin completar','quiet')}${mainButton('cancel','Volver','quiet')}</div>`:mainButton('cancel','Volver','quiet')}`,close);
  if(!island&&!wood)fillShelf(i);
  on('#lacking',()=>{i=starMissing(i);choose()});
  on('#lakeGallery',()=>{wood=false;island=true;i=seals-1;choose()});
  on('#again',()=>island?goLake(sealIndex(i+1)):wood?enterWood(i):mine(i));on('#cancel',close);
  on('#toMine',()=>{island=false;wood=false;i=S.done-1;choose()});on('#toGrove',()=>{island=false;wood=true;i=S.grove-1;choose()});
  on('#prev',()=>{i--;choose()});on('#next',()=>{i++;choose()});
 }
 choose();
}
async function build(){
 if(S.restored||S.done!==workshop||S.stone<16||S.coins<24)return;
 busy=true;S.stone-=16;S.coins-=24;S.restored=true;writeSave();
 await reveal('.mill','lit','¡El taller vuelve a la vida!');
 busy=false;home();
}
async function reveal(sel,cls,text){
 Q('.actions').innerHTML=`<div class="celebrate">${text}</div>`;live(text);
 const el=Q(sel);thud(0);await sleep(210);
 thud(1);(Q('.millWorks')||Q('.landscape')).classList.add(cls);sparks(sel==='.mill'?Q('.glow'):el,['#ffe692','#ffa745','#fff9cd'],40,1.45);
 await sleep(520);chord();await sleep(1070);
}
function takePick(){
 if(!S.restored||S.tier)return;
 S.tier=1;writeSave();forgeNote(1);home();
 sparks(Q('.held .tool'),['#ffe295','#fffcda','#efa647']);
}
function home(){
 game=null;resize.disconnect();
 if(!S.done)return story({kicker:'Capítulo I',title:'El valle olvidado',
  words:'La mina lleva años cerrada. Tienes un pico de madera y un camino por abrir.',
  action:'Entrar en la mina',start:()=>mine(0)});
 if(S.done<workshop)return story({kicker:'El valle olvidado',title:'El viejo taller',
  words:'Consigue piedra y oro para reparar el taller.',extra:mats(S.stone,S.coins)+progress(),
  action:'Jugar la galería '+(S.done+1),start:()=>mine(S.done)});
 if(!S.restored)return story({kicker:'El valle olvidado',title:'El viejo taller',
  words:'Usa lo que has reunido para encender la fragua.',extra:mats(16,24),action:'Reparar el taller',start:build});
 if(!S.tier)return story({kind:'smith',kicker:'Inés · Herrera',title:'¡Gracias por el taller!',
  words:'«Este pico de piedra golpea el triple. Ahora podrás abrir el camino del río».',
  action:'Recoger el pico',start:takePick});
 if(S.done===workshop)return story({kicker:'El taller reconstruido',title:'La roca del río',
  words:'Vuelve a la primera roca y prueba tu nuevo pico.',extra:`<div class="held">${tool(1)} Pico de piedra</div>`,
  action:'Abrir el camino',start:()=>mine(workshop)});
 onward();
}
function onward(){
 const more={other:S.grove?'Volver a jugar':'Volver a la mina',alt:gallery};
 if(!S.axe)return story({...more,kind:'smith',kicker:'Inés · Primera clase',title:'Forja tu hacha',
  words:S.paid?'Ya has pagado la clase. Repite los golpes de Inés para terminar el hacha.':
   '«Para arreglar el puente necesitas madera. Te enseñaré a hacer un hacha».',
  action:S.paid?'Continuar la clase':'Aprender por 12 de oro',start:payClass});
 if(S.grove===0)return story({...more,kind:'grove',kicker:'Capítulo II',title:'La arboleda',
  words:'Ya tienes tu hacha. Corta el primer tronco para hacer una viga.',
  action:'Cortar el primer tronco',start:()=>enterWood()});
 moreGrove(more);
}
function moreGrove(more){
 if(S.grove<groves.length)return story({...more,kind:'grove',kicker:'La arboleda',
  title:groves[S.grove].name,extra:beams(),action:'Seguir cortando',start:()=>enterWood()});
 if(!S.bridge)return story({kicker:'La arboleda',title:'El viejo puente',extra:beams(),action:'Reparar el puente',start:cross});
 if(S.done===workshop+1)return story({...more,kicker:'El puente reparado',title:'La otra orilla',
  words:'En la nueva galería puedes fabricar cohetes con grupos de cinco gemas.',
  action:'Cruzar el puente',start:()=>mine(S.done)});
 beyond(more);
}

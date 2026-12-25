// La mina ocupa la portada. Las visitas voluntarias parten del mismo menú.
function moreSheet(){
 const a=course();
 const links=[
  ['viaje','Mapa','nav-viaje',()=>travel(),a.won],
  ['mind','Mente','s-brain',mindRoom,a.mind||sample],
  ['tree','Mejoras','em-raiz',()=>upgradeRoom(),a.tree||sample],
  ['shop','Tienda','s-coin',()=>shop(),a.tree||sample],
  ['valley','Valle','nav-valley',openValley,a.valley&&!sample,'goValley'],
  ['train','Tren','rail-icon',()=>openRail(),a.train&&!sample],
  ['events','Eventos','s-cal',seasonRoom,a.events||sample],
  ['altar','Renacer','s-alma',visitAltar,a.won>=30,'mAltar'],
  ['stats','Progreso','s-trofeo',stats,a.won,'mStats'],
  ['help','Cómo jugar','s-lamp',helpLevels,!a.tree,'mWhy'],
  ['opts','Ajustes','gear',opts,true,'mOpts']
 ].filter(entry=>entry[4]);
 const tile=([key,label,icon])=>{
  const draw=icon==='gear'?`<svg viewBox="0 0 24 24" class="routeIcon" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/><g fill="var(--card)"><circle cx="8" cy="6" r="2.5"/><circle cx="16" cy="12" r="2.5"/><circle cx="9" cy="18" r="2.5"/></g></svg>`:icon.startsWith('nav-')?routeIcon(icon.slice(4)):U(icon);
  const mark=key==='tree'&&nextTalent()?attention():'';
  return `${draw}<span>${label}</span>${mark}`;
 };
 sheet(`<section class="baseRoom oneMenu">
  <div class="baseTop">${levelsBack()}<h2>Menú</h2></div>
  <nav class="menuGrid" aria-label="Actividades">${links.map(link=>{
   const [key,,,,,id]=link;
   const attr=`data-n="${key}" ${id?'id="'+id+'"':''}`;
   return key==='valley'?`<a ${attr} href="${Journey.link('valle.html')}">${tile(link)}</a>`:
     `<button type="button" ${attr}>${tile(link)}</button>`;
  }).join('')}</nav>
  ${Journey.preview?'<a id="trialExit" class="roadLink" href="index.html">Salir de la prueba</a>':window.MINA_HOME?`<a id="openAdventure" class="roadLink" href="${window.MINA_HOME}">El valle olvidado</a>`:`<small>Mina Brillante · ${APPV}</small>`}
 </section>`);
 $('#x').onclick=closeSheet;
 for(const [key,,,open] of links)$(`.menuGrid [data-n="${key}"]`).onclick=e=>{
  if(e.currentTarget.tagName==='A'&&(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey))return;
  e.preventDefault();open();
 };
}

// Solo se propone una actividad al avanzar. Repetir un nivel o abrir el menú
// no da premios, no consume turnos de la rotación ni cobra nada.
function roadOffer(k){
 const a=course(),first=!DEP()&&!S.rb&&st(k).w===1,round=S.roadWins;
 const power=first&&Journey.powerSteps.find(p=>p.at===k);
 if(power){
  const text=power.text,cta='Probar '+article(power.id);
  return {id:power.id,icon:power.icon,title:'Nuevo poder · '+power.title,text,cta};
 }
 const improve=()=>{
  const t=a.tree&&nextTalent();
  if(!t)return;
  const bonus=t.id==='tiempo'?'Un movimiento más en cada nivel.':t.id==='forja'?'Tus poderes hacen más daño al guardián.':t.desc;
  return {id:'tree',icon:t.icon,title:t.id==='tiempo'?'Tiempo extra':'Mejora · '+t.name,text:bonus,
   balance:U('em-raiz')+'Tienes '+fmt(S.pe)+(k===3?' puntos (PE)':' PE'),cta:k===3?'Aprender por '+t.cost+' puntos':'Aprender por '+t.cost+' PE',action:play=>{
   if(!Talents.applyPlan(S,{steps:[t],cost:t.cost}))return play();
   setMax();regen();save();hud();
   roadSuccess(t.icon,'¡Mejora aprendida!',play);
  }};
 };
 const memory=()=>({id:'mind',icon:'s-pico',title:'Gana un pico',text:k===2?'Te ayudará a romper las rocas del nivel 3.':'Encuentra 3 parejas para romper una roca.',cta:'Jugar a Parejas',action:play=>{
  roadPairs(1,play,()=>{giveItem('pico',1);save();return ()=>roadSuccess('s-pico','¡Pico conseguido!',play)});
 }});
 // Solo se propone la primera mascota. No se sustituye una ya adquirida.
 const companion=()=>{
  const pet=PETS.topo;
  if(a.won<17||S.pet||Object.values(S.pets).some(Boolean)||S.coins<pet.p)return;
  return {id:'pet',icon:pet.ic,title:pet.n,balance:roadCoins(),text:'Al empezar cada nivel rompe hasta dos obstáculos.',cta:'Adoptar por '+pet.p+' monedas',action:play=>{
   if(S.pet||S.pets.topo||S.coins<pet.p)return play();
   S.coins-=pet.p;S.pets.topo=1;S.pet='topo';
   save();hud();roadSuccess(pet.ic,'¡El topo te acompaña!',play);
  }};
 };
 const event=()=>{
  if(!a.events)return;
  const {step,w,prize,map}=Seasons.visit(S);
  if(!prize)return;
  return {id:'events',icon:prizeIcon(prize.item),title:map.name,text:'Gana '+article(prize.item)+' sin gastar vidas.',cta:'Probar el evento',action:play=>{
   if(w!==Seasons.week()||step!==Seasons.visit(S).step)return play();
   backToMap();startLevel('e',[],false);
  }};
 };
 if(first&&k===2)return memory();
 if(first&&k===3)return improve();
 if(first&&k===5)return roadValley();
 if(first&&k===7)return roadTrain();
 if(first&&k===12)return event();
 if(first&&k===Descent.need&&canRebirth())return {
  id:'altar',icon:'s-alma',title:'Ya puedes renacer',text:'Cuando te atasques, baja a otra mina y vuelve con más fuerza.',
  cta:'Ver cómo funciona',action:play=>{backToMap();altar(play)}
 };
 if(k%10===9&&a.tree){
  // El propio guardián ofrece su plan si aún hay que romper el escudo.
  if(shieldInfo(S.lvl))return;
  return improve();
 }
 // También se lo enseñamos a quien ya llevaba muchos niveles al actualizar.
 // Después de la introducción dejamos varias victorias seguidas sin paradas.
 if(a.tree&&round===1)return (!S.talents.length&&improve())||roadValley()||roadTrain()||improve()||event()||memory();
 if(!a.tree||first&&k<13||round%4!==1||k%10===8||k%10===0)return;
 const activities=[roadTrain,improve,roadValley,roadTrain,()=>companion()||event(),improve];
 const start=Math.floor(round/4)%activities.length;
 for(let i=0;i<activities.length;i++){
  const offer=activities[(i+start)%activities.length]();
  if(offer)return offer;
 }
}
function roadSuccess(icon,text,next,art=""){
 winS();
 sheet(`<section class="roadSuccess" role="status">${art||U(icon)}<h2>${text}</h2><button class="roadPlay" id="roadNext">Seguir al nivel ${S.lvl}</button></section>`);
 $('#roadNext').onclick=next;
}

// Una sola ronda de bienvenida. No sube el nivel de los retos de rescate,
// que siempre piden el ejercicio entero.
function roadPairs(d,play,success){
 sheet(`<section class="roadGame">
   <div class="plhead"><h2>Parejas</h2><button class="x" id="x">Saltar</button></div>
   <div class="stage" data-game-id="parejas" id="stage"></div>
   <div class="fb" id="fb" aria-live="polite"></div></section>`);
 $('#x').onclick=play;
 const stage=$('#stage');
 parejas(stage,d,ok=>{
  if(!stage.isConnected)return;
  if(ok){
   $('#x').disabled=true;
   $('#fb').textContent='¡Muy bien!';
   const show=success();
   setTimeout(()=>{if(stage.isConnected)show()},950);
  }else{
   setTimeout(()=>{if(stage.isConnected)verdict({title:'Esta vez no',text:'Esas dos eran distintas. Puedes intentarlo las veces que quieras.',
    buttons:[['againPairs','Probar otra vez',()=>roadPairs(d,play,success)],['skipPairs','Saltar',play]]})},900);
  }
 });
}

// El valle tiene su propio saldo de materiales. Se vuelve a leer al construir
// para respetar una partida abierta en otra pestaña y los tableros a medias.
function valleyProject(){
 if(sample||!course().valley)return;
 try{
  const raw=JSON.parse(Journey.storage().getItem(Journey.valleyKey));
  const land=Valley.restore(raw);
  if(raw&&(raw.version!==1||!['dug','won','built','help','skies'].every(k=>Array.isArray(raw[k]))||
   ['dug','won','built','skies'].some(k=>raw[k].some(i=>!land[k].includes(i)))))return;
  const site=Valley.sites.find(q=>!land.built.includes(q.id));
  if(!site||course().won<[5,13,21][site.id])return;
  const {id,spot,price}=site,ready=land.won.includes(id);
  if(id)Valley.dig(land,id===1?1:3);
  Valley.dig(land,spot);
  // Los rubíes de la primera misión ya cumplen el encargo del puente.
  if(!ready&&!Valley.win(land,id))return;
  if(land.coins<price)return;
  return {site,land,raw,ready:ready||id===0};
 }catch(e){return}
}
function roadValley(){
 const project=valleyProject();
 if(!project)return;
 const {site:{id,short,price},ready}=project,icon=['s-pico','s-boot','s-star'][id];
 const text=['Un pico gratis en cada nivel con rocas.','Un movimiento más en niveles con oro.','Una estrella gratis contra cada guardián.'][id];
 const pay='Construir · '+price+' materiales';
 // Cobrar solo al construir. El encargo resuelto se guarda aunque la persona
 // prefiera seguir jugando o cierre la pestaña durante la celebración.
 function storeProject(play,build){
  const fresh=valleyProject();
  if(!fresh||fresh.site.id!==id||build&&!Valley.build(fresh.land,id)){play();return false}
  const data={...fresh.raw,...fresh.land};
  if(data.rounds)delete data.rounds[id];
  if(data.playing===id)data.playing=null;
  try{Journey.storage().setItem(Journey.valleyKey,JSON.stringify(data))}
  catch(e){
   sheet(`<h2>No se pudo guardar</h2><p class="center">Conservas tus materiales.</p><button class="roadPlay" id="ok">Seguir jugando</button>`);
   $('#ok').onclick=play;return;
  }
  villageState=Journey.village(data);
  return fresh.land;
 }
 function build(play){
  const land=storeProject(play,true);
  if(!land)return;
  const layers=land.built.map(i=>`<i class="${land.built.length===3&&i===id?'allUp':'layer'+i} ${i===id?'lightUp':''}"></i>`).join('');
  const picture=`<div class="roadVillage" aria-hidden="true"><div class="layers">${layers}</div></div>`;
  roadSuccess(icon,['¡Puente reparado!','¡Molino en marcha!','¡Cúpula abierta!'][id],play,picture);
 }
 return {id:'valley',icon,title:short+' del valle',text,
  pictures:['fuente/valle/arte/ruina.webp','fuente/valle/arte/valle.webp'],
  balance:ready?U('s-r3')+project.land.coins+' materiales disponibles':'',cta:ready?pay:id===1?'Llevar agua al molino':'Buscar 4 parejas',action:play=>{
  if(ready)return build(play);
  const completed=()=>{
   const land=storeProject(play,false);
   return ()=>{
    if(!land)return;
    sheet(`<section class="baseRoom"><h2>¡Lo has conseguido!</h2>
    <div class="starterPerk">${U(icon)}<h3>${short}</h3><p>${text}</p></div>
    <p>Tienes ${land.coins} materiales.</p>
    <button id="buildSite" class="roadPlay">${pay}</button><button id="x" class="roadLink">Seguir al nivel ${S.lvl}</button></section>`);
    $('#buildSite').onclick=()=>build(play);$('#x').onclick=play;
   };
  };
  if(id===1)roadWater(play,completed);
  else roadPairs(3,play,completed);
 }};
}
function roadWater(play,completed){
 const b=Rooms.water(2);
 sheet(`<section class="roadGame roadWater">
   <div><div class="plhead"><h2>El molino</h2><button class="x" id="x">Saltar</button></div>
    <p>Gira los tubos con flechas para que llegue el agua a todos.</p>
    <p id="waterCount" role="status"></p></div>
   <div class="roomFrame"><div id="roomBoard" style="--cols:3;--rows:3"></div></div></section>`);
 $('#x').onclick=play;
 const board=$('#roomBoard');
 const draw=()=>{
  const wet=Rooms.flood(b),done=wet.size===9;
  board.innerHTML=drawWater(b,wet);
  $('#waterCount').textContent=done?'¡Agua en el molino!':wet.size+' de 9 con agua';
  if(done){
   board.inert=true;$('#x').disabled=true;winS();
   const show=completed();
   setTimeout(()=>{if(board.isConnected)show()},1350);
  }
 };
 board.onclick=e=>{
  const button=e.target.closest('[data-pos]');
  if(!button||!Rooms.rotate(b,+button.dataset.pos))return;
  tone(460,.08);draw();
 };
 draw();
}

const roadCoins=()=>U('s-coin')+'Tienes '+fmt(S.coins)+' monedas';
function roadTrain(){
 if(!course().train||sample)return;
 const {q,id,workReady,mind,win,gold}=Rail.status(S);
 if(q.delivery||win||gold)return;
 if(mind){
  const games=['ruta','cambio','parejas','mem'],game=games[(id+2)%games.length];
  const after=play=>{
   // Al ganar la última señal se puede usar al instante. Si se ha saltado
   // el reto o aún falta otra señal se vuelve directamente a los niveles.
   const piece=roadTrain();
   if(piece?.id!=='train')return play();
   sheet(`<section class="baseRoom">
    <h2>¡Señal conseguida!</h2>
    <div class="roadPay">${piece.balance}</div>
    ${roadCard(piece)}
    <button class="roadPlay" id="finishPart">${piece.cta}</button>
    <button class="roadLink" id="x">Seguir al nivel ${S.lvl}</button>
   </section>`);
   $('#finishPart').onclick=()=>piece.action(play);
   $('#x').onclick=play;
  };
  return {id:'signal',icon:'rail-icon',title:'Ayuda al tren',
   text:'Gana una señal para montar la siguiente pieza.',cta:'Jugar · '+GAMES[game].n,action:play=>{
    exercise('una señal',()=>{},()=>after(play),false,game,'road');
   }};
 }
 if(!workReady)return;
 const zone=Rail.zones[q.z];
 const text=q.puzzle?zone.gift:'Al terminar, '+zone.gift[0].toLowerCase()+zone.gift.slice(1);
 const panorama=['cobre','jardin','aurora'][Math.floor(q.z/2)];
 return {id:'train',icon:'rail-icon',balance:roadCoins(),title:q.puzzle?'Última vía · '+zone.small:'Tren · pieza '+(q.part+1)+' de 4',
  pictures:['fuente/tren/arte/'+panorama+'.webp'],text,cta:q.puzzle?'Unir las vías':'Montar por '+q.price+' monedas',action:play=>{
   const complete=n=>{
    if(n===id&&Rail.complete(S,id)){
     save();hud();
     roadSuccess(q.puzzle?zone.icon:'rail-icon',q.puzzle?'¡Estación completa!':q.label+' · '+(q.part+1)+' de 4',play,railArt(q.z,{arriving:true}));
    }else play();
   };
   if(q.puzzle)openSwitchboard({play,complete});
   else complete(id);
  }};
}

// Se reutiliza en listas cortas que antes quedaban fuera de pantalla.
function flipBar(page,total,title){
 if(total<=1)return '';
 return `<nav class="flipBar" aria-label="Cambiar página">
  <button data-page="${page-1}" ${page<=0?'disabled':''} aria-label="Anterior">‹</button>
  <b aria-live="polite">${title||page+1+' / '+total}</b>
  <button data-page="${page+1}" ${page+1>=total?'disabled':''} aria-label="Siguiente">›</button>
 </nav>`;
}
function bindFlip(draw){
 document.querySelectorAll('.flipBar button').forEach(button=>button.onclick=()=>draw(+button.dataset.page));
}

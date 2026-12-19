// La mina es el punto de partida. Las otras actividades se presentan de una en una.
let villageState={started:false,built:[]};
const course=()=>Journey.progress(S,villageState);
const routeIcon=id=>`<svg class="routeIcon" viewBox="0 0 32 32" aria-hidden="true"><use href="#nav-${id}"/></svg>`;
const levelsBack=()=>`<button id="x" class="homeBack" aria-label="Volver a los niveles">‹ Niveles</button>`;
const actionText=k=>'Jugar el nivel '+k;
function launchCampaign(k=S.lvl){
 if(busy||!$('#play').hidden||k>S.lvl||k<1)return;
 regen();
 if(S.lives<=0)return noLives(()=>launchCampaign(k));
 // Para un guardián nuevo se explica su ataque antes de gastar una vida.
 const L=LV(k),newRule=(L.mech||[]).some(id=>MTIP[id]&&!S.seenM[id]);
 if(L.bossHp||newRule&&k>4)return preLevel(k);
 const boosters=missionBoosters(k,L);
 closeSheet();
 startLevel(k,boosters,false);
}
function homeGoals(k,L){
 if(L.bossHp)return `${U('s-boss')}<span>Vence al ${GUARDS[passOpts(k).guardian||0].name}</span>`;
 if(k===1&&!S.rb)return `${U('s-g0')}<span>Toca grupos de rubíes</span>`;
 if(k===2&&!S.rb)return `<span class="roadChip">${U('s-g1')}10 azules</span><span class="roadChip">${U('s-g2')}10 verdes</span>`;
 if(k===3&&!S.rb)return `${U('s-r3')}<span>Rompe las 7 rocas</span>`;
 if(k===4&&!S.rb)return `${U('s-n')}<span>Baja el oro hasta el fondo</span>`;
 const goal={g:{...L.goals.gems},r:L.map.join('').replace(/[^123]/g,'').length,n:L.goals.gold||0};
 return `<span class="goalName">Objetivo</span>${goalChips(goal,L).map(([id,n])=>`<span class="roadChip">${U(id)}${n}</span>`).join('')}`;
}
function roadStops(k,mine){
 const start=Math.max(mine.a,Math.min(mine.b-4,k-2));
 const heights=[54,68,49,34,53];
 const points=heights.map((y,i)=>[11+i*19.5,y]);
 const path=end=>points.slice(0,end+1).map(([x,y],i)=>{
  if(!i)return 'M'+x+' '+y;
  const [px,py]=points[i-1];
  return 'C'+(px+9)+' '+py+' '+(x-9)+' '+y+' '+x+' '+y;
 }).join(' ');
 return `<div class="roadStops" role="group" aria-label="Niveles ${start} a ${start+4}">
 <svg class="roadTrack" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
   <path class="roadBase" d="${path(4)}"/><path class="roadThread" d="${path(4)}"/>
   <path class="roadTaken" d="${path(k-start)}"/>
 </svg>${points.map(([x,y],i)=>{
  const n=start+i,isCurrent=n===k,stars=S.stars[n]||0,locked=n>k;
  const level=LV(n),boss=level.bossHp;
  return `<button type="button" class="roadNode node ${isCurrent?'cur':locked?'future':'passed'} ${boss?'sentinel':''}" data-l="${n}" style="left:${x}%;top:${y}%" ${locked?'disabled':''} ${isCurrent?'aria-current="step"':''} aria-label="${locked?'Bloqueado. ':isCurrent?'Jugar ':'Repetir '}Nivel ${n}${boss?', guardián':''}">
   <span class="roadCoin" data-length="${String(n).length}">${n}</span>
   ${isCurrent?'<span class="roadPointer" aria-hidden="true"></span>':locked?`<i>${U(boss?'s-boss':'s-lock')}</i>`:`<span class="roadStars" aria-hidden="true">${'★'.repeat(stars||1)}</span>`}
  </button>`;
 }).join('')}</div>`;
}
function drawMap(){
 villageState=sample?{built:[],started:false}:Journey.village();
 const a=course(),k=S.lvl,L=LV(k),mine=mineList().find(m=>m.a<=k&&m.b>=k),first=a.won===0;
 const chapter=Math.floor((k-1)/10),scene=chapter<3&&!DEP()?chapter:(chapter+DEP())%3;
 const showPrep=availablePowers().some(id=>S.bo[id]>0);
 const hasShield=!!shieldInfo(k);
 const title=Journey.preview?'Partida de prueba':DEP()?'Profundidad '+DEP():'Mina Brillante';
 const fresh=first&&!sample&&!a.mind&&!a.train&&!a.tree&&!a.events;
 document.body.classList.toggle('firstTrip',fresh);
 $('#mines').innerHTML=`<section class="roadHome ${fresh?'newTrip':''}">
  <div class="roadPainting">
    <div class="mineView mineView${scene}" role="img" aria-label="${mine.n}"></div>
    <div class="roadHeading">
     <div class="roadKicker">${U(styles[S.style].ic)}${title}</div>
     <h1>${mine.n}</h1>
    </div>
    ${roadStops(k,mine)}
  </div>
  <div class="roadMission">
   <div class="roadTag"><span>${fresh?'Tu primera partida':DEP()?'Galería '+(chapter+1):'Niveles '+mine.a+' – '+mine.b}</span></div>
   <div class="roadGoal" role="group" aria-label="Objetivo del nivel ${k}. ${esc(goalText(L))}">${homeGoals(k,L)}</div>
   <button id="playCurrent" class="roadPlay">${hasShield?`Preparar el nivel ${k}`:actionText(k)}<span aria-hidden="true">›</span></button>
   ${showPrep&&!hasShield&&!L.bossHp?`<div class="roadChoices"><button id="prepare">${U(BOO[availablePowers().find(id=>S.bo[id]>0)].s)}Usar poderes</button></div>`:''}
  </div>
 </section>`;
 $('#coinPill').disabled=!a.tree&&!sample;
 $('#coinPill').setAttribute('aria-label',(a.tree||sample?'Tienda. ':'')+fmt(S.coins)+' monedas');
 $('#playCurrent').onclick=()=>launchCampaign();
 if($('#prepare'))$('#prepare').onclick=()=>preLevel(k);
 newDay();hud();
}
function scrollCur(){window.scrollTo({top:0,behavior:'instant'})}
$('#homeMenu').onclick=moreSheet;
async function openValley(){
 // Con el trabajador antiguo activo la actualización puede estar aún a medias.
 if(!navigator.onLine&&location.protocol!=='file:'&&navigator.serviceWorker?.controller){
  let ready=false;
  try{ready=!!(await caches.match('valle.html',{cacheName:'mina-'+APPV}))}catch(e){}
  if(!ready){
   sheet(`<section class="baseRoom"><h2>Falta descargar el valle</h2>
    <p>Vuelve a abrir el juego con conexión para guardar el nuevo valle. Ahora puedes seguir jugando a tus niveles.</p>
    <button id="x" class="roadPlay">Volver a los niveles</button></section>`);
   $('#x').onclick=closeSheet;
   return;
  }
 }
 location.assign(Journey.link('valle.html'));
}
function roadCard(gift){
 return `<div class="winGift" data-unlock="${gift.id}">
  ${U(gift.icon)}<div><h3>${gift.title}</h3><p>${gift.text}</p></div>
 </div>`;
}
function homeVictory({k,stars,evTxt,base,rush,newSt,firstGold}){
 const campaign=typeof k==='number',points=newSt+(firstGold?2:0);
 const title=campaign?'Nivel '+k+' superado':lvTitle(k)+' · Victoria';
 const gift=campaign&&cur.advanced?roadOffer(k):null;
 const optional=!!gift?.action;
 // Dar tiempo a que se cargue el paisaje mientras se lee la propuesta.
 for(const url of gift?.pictures||[])new Image().src=url;
 // Cuando hay un precio importa lo que se puede gastar, no solo el último premio.
 const balance=gift?.balance||`${U('s-coin')}+${fmt(base+rush)} monedas${course().tree&&points?`<span>+${points} PE</span>`:''}`;
 const play=()=>{backToMap();launchCampaign()};
 sheet(`<section class="victory simpleWin">
  <div class="victoryHero ${cur.L.bossHp?'bossWin guard'+G.guardian:''}">
   <button id="continueMap" class="homeBack" aria-label="Volver al inicio">‹ Inicio</button>
   <div class="victoryStars" aria-label="${stars} de 3 estrellas">${[1,2,3].map(i=>`<i class="${i<=stars?'earned':''}">${U('s-st')}</i>`).join('')}</div>
   <h2>${title}</h2>
  </div>
  <div class="winActions">
   <div class="roadPay">${balance}</div>
   ${evTxt?`<p class="roadNote">${evTxt}</p>`:''}
   ${gift?roadCard(gift):''}
   ${optional?`<button class="roadPlay" id="discover">${gift.cta}</button>`:''}
   <button class="${optional?'roadLink':'roadPlay'}" id="nextLevel">${optional?'Seguir al nivel '+S.lvl:gift?.cta||actionText(S.lvl)}${optional?'':'<span aria-hidden="true">›</span>'}</button>
  </div>
 </section>`);
 $('#continueMap').onclick=backToMap;
 $('#nextLevel').onclick=play;
 if(optional)$('#discover').onclick=e=>{
  if(!e.currentTarget.isConnected||e.currentTarget.disabled)return;
  e.currentTarget.disabled=true;
  gift.action(play);
 };
}
// Un aviso solo si alcanza el saldo para una mejora real. Consultarlo nunca cobra.
function nextTalent(k=S.lvl){
 const limit=S.pe,level=LV(k),owned=new Set(S.talents),route=Talents.paths(owned);
 const picks=['tiempo'];
 if(level.bossHp)picks.unshift('forja','tiempo','mina-pico1','rumbo','mina-botas1','cantera-0-0');
 else if(chosenTalent())picks.unshift(chosenTalent().id);
 if(level.goals.rocks)picks.push('cantera','mina-pico1');
 if(availablePowers().length)picks.push('forja','rumbo');
 if(powerOpen('bomb'))picks.push('molde');
 picks.push('prisma','cantera','mina-botas1','ingenio','fortuna','mina-guante1','mina-oro1','aire','espejo');
 const ready=step=>step&&!owned.has(step.id)&&step.cost<=limit;
 for(const id of picks){
  const step=route(id).list[0];
  if(ready(step))return step;
 }
 return Talents.nodes.find(n=>n!==Talents.core&&ready(n)&&n.near.some(id=>id==='raiz'||owned.has(id)));
}
const attention=()=>'<i class="canLearn" aria-hidden="true"></i>';
function upgradeRoom(back=null,k=S.lvl){
 const t=nextTalent(k);
 sheet(`<section class="baseRoom onePerk">
  <div class="baseTop"><button id="x" class="homeBack">‹ ${back?'Nivel '+k:'Inicio'}</button><h2>Mejoras</h2></div>
  <div class="baseBank">${U('em-raiz')}${fmt(S.pe)} PE disponibles</div>
  ${t?`<div class="starterPerk" data-pick="${t.id}">
   ${U(t.icon)}<h3>${t.name}</h3><p>${t.desc}</p>
   <button id="starterBuy" class="roadPlay">Aprender por ${t.cost} PE</button></div>`:`<p>${S.talents.length===Talents.nodes.length-1?'¡Árbol completo!':'Gana PE con estrellas y ejercicios.'}</p>`}
  <button class="roadSecondary" id="toTree">Ver árbol completo</button>
 </section>`);
 $('#x').onclick=back||closeSheet;
 $('#toTree').onclick=()=>constellation(undefined,back);
 if(t)$('#starterBuy').onclick=()=>{
  if(!Talents.applyPlan(S,{steps:[t],cost:t.cost}))return;
  setMax();regen();save();hud();
  if(back)return roadSuccess(t.icon,'¡Mejora activa!',back);
  winS();
  sheet(`<section class="baseRoom onePerk">
    <div class="baseTop">${levelsBack()}<h2>¡Mejora activa!</h2></div>
    <div class="starterPerk">${U(t.icon)}<h3>${t.name}</h3><p>${t.desc}</p></div>
    <button class="roadPlay" id="perkPlay">${actionText(S.lvl)}</button>
    <button class="roadLink" id="againPerk">${nextTalent(k)?attention():''}Más mejoras · ${fmt(S.pe)} PE</button></section>`);
  $('#x').onclick=closeSheet;$('#perkPlay').onclick=()=>launchCampaign();$('#againPerk').onclick=()=>upgradeRoom();
 };
}
function mindRoom(){training()}
function miniRoom(){
 sheet(`<section class="baseRoom otherRoom"><div class="baseTop">${levelsBack()}<h2>Más juegos</h2></div>
   <button class="roadSecondary" id="dailyLink">Cofre del día · ${S.chest===today()?'abierto':Math.min(3,S.exDone)+'/3'}</button>
   ${gamesGallery()}<button class="roadLink" id="backMind">Volver a Mente</button></section>`);
 $('#x').onclick=closeSheet;$('#backMind').onclick=mindRoom;
 $('#dailyLink').onclick=dailyPrize;
 $('#evMo').onclick=mosaic;$('#evWater').onclick=()=>room('agua');$('#evSky').onclick=()=>room('astro');
}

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
 const gifts=missionGifts(k,L,passOpts(k));
 closeSheet();
 startLevel(k,gifts.boosters,false);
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
 const showPrep=availablePowers().length>0;
 const hasShield=!!shieldInfo(k);
 const stuck=attemptsHere(k)>=2;
 const reborn=canRebirth(),newDepth=S.rb&&DEP()===S.rb&&k===1;
 const offer=reborn&&(stuck||k%10===1||k%10===0)||newDepth;
 const soulLabel=newDepth?'Mejoras de almas':stuck?'¿Atascado? Renacer':'Renacer · +'+soulText(Descent.souls(k-1));
 const title=Journey.preview?'Partida de prueba':DEP()?'Profundidad '+DEP():'Mina Brillante';
 const ability=passOpts(k);
 const gift=ability.village?.pick?'Pico del puente':ability.village?.turn?'Movimiento del molino':ability.village?.star?BOO[bestPrize()].n+' de la cúpula':'';
 const fresh=first&&!sample&&!a.mind&&!a.train&&!a.tree&&!a.events;
 document.body.classList.toggle('firstTrip',fresh);
 document.body.classList.toggle('hasStops',a.mind||a.tree||a.valley||a.events||!!sample);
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
   ${fresh?'<p class="roadNote">Te enseñamos a jugar paso a paso.</p>':''}
   ${!fresh?`<div class="roadChoices">
    ${hasShield?`<button id="prepare">${U('em-raiz')}Ver mejoras</button>`:showPrep?`<button id="prepare">${U(BOO[bestPrize()].s)}Elegir poderes</button>`:''}
    <button data-n="viaje">${routeIcon('viaje')}Ver mapa</button>
   </div>`:''}
   ${offer?`<button class="roadLink soulLink" id="homeAltar">${U('s-alma')}${soulLabel}</button>`:
     DEP()<S.rb?`<p class="roadPerk">Tus golpes y gemas valen ${ability.echo===2?'el doble':'un '+Math.round(100*(ability.echo-1))+' % más'}.</p>`:
     gift?`<p class="roadPerk">${gift} incluido en este nivel</p>`:powerOpen('dyn')&&learningLevel(k)!==5&&S.streak>=(has('racha')?2:3)?`<p class="roadPerk">Racha de ${S.streak} · Cohete de regalo</p>`:''}
  </div>
 </section>`;
 $('#coinPill').disabled=!a.tree&&!sample;
 $('#coinPill').setAttribute('aria-label',(a.tree||sample?'Tienda. ':'')+fmt(S.coins)+' monedas');
 $('#playCurrent').onclick=()=>launchCampaign();
 if($('#prepare'))$('#prepare').onclick=()=>hasShield?upgradeRoom(()=>preLevel(k),k):preLevel(k);
 if($('#homeAltar'))$('#homeAltar').onclick=()=>altar();
 nav();hud();
}
function nav(){
 newDay();
 const a=course();
 const list=[['levels','Niveles',true],['mind','Mente',a.mind||sample],['tree','Mejoras',a.tree||sample],
   ['valley','Valle',a.valley&&!sample],['events','Eventos',a.events||sample]];
 $('#nav').innerHTML=list.filter(([,label,active])=>active).map(([id,label])=>{
  const can=id==='tree'&&!!nextTalent();
  const text=(can?attention():'')+routeIcon(id==='events'?'chest':id)+`<span>${label}</span>`;
  return id==='valley'?`<a class="nb" id="goValley" href="${Journey.link('valle.html')}" data-n="valley">${text}</a>`:
    `<button type="button" class="nb" data-n="${id}" ${can?'aria-label="Mejoras disponibles. '+S.pe+' puntos de esfuerzo"':''} ${id==='levels'?'aria-current="page"':''}>${text}</button>`;
 }).join('');
}
function scrollCur(){window.scrollTo({top:0,behavior:'instant'})}
function visitFeature(name){
 if(name==='valley')return openValley();
 if(name==='levels'){closeSheet();scrollCur();return}
 if(name==='train'){openRail();return}
 if(name==='tree')return upgradeRoom();
 if(name==='mind')return mindRoom();
 if(name==='events')return seasonRoom();
 if(name==='viaje')return travel();
 if(name==='more')return moreSheet();
}
document.addEventListener('click',e=>{
 const item=e.target.closest('#nav [data-n],.roadChoices [data-n],#homeMenu');
 if(!item||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
 if(item.tagName==='A')e.preventDefault();
 visitFeature(item.dataset.n);
});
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
function noticeFor(k){
 if(sample||DEP()||S.rb||k!==S.lvl-1||st(k).w!==1)return null;
 return Journey.powerSteps.find(entry=>entry.at===k)||Journey.milestones.find(entry=>entry.at===k);
}
function discoveryCard(entry){
 if(BOO[entry.id])return `<div class="roadDiscovery foundPower" data-unlock="${entry.id}">${U(entry.icon)}<span><b>Nuevo poder · ${entry.title}</b><small>${entry.text}</small></span></div>`;
 return `<button class="roadDiscovery" id="discover" data-unlock="${entry.id}">
  ${U(entry.icon)}<span><b>Nuevo · ${entry.title}</b><small>${entry.text}</small></span><i aria-hidden="true">›</i>
 </button>`;
}
function homeVictory({k,stars,score,best,rec,evTxt,base,rush,back,newSt,firstGold,prev}){
 const campaign=typeof k==='number',first=noticeFor(k),next=campaign&&k===S.lvl-1;
 const a=course(),par=campaign?goldTarget(k,cur.L):0,points=newSt+(firstGold?2:0);
 const reward=campaign&&firstGold?'Nuevo trofeo de oro. Incluye dos puntos de mejora.':
  campaign&&S.records[goldKey(k)]<=par?'Ya tienes el trofeo de oro de este nivel.':
  campaign?'Para el trofeo de oro, gana en '+par+' jugadas o menos.':'';
 const title=campaign?'Nivel '+k+' superado':lvTitle(k)+' · Victoria';
 const advanced=a.tree&&points;
 const improve=next&&a.tree&&!first&&!LV(S.lvl).bossHp&&nextTalent()&&(S.lvl===7||!S.talents.length||S.lvl%5===0);
 const newMine=next&&k%10===0?mineList().find(m=>m.a===S.lvl):null;
 const gain=[G.extraGems?'+'+G.extraGems+' gemas':'',G.extraDamage?'+'+G.extraDamage+' de daño':'',G.savedMoves?'+'+G.savedMoves+' mov.':''].filter(Boolean).join(' · ');
 const more=`<details class="roadDetails"><summary>Ver las recompensas</summary>
   <p>${fmt(score)} puntos de juego · ${G.used} ${G.used===1?'jugada':'jugadas'}</p>
   ${reward?`<p>${reward}</p>`:''}
   ${gain&&next?`<p>Tus mejoras suman ${gain}.</p>`:''}
   ${!advanced&&points?`<p>+${points} puntos guardados para Mejoras.</p>`:''}
   ${rec&&best?`<p>Has batido tu récord de ${fmt(best)} puntos.</p>`:''}
   ${prev&&G.used<prev?`<p>Antes necesitabas ${prev} jugadas. Ahora, ${G.used}.</p>`:''}
   ${back?`<p>Vuelven ${back} ayudas a tu mochila.</p>`:''}
   ${a.train&&(campaign||EVK.includes(k))?trainPrize():''}
  </details>`;
 sheet(`<section class="victory simpleWin">
  <div class="victoryHero ${cur.L.bossHp?'bossWin guard'+G.guardian:''}">
   <div class="victoryStars" aria-label="${stars} de 3 estrellas">${[1,2,3].map(i=>`<i class="${i<=stars?'earned':''}">${U('s-st')}</i>`).join('')}</div>
   <h2>${title}</h2></div>
  <div class="roadPay">${U('s-coin')}+${fmt(base+rush)} monedas${advanced?`<span>+${points} PE</span>`:''}</div>
  ${newMine?`<p class="roadNote">Has abierto la siguiente mina<br><b>${newMine.n}</b></p>`:''}
  ${campaign&&!next&&gain?`<p class="roadNote">Tus mejoras suman ${gain}.</p>`:''}
  ${evTxt?`<p class="roadNote">${evTxt}</p>`:''}
  <button class="roadPlay" id="nextLevel">${next?actionText(S.lvl):'Volver al nivel '+S.lvl}<span aria-hidden="true">›</span></button>
  <button class="roadLink" id="continueMap">Ver niveles</button>
  ${next&&k===Descent.need&&canRebirth()?`<button class="roadDiscovery" id="firstAltar">${U('s-alma')}<span><b>Ya puedes renacer</b><small>Consigue ${soulText(Descent.souls(k))} y abre otra profundidad.</small></span><i aria-hidden="true">›</i></button>`:''}
  ${first?discoveryCard(first):improve?`<button class="roadLink" id="invest">${attention()}Mejorar mi equipo · ${S.pe} PE</button>`:''}
  ${more}
 </section>`);
 $('#continueMap').onclick=backToMap;
 $('#nextLevel').onclick=()=>{backToMap();launchCampaign()};
 if($('#firstAltar'))$('#firstAltar').onclick=()=>{backToMap();altar()};
 if($('#invest'))$('#invest').onclick=()=>{backToMap();upgradeRoom()};
 if($('#discover'))$('#discover').onclick=()=>{backToMap();visitFeature(first.id)};
 if($('#wonRail'))$('#wonRail').onclick=()=>{backToMap();openRail()};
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
 const t=nextTalent(k),boss=!!LV(k).bossHp;
 const close=back||closeSheet;
 const top=()=>`<div class="baseTop"><button id="x" class="homeBack">‹ ${back?'Nivel '+k:'Niveles'}</button><h2>Árbol de mejoras</h2></div>`;
 sheet(`<section class="baseRoom">
  ${top()}
  <div class="baseBank">${U('em-raiz')}${fmt(S.pe)} ${S.pe===1?'punto':'puntos'} de esfuerzo</div>
  ${t?`<div class="starterPerk" data-pick="${t.id}">
   <div class="recommend">${boss?'Para el guardián':'Para tu próxima partida'}</div>${U(t.icon)}<h3>${t.name}</h3><p>${t.desc}</p>
   <button id="starterBuy" class="roadPlay">Aprender por ${t.cost} ${t.cost===1?'punto':'puntos'}</button></div>`:`<p>${S.talents.length===Talents.nodes.length-1?'¡Has completado el árbol!':'Ganas puntos al conseguir estrellas y al superar juegos de Mente.'}</p>`}
  <button class="roadSecondary" id="toTree">Ver árbol completo</button>
  ${back?`<button class="roadLink" id="toLevel">Volver al nivel ${k}</button>`:`<button class="roadLink" id="toShop">Tienda · ${fmt(S.coins)} monedas</button>`}
 </section>`);
 $('#x').onclick=close;
 $('#toTree').onclick=()=>constellation(undefined,back);
 if($('#toShop'))$('#toShop').onclick=()=>shop(()=>upgradeRoom());
 if($('#toLevel'))$('#toLevel').onclick=back;
 if(t)$('#starterBuy').onclick=()=>{
  if(!Talents.learn(S,t.id))return;
  if(S.aim===t.id)delete S.aim;
  setMax();regen();save();hud();winS();
  const another=nextTalent(k);
  sheet(`<section class="baseRoom">${top()}
    <div class="starterPerk">${U(t.icon)}<h3>¡Mejora activa! · ${t.name}</h3><p>${t.desc}</p></div>
    <button class="roadPlay" id="perkPlay">${back?'Volver al nivel '+k:actionText(S.lvl)}</button>
    <button class="roadLink" id="againPerk">${another?attention():''}Ver más mejoras · ${S.pe} PE</button></section>`);
  $('#x').onclick=close;$('#perkPlay').onclick=back||(()=>launchCampaign());$('#againPerk').onclick=()=>upgradeRoom(back,k);
 };
}
function mindRoom(){
 const prize=mindPrize(),life=prize==='vida';
 sheet(`<section class="baseRoom">
  <div class="baseTop">${levelsBack()}<h2>Mente</h2></div>
  <div class="starterPerk">${U(prizeIcon(prize))}
   <h3>Gana ${article(prize)}</h3>
   <p>Encuentra las parejas de cartas. Juega a tu ritmo, sin gastar vidas.</p>
   <button class="roadPlay" id="tryPairs">Jugar a Parejas</button>
  </div>
  <button class="roadSecondary" id="mindChoose">Elegir premio y ejercicio</button>
  <button class="roadLink" id="moreGames">Más juegos sin perder vidas</button>
 </section>`);
 $('#x').onclick=closeSheet;
 $('#tryPairs').onclick=()=>{
  exercise(article(prize),()=>life?grantLife():void giveItem(prize,1),mindRoom,false,'parejas','starter');
  run.reward=prize;
 };
 $('#mindChoose').onclick=()=>training(prize);
 $('#moreGames').onclick=miniRoom;
}
function miniRoom(){
 sheet(`<section class="baseRoom"><div class="baseTop">${levelsBack()}<h2>Más juegos</h2></div>
   <p>Gana puntos para mejorar tus niveles. Cada tablero se guarda al salir.</p>
   ${gamesGallery()}<button class="roadLink" id="backMind">Volver a Mente</button></section>`);
 $('#x').onclick=closeSheet;$('#backMind').onclick=mindRoom;
 $('#evMo').onclick=mosaic;$('#evWater').onclick=()=>room('agua');$('#evSky').onclick=()=>room('astro');
}

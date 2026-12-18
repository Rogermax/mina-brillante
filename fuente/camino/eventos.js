function eventToken(){
 const {id,step,w}=Seasons.visit(S);
 return {id,step,w};
}
function eventStage(t){
 const map=Seasons.maps[t.id];
 return map.stages[t.step].name;
}
function seasonRoom(){
 const {id,map,step,prize,w}=Seasons.visit(S);
 const left=7-(dayN()+3)%7;
 const nextMap=Seasons.maps[Seasons.index(w+1)];
 const done=!prize;
 sheet(`<section class="baseRoom seasonal">
  <div class="baseTop">${levelsBack()}<h2>Eventos</h2></div>
  <div class="seasonArt rwZone${map.zone}"><div class="rwPainting"></div>
   <div><small>Mapa de la semana</small><h3>${map.name}</h3></div>
  </div>
  <div class="dayPath">${map.stages.map(({name:place},i)=>`<div class="${i===step?'here':i<step?'crossed':''}">
   <b>${i<step?'✓':i+1}</b><span>${place}</span></div>`).join('')}</div>
  ${done?`<p>¡Ruta completa! Tus premios ya están en la mochila. El lunes se abre ${nextMap.name}.</p>
    <button class="roadPlay" id="seasonHome">Volver al nivel ${S.lvl}</button>`:
    `<p class="seasonTip">${map.stages[step].level.tip}</p><div class="seasonPrize">${U(prizeIcon(prize.item))}<span><b>Para tus niveles</b>${(BOO[prize.item]||TOOLS[prize.item]).n}, ${prize.coins} monedas${prize.points?' y 3 PE':''}</span></div>
    <button class="roadPlay" id="seasonGo">Jugar la etapa ${step+1}</button>
    <p class="roadNote">Sin gastar vidas. ${left===1?'Mañana cambia el mapa.':'Cambia el lunes.'} Guardamos tu etapa hasta que vuelva.</p>`}
  <button class="roadSecondary" id="otherEvents">Otros retos y cofre del día</button>
 </section>`);
 $('#x').onclick=closeSheet;
 $('#otherEvents').onclick=chestSheet;
 if(done)$('#seasonHome').onclick=()=>launchCampaign();
 else $('#seasonGo').onclick=()=>{
  if(w!==Seasons.week()||step!==Seasons.visit(S).step)return seasonRoom();
  closeSheet();startLevel('e',[],false);
 };
}
function seasonFinish(){
 const token=cur.season;
 if(cur.closed)return;
 const won=G.win;
 const award=won&&Seasons.claim(S,token);
 cur.closed=true;
 if(award){
  if(award.points)addPE(award.points);
  railwayEarn('wins');winS();
 }
 save();hud();
 const next=Seasons.visit(S);
 const again=next.w===token.w&&next.step<3;
 sheet(`<section class="baseRoom">
  <p class="roadKicker">Evento · ${eventStage(token)}</p>
  <h2>${award?token.step===2?'¡Ruta completa!':'¡Etapa superada!':won?'Etapa terminada':'Prueba otra vez'}</h2>
  ${award?`<div class="starterPerk">${U(prizeIcon(award.item))}<h3>${(BOO[award.item]||TOOLS[award.item]).n} para la mina</h3>
   <p>+${award.coins} monedas · +1 vía${award.points?' · +3 PE':''}</p></div>`:
   `<p>Conservas tus vidas y tu avance en los niveles.</p>`}
  <button class="roadPlay" id="seasonLeave">${award?'Preparar para el nivel ':'Volver al nivel '}${S.lvl}</button>
  <button class="roadSecondary" id="seasonAgain">${again?won?'Jugar la siguiente etapa':'Reintentar la etapa':'Ver eventos'}</button>
  <button class="roadLink" id="continueMap">Ver niveles</button>
 </section>`);
 $('#seasonLeave').onclick=()=>{backToMap();award?preLevel(S.lvl,award.item):launchCampaign()};
 $('#seasonAgain').onclick=()=>{backToMap();if(again&&next.w===Seasons.week())startLevel('e',[],false);else seasonRoom()};
 $('#continueMap').onclick=backToMap;
}

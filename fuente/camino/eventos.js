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
 const done=!prize;
 sheet(`<section class="baseRoom seasonal">
  <div class="baseTop">${levelsBack()}<h2>Eventos</h2></div>
  <div class="seasonBody">
   <div class="seasonArt rwZone${map.zone}"><div class="rwPainting"></div>
    <div><small>Mapa de la semana</small><h3>${map.name}</h3></div>
   </div>
   <div class="seasonChoices">
    ${done?`<p>¡Ruta completa! Vuelve el lunes.</p>
     <button class="roadPlay" id="seasonHome">Volver al nivel ${S.lvl}</button>`:
     `<p>Etapa ${step+1} de 3 · Sin perder vidas</p>
      <div class="seasonPrize">${U(prizeIcon(prize.item))}<b>${(BOO[prize.item]||TOOLS[prize.item]).n} y ${prize.coins} monedas${prize.points?' · +3 PE':''}</b></div>
      <button class="roadPlay" id="seasonGo">Jugar · ${map.stages[step].name}</button>`}
    <button class="roadLink" id="otherEvents">Otros retos y cofre ›</button>
   </div>
  </div>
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
 sheet(`<section class="baseRoom seasonWin">
  <p class="roadKicker">Evento · ${eventStage(token)}</p>
  <h2>${award?token.step===2?'¡Ruta completa!':'¡Etapa superada!':won?'Etapa terminada':'Prueba otra vez'}</h2>
  ${award?`<div class="starterPerk">${U(prizeIcon(award.item))}<h3>${(BOO[award.item]||TOOLS[award.item]).n} para la mina</h3>
   <p>+${award.coins} monedas · +1 vía${award.points?' · +3 PE':''}</p></div>`:
   `<p>Conservas tus vidas.</p>`}
  <button class="roadPlay" id="seasonLeave">${award?'Usar en el nivel ':'Volver al nivel '}${S.lvl}</button>
  <button class="roadSecondary" id="seasonAgain">${again?won?'Jugar la siguiente etapa':'Reintentar la etapa':'Ver eventos'}</button>
  <button class="roadLink" id="continueMap">Ver niveles</button>
 </section>`);
 $('#seasonLeave').onclick=()=>{backToMap();award?preLevel(S.lvl,award.item):launchCampaign()};
 $('#seasonAgain').onclick=()=>{backToMap();if(again&&next.w===Seasons.week())startLevel('e',[],false);else seasonRoom()};
 $('#continueMap').onclick=backToMap;
}

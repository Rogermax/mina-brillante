// Desde la derrota se empieza con un solo toque. Conservamos el último juego
// elegido y su dificultad. Elegir otro o bajar el nivel nunca usa el rescate.
const rescueBonus=()=>cur.k!=='m'&&G.talents.rescate?2:0;
const preferredGame=()=>GKEYS.includes(S.mindGame)?S.mindGame:
 GKEYS.filter(k=>S.ex[k].plays).sort((a,b)=>S.ex[b].plays-S.ex[a].plays)[0]||'parejas';
const movesPrice=()=>G.talents.canje?96:120;
const movesCount=()=>typeof cur.k==='number'&&!DEP()&&cur.k<=10?5:3;
const briefRule={
 parejas:'Recuerda las cartas y busca las parejas.',
 ruta:'Recoge los rubíes y llega al cofre.',
 cambio:'Elige fichas que sumen la cantidad pedida.',
 vel:'Mira la cruz y recuerda dónde sale la fruta.',
 mem:'Toca los brotes en el mismo orden.',
 calc:'Calcula el precio de la compra.',
 pal:'Busca la palabra que cumple la pista.',
 tinta:'Sigue la regla que aparece sobre la palabra.',
 serie:'Elige el número que sigue.',
 balanza:'Compara el peso de las figuras.',
 logica:'Lee las pistas y elige una respuesta.',
 reloj:'Resuelve la pregunta de la tarjeta.'
};
function introExercise(){
 const R=run,g=GAMES[R.id],d=Challenges.status(R.id,S.ex[R.id]);
 const t=R.tier,ceiling=d.ceiling,amt=Challenges.reward(t,R.bonus);
 R.d=Challenges.levels[R.id][t-1];
 if(R.moves)R.reason=amt+' movimientos';
 R.required=Challenges.need(R.n,t);
 const rescue=R.moves&&cur.k!=='m',life=R.fromHub==='life',prize=R.reward;
 const heading=rescue?'Sin movimientos':life?(S.lives?'Otra vida':'Sin vidas'):R.fromHub==='shield'?'Gana PE':R.fromHub==='road'?'El tren':'Mente';
 const note=life?'Otra vida en '+Math.ceil(Math.max(0,S.lifeT-Date.now())/60000)+' min.':R.fromHub==='shield'?'Cada reto superado da 2 PE o más.':'';
 const reward=R.moves?'Jugar · +'+R.reason:life?'Ganar una vida':R.fromHub==='shield'?'Ganar PE jugando':R.fromHub==='road'?'Ganar una señal':'Jugar';
 const next=t===5?'Nivel máximo':(t<ceiling?'Disponible el ':'Gana para abrir el ')+(t+1)+' · +'+Challenges.reward(t+1,R.bonus)+' mov.';
 sheet(`<section class="exerciseIntro briefGame ${rescue?'rescuing':''}">
   <div class="gameInfo">
    <div class="plhead"><h2>${heading}</h2>${rescue?'':`<button class="x" id="x">${R.fromHub==='road'?'Saltar':'Volver'}</button>`}</div>
    ${note?`<p class="gameNote">${note}</p>`:''}
    <div class="gameTitle">${ICON[R.id]}<b>${g.n}</b></div>
    <p class="how">${briefRule[R.id]}</p>
    <p class="gameNote">Acierta ${R.required} de ${R.n} rondas.</p>
    <button class="roadLink" id="changeGame">${rescue?'Otro juego o monedas':'Cambiar juego'} ›</button>
   </div>
   <div class="gameActions">
    <div class="tierBox">
     <div class="tierBar">
      ${ceiling>1?`<button id="easier" aria-label="Bajar dificultad" ${t===1?'disabled':''}>−</button>`:''}
      <div aria-live="polite"><b>Nivel ${t} de 5</b><span>${Challenges.summary(R.id,t)}</span></div>
      ${ceiling>1?`<button id="harder" aria-label="Subir dificultad" ${t===ceiling?'disabled':''}>+</button>`:''}
     </div>
     ${R.moves?`<p class="nextPrize">${next}</p>`:''}
    </div>
    ${prize?`<button class="roadLink" id="changePrize">${U(prizeIcon(prize))}Gana ${article(prize)} ›</button>`:
     !R.moves&&!life&&R.fromHub!=='road'&&R.fromHub!=='shield'?`<p>Gana ${R.reason}</p>`:''}
    <button class="roadPlay" id="go">${reward}</button>
    ${rescue?'<button class="roadLink" id="give">Terminar · Pierdes una vida</button>':''}
    ${R.fromHub==='starter'?'<button class="roadLink" id="moreGames">Más juegos y cofre ›</button>':''}
   </div>
 </section>`);
 const select=n=>{
  if(n<1||n>ceiling)return;
  R.tier=n;introExercise();
  const preferred=$(n<t?'#easier':'#harder');
  (preferred.disabled?$(n<t?'#harder':'#easier'):preferred).focus({preventScroll:true});
 };
 if(ceiling>1){
  $('#easier').onclick=()=>select(t-1);
  $('#harder').onclick=()=>select(t+1);
 }
 $('#go').onclick=()=>{
  const ex=S.ex[R.id];
  S.mindGame=R.fromHub==='road'?preferredGame():R.id;
  ex.chosen=t;ex.unlocked=ceiling;save();nextRound();
 };
 $('#changeGame').onclick=()=>chooseExercise(R);
 if(prize)$('#changePrize').onclick=()=>choosePrize(R);
 if($('#moreGames'))$('#moreGames').onclick=()=>{run=null;miniRoom()};
 if(rescue)$('#give').onclick=()=>{run=null;closeSheet();lose()};
 else $('#x').onclick=()=>leaveExercise(R);
}
function attemptRescue(){
 const game=G,level=cur;
 if(!game?.over||game.win||level.k==='m'&&level.mar.extra||level.extra||level.bought)return;
 const more=n=>{
  if(G!==game||cur!==level||!game.over||game.win||level.extra||level.bought)return;
  if(cur.k==='m')cur.mar.extra=1;
  else{cur.extra=1;cur.aid=n}
  MINA.addMoves(game,n);save();hudPlay();idle();
 };
 exercise('',more,null,true,preferredGame(),'rescue',true);
}
function payRescue(){
 const price=movesPrice(),amount=movesCount();
 if(!run?.moves||cur.k==='m'||cur.extra||cur.bought||S.coins<price||!G.over||G.win)return;
 run=null;
 S.coins-=price;cur.bought=1;cur.extra=1;cur.aid=amount;MINA.addMoves(G,amount);
 save();closeSheet();hudPlay();idle();
}
function outOfMoves(){
 if(!cur.extra&&!cur.bought)return attemptRescue();
 const k=cur.k;
 const chips=goalChips(G.goal,cur.L).filter(c=>c[1]>0);
 const stuck=typeof k==='number'&&k===S.lvl&&attemptsHere(k)>=1;
 const reborn=stuck&&canRebirth();
 const hint=stuck&&course().tree&&(reborn?'Renacer':nextTalent(k)?'Mejorar mi equipo':'Ganar PE jugando');
 sheet(`<section class="lastTry briefLoss">
  <h2>${MINA.goalsLeft(G)<=3?'¡Casi lo tienes!':'Fin del intento'}</h2>
  <div class="goalrow">${chips.map(([s,n])=>`<div class="goal">${U(s)}${n}</div>`).join('')}</div>
  <p>Has gastado el rescate y una vida.</p>
  ${hint?`<button class="roadSecondary" id="stuckHelp">${reborn?U('s-alma'):attention()} ${hint}</button>`:''}
  <button class="roadPlay" id="retry">Volver a jugar</button>
  <button class="roadLink" id="give">Volver al inicio</button>
  ${k===trialLevel?sampleSwitch():''}
 </section>`);
 const leave=()=>{closeSheet();lose()};
 $('#give').onclick=leave;
 $('#retry').onclick=()=>{leave();typeof k==='number'?launchCampaign(k):preLevel(k)};
 if(hint)$('#stuckHelp').onclick=()=>{
  leave();
  if(reborn)altar();
  else if(nextTalent(k))upgradeRoom(null,k);
  else mindRoom();
 };
}

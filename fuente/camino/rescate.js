// La misma oferta para la pantalla de derrota, el selector y la liquidación.
// No se usa un rescate hasta que el último resultado ya se puede guardar.
const rescueBonus=()=>cur.k!=='m'&&G.talents.rescate?2:0;
function introExercise(){
 const R=run,g=GAMES[R.id],d=Challenges.status(R.id,S.ex[R.id]);
 const t=R.tier,ceiling=d.ceiling,amt=Challenges.reward(t,R.bonus);
 R.d=Challenges.levels[R.id][t-1];
 if(R.moves)R.reason=amt+' movimientos';
 R.required=Challenges.need(R.n,t);
 const unlocked=t<ceiling;
 const hint=unlocked?'Nivel '+(t+1)+' disponible'+(R.moves?' · +'+Challenges.reward(t+1,R.bonus)+' mov.':'.'):t===5?'Has abierto todos los niveles.':
  'Al ganar, abres el nivel '+(t+1)+(R.moves?' con +'+Challenges.reward(t+1,R.bonus)+' movimientos.':'.');
 sheet(`<section class="exerciseIntro">
  <div class="plhead"><h2>${g.n}</h2><button class="x" id="x">Volver</button></div>
  <div class="intro">${ICON[R.id]}</div><p class="how">${g.how}</p>
  <div class="tierBox">
   <div class="tierBar">
    <button id="easier" aria-label="Bajar dificultad" ${t===1?'disabled':''}>−</button>
    <div aria-live="polite"><b>Nivel ${t} de 5</b><span>${Challenges.summary(R.id,t)}</span></div>
    <button id="harder" aria-label="Subir dificultad" ${unlocked?'':'disabled'}>+</button>
   </div>
   <div class="tierTrack" aria-hidden="true">${Challenges.prize.map((_,i)=>`<i class="${i<t?'filled':i<ceiling?'open':''}"></i>`).join('')}</div>
   <p class="tierPrize">${R.moves?U('s-boot')+' +'+R.reason:'Gana '+R.reason}</p>
   <p>Acierta ${R.required} de ${R.n} rondas.</p>
  </div>
  <p class="tierNext">${hint}</p>
  <button class="btn green" id="go">Empezar</button>
 </section>`);
 const select=n=>{
  if(n<1||n>ceiling)return;
  const previous=$('#ov').scrollTop;
  R.tier=n;introExercise();
  $('#ov').scrollTop=previous;
  const preferred=$(n<t?'#easier':'#harder');
  (preferred.disabled?$(n<t?'#harder':'#easier'):preferred).focus({preventScroll:true});
 };
 $('#easier').onclick=()=>select(t-1);
 $('#harder').onclick=()=>select(t+1);
 $('#go').onclick=()=>{
  const ex=S.ex[R.id];
  ex.chosen=t;ex.unlocked=ceiling;save();nextRound();
 };
 $('#x').onclick=()=>{run=null;if(R.fromHub)R.after();else pickGame(R.reason,R.onPass,R.after,R.resume,R.moves)};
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
 pickGame('',more,null,true,true);
}
function outOfMoves(){
 const used=!!(cur.extra||cur.bought);
 const price=G.talents.canje?96:120;
 const amount=typeof cur.k==='number'&&!DEP()&&cur.k<=10?5:3;
 const left=MINA.goalsLeft(G),chips=goalChips(G.goal,cur.L).filter(c=>c[1]>0);
 const near=left<=Math.max(3,Math.ceil(.15*(cur.total||0)));
 const win=canRebirth()&&cur.k===S.lvl;
 const eligible=typeof cur.k==='number'&&course().tree;
 const improve=eligible&&nextTalent(cur.k);
 const train=eligible&&!improve&&S.talents.length<Talents.nodes.length-1;
 const exhausted=used||eligible&&attemptsHere(cur.k)>=2;
 const suggest=win&&exhausted;
 const bonus=rescueBonus();
 sheet(`<section class="lastTry">
  <h2>${near?'¡Casi lo tienes!':'Sin movimientos'}</h2>
  <p class="center">Te quedaba por conseguir</p>
  <div class="goalrow">${chips.map(([s,n])=>`<div class="goal">${U(s)}${n}</div>`).join('')}</div>
  ${used?`<p class="tierNext">Ya usaste el rescate de este intento.</p>`:`
   <button class="btn green" id="exm">Ganar movimientos<small>De ${3+bonus} a ${8+bonus} con un juego mental</small></button>
   <button class="btn ghost" id="buy" ${S.coins<price?'disabled':''}>+${amount} movimientos por ${price} monedas<small>Tienes ${fmt(S.coins)} monedas</small></button>
   <p class="tierNext">Elige un solo rescate por intento. Si fallas el ejercicio, puedes repetirlo.</p>`}
  ${suggest?`<button class="roadDiscovery" id="lostAltar">${U('s-alma')}<span><b>Puedes renacer</b><small>Empieza otra mina y vuelve con más fuerza.</small></span><i aria-hidden="true">›</i></button>`:''}
  ${improve&&exhausted?`<button class="roadLink" id="lostTree">${attention()} Preparar mejoras · ${S.pe} PE</button>`:''}
  ${train&&exhausted&&!suggest?`<button class="roadLink" id="lostMind">Ganar puntos en Mente</button>`:''}
  <button class="btn ${used?'green':'ghost'}" id="give">${used?'Volver a los niveles':'Terminar el intento'}<small>Pierdes una vida</small></button>${cur.k===trialLevel?sampleSwitch():''}
 </section>`);
 if($('#exm'))$('#exm').onclick=attemptRescue;
 if($('#buy'))$('#buy').onclick=()=>{
  if(used||cur.extra||cur.bought||S.coins<price||!G.over||G.win)return;
  S.coins-=price;cur.bought=1;cur.extra=1;cur.aid=amount;MINA.addMoves(G,amount);
  save();closeSheet();hudPlay();idle();
 };
 $('#give').onclick=()=>{closeSheet();lose()};
 const leave=next=>{
  const k=cur.k,title=next==='altar'?'Renacer':next==='mind'?'Mente':'el árbol';
  sheet(`<h2>¿Terminar el intento?</h2><p class="center big">Perderás una vida. Podrás volver al nivel ${k}.</p>
   <button class="btn green" id="stay">Seguir aquí</button>
   <button class="btn ghost" id="leave">Terminar y ver ${title}</button>`);
  $('#stay').onclick=outOfMoves;
  $('#leave').onclick=()=>{
   closeSheet();lose();
   if(next==='altar')altar();
   else if(next==='mind')mindRoom();
   else{
    const offer=LV(k).bossHp&&battleOffer(k);
    if(offer)planView(k,offer,()=>preLevel(k));
    else upgradeRoom(null,k);
   }
  };
 };
 if($('#lostMind'))$('#lostMind').onclick=()=>leave('mind');
 if($('#lostTree'))$('#lostTree').onclick=()=>leave('tree');
 if($('#lostAltar'))$('#lostAltar').onclick=()=>leave('altar');
}

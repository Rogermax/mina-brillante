// El primer guardián de la superficie enseña a combatir. Solo hay escudo
// al avanzar, nunca al repetir una victoria o retomar un tablero guardado.
function shieldInfo(k,preview=false){
 if(typeof k!=='number'||k!==S.lvl||k%10||duel||!LV(k)?.bossHp)return null;
 const goal=Descent.requirement(S,k),spent=Talents.invested(S.talents);
 if(goal<=spent)return null;
 const plan=preview?Talents.propose(S,goal):null;
 return {goal,spent,plan,missing:Math.max(0,goal-spent-S.pe)};
}
function shieldView({goal,spent,plan,missing}){
 return `<section class="shield">
  <h3>Escudo del guardián</h3>
  <div class="depthBar"><i style="width:${100*spent/goal}%"></i></div>
  <b>${spent} de ${goal} PE invertidos</b>
  <p>Para romper el escudo, invierte ${goal-spent} PE más en cualquier rama del árbol.</p>
  <p class="shieldWallet">Tienes ${S.pe} PE${missing?'. Te faltan '+missing+'.':'.'}</p>
  <button class="roadPlay" id="prepareShield">${missing||!plan.steps.length?'Ganar PE en Mente':'Ver mejoras recomendadas'}</button>
  <button class="roadLink" id="manualShield">Elegir en el árbol</button>
  ${canRebirth()?'<button class="roadLink soulLink" id="shieldAltar">Renacer y volver más fuerte</button>':''}
 </section>`;
}
function bindShield(k,info,back){
 const {plan,missing}=info;
 const manual=()=>constellation(plan.steps[0]?.id,back);
 $('#manualShield').onclick=manual;
 if($('#shieldAltar'))$('#shieldAltar').onclick=()=>altar(back);
 $('#prepareShield').onclick=()=>{
  if(missing||!plan.steps.length){
   const gift=mindPrize();
   return pickGame(article(gift),()=>gift==='vida'?grantLife():void giveItem(gift,1),back);
  }
  planView(k,info,back);
 };
}
// Tras romper el escudo se siguen proponiendo rutas de combate que se
// pueden completar ahora. Siempre se ve el importe antes de aprenderlas.
function battleOffer(k){
 if(typeof k!=='number'||k!==S.lvl||k<20||!S.pe)return null;
 const route=Talents.paths(S.talents);
 for(const id of ['forja','tiempo','mina-botas1','titan','tenacidad','taller','fusion','yunque','eterno','rescate','seismo','acero','guardia','instante','mina-pico1','mina-mecha']){
  const {cost,list}=route(id);
  if(list.length&&cost<=S.pe)return {plan:{cost,steps:list},target:list.at(-1)};
 }
 return null;
}
function planView(k,{plan,target,goal,spent},back){
  const steps=plan.steps;
  const manual=()=>constellation(target?.id||steps[0].id,back);
  const view=t=>`<div class="planItem">${U(t.icon)}<span><b>${t.name}</b> ${t.desc}</span><b>${t.cost} PE</b></div>`;
  const short=steps.length<=4?steps:[steps[0],steps.at(-1)];
  sheet(`<section class="baseRoom shieldPlan">
   <div class="baseTop"><button id="x" class="homeBack">‹ Nivel ${k}</button><h2>Mejoras</h2></div>
   <div class="baseBank">${U('em-raiz')}${fmt(S.pe)} PE disponibles</div>
   ${target?`<p>${steps.length===1?'Aprende '+target.name:'Ruta a '+target.name+' · '+steps.length+' mejoras'}</p>`:`<p>Con ${steps.length===1?'esta mejora':'estas '+steps.length+' mejoras'} llegas a ${spent+plan.cost} PE invertidos y rompes el escudo.</p>`}
   ${short.map(view).join('')}
   ${short.length<steps.length?`<details class="roadDetails"><summary>Ver las otras ${steps.length-2} mejoras</summary>${steps.slice(1,-1).map(view).join('')}</details>`:''}
   <button class="roadPlay" id="learnPlan">Aprender por ${plan.cost} PE</button>
   <button class="roadLink" id="manualShield">Elegir en el árbol</button>
  </section>`);
  $('#x').onclick=back;
  $('#manualShield').onclick=manual;
  $('#learnPlan').onclick=()=>{
   if(Talents.applyPlan(S,plan)){
    setMax();regen();save();drawMap();winS();
    if(target)bang('¡Mejora activa! · '+target.name);
    else if(Talents.invested(S.talents)>=goal)bang('¡Escudo roto!');
   }
   back();
  };
}

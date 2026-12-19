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
 const needs=spent+plan.cost<goal;
 const text=needs?'Te faltan '+Math.max(missing,1)+' PE para mejorar.':
  plan.steps.length===1?'Aprende '+plan.steps[0].name+' para romperlo.':
  'Aprende '+plan.steps.length+' mejoras para romperlo.';
 return `<section class="shield">
  <h3>Escudo del guardián</h3>
  <div class="depthBar"><i style="width:${100*spent/goal}%"></i></div>
  <b>${spent} de ${goal} PE invertidos</b>
  <p>${text}</p>
  <button class="roadPlay" id="prepareShield">${needs?'Ganar PE jugando':'Mejorar por '+plan.cost+' PE'}</button>
  <button class="roadLink" id="manualShield">Elegir en el árbol</button>
 </section>`;
}
function bindShield(k,info,back){
 const {plan,goal,spent}=info;
 $('#manualShield').onclick=()=>constellation(plan.steps[0]?.id,back);
 $('#prepareShield').onclick=()=>{
  if(spent+plan.cost<goal){
   const gift=mindPrize();
   return exercise(article(gift),()=>gift==='vida'?grantLife():void giveItem(gift,1),back,false,preferredGame(),'shield');
  }
  if(Talents.applyPlan(S,plan)){
   setMax();regen();save();hud();
   return roadSuccess('em-raiz','¡Escudo roto!',back);
  }
  back();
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
function planView(k,{plan,target},back){
  const steps=plan.steps;
  const manual=()=>constellation(target.id,back);
  sheet(`<section class="baseRoom shieldPlan">
   <div class="baseTop"><button id="x" class="homeBack">‹ Nivel ${k}</button><h2>Mejoras</h2></div>
   <div class="starterPerk">${U(target.icon)}<h3>${target.name}</h3>
    <p>${target.desc}</p>
    <small>${steps.length>1?steps.length+' mejoras · ':''}Tienes ${fmt(S.pe)} PE</small></div>
   <button class="roadPlay" id="learnPlan">Aprender por ${plan.cost} PE</button>
   <button class="roadLink" id="manualShield">Elegir en el árbol</button>
  </section>`);
  $('#x').onclick=back;
  $('#manualShield').onclick=manual;
  $('#learnPlan').onclick=()=>{
   if(Talents.applyPlan(S,plan)){
    setMax();regen();save();drawMap();winS();
    bang('¡Mejora activa! · '+target.name);
   }
   back();
  };
}

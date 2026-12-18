// Se presenta una idea por jugada. Al repetir un nivel vuelven los controles normales.
function learningLevel(k){
 return typeof k==='number'&&(k<=5||k===11||k===21)&&k===S.lvl&&!S.rb&&(!sample||sample==='guia'||sample==='forja')&&!S.seenM['practica'+k]?k:0;
}
function applyLesson(){
 const n=cur?.lesson||0,el=$('#play');
 el.dataset.lesson=n;
 el.classList.toggle('learning',n>=1&&n<=5);
 el.classList.toggle('firstTouch',n===1&&G.used===0);
 el.classList.toggle('lessonPick',!!cur?.lessonPick);
 el.classList.toggle('lessonAim',n===5&&!!G?.talents.rumbo);
 if(!G||busy)return;
 const guide=Lessons.demos[n],cells=n&&!cur.freeMode&&!armed?Lessons.target(MINA,G,n):[];
 const light=cells.length&&(S.hints!==false||n===1&&!G.used);
 for(const [i,p] of G.cells.entries()){
  if(!p)continue;
  const piece=PE.get(p.id);
  piece?.classList.toggle('lessonLit',!!light&&cells.includes(i));
  piece?.classList.toggle('lessonDim',!!light&&!cells.includes(i));
 }
 if(!n||cur.freeMode||armed)return;
 const tip=$('#helpline');
 if(G.over){
  if(G.win)tip.textContent='¡Objetivo conseguido!';
  return;
 }
 if(n===1){
  if(!G.used)tip.textContent=light?'Dos iguales forman un grupo. Toca un rubí iluminado.':'Toca dos o más rubíes juntos.';
  else if(!cells.length)tip.textContent='Toca otro color para juntar los rubíes.';
  else if(G.used===1)tip.textContent='¡Bien! Busca otro grupo de dos o más rubíes.';
  else tip.textContent=G.goal.g[0]===1?'¡Solo falta un rubí! Toca otro grupo rojo.':'Toca otro grupo de rubíes juntos.';
 }else if(n===2){
  tip.textContent=!G.used?'Recoge 10 azules y 10 verdes. Cada toque gasta un movimiento.':
   !G.goal.g[1]?'¡Ya están las azules! Busca grupos verdes.':
   !G.goal.g[2]?'¡Ya están las verdes! Busca grupos azules.':
   'Se unen por los lados, también hacia arriba y abajo.';
 }else if(n===3){
  tip.textContent=!G.used?'Toca un grupo junto a una roca para romperla.':
   G.goal.r===1?'¡Una roca más! Toca un grupo a su lado.':
   G.used===1&&toolCount('pico')?'El pico rompe una roca sin gastar movimientos.':
   'Toca un grupo al lado de las rocas que quedan.';
 }
 else if(n===4)tip.textContent='Toca grupos debajo del oro para que baje.';
 else if(guide?.item){
  if(!G.used&&cells.length){
   const kind=MINA.powerFor(G,cells),name=kind?.startsWith('dyn')?'dyn':kind;
   tip.textContent='Toca el grupo de '+guide.group+' para crear '+article(name)+'.';
  }else if(cells.length){
   const kind=G.cells[cells[0]].p;
   tip.textContent=kind==='dynV'?'Toca el cohete para limpiar la columna.':
    kind==='dynH'?Lessons.demos[5].action:kind==='bomb'?Lessons.demos[11].action:Lessons.demos[21].action;
  }
  else if(n===5)tip.textContent='Con cinco o más gemas iguales creas un cohete.';
  else if(n===11)tip.textContent='Con siete o más gemas juntas creas una bomba.';
  else tip.textContent='Con nueve o más gemas juntas creas una estrella.';
 }
}
function guideTouch(i){
 if(!cur?.lesson||cur.freeMode||G.used||armed||!G.cells[i]||S.hints===false&&cur.lesson!==1)return true;
 const n=cur.lesson;
 if(n!==1&&!Lessons.demos[n]?.item)return true;
 const target=Lessons.target(MINA,G,n);
 if(!target.length||target.includes(i))return true;
 $('#helpline').textContent=n===1?'Toca un rubí del grupo iluminado.':'Toca una gema del grupo iluminado.';
 return false;
}
function helpLevels(){
 sheet(`<section class="baseRoom">
  <div class="baseTop">${levelsBack()}<h2>Cómo jugar</h2></div>
  <div class="learnList">
   <p>${U('s-g0')}<span><b>Avanza por la mina</b>Toca un grupo de dos o más gemas iguales. Cumple el objetivo de arriba antes de agotar los movimientos.</span></p>
   <p>${U('s-bomb')}<span><b>Crea poderes</b>El cohete se abre tras el nivel 4. La bomba y la estrella se ganan al vencer a los guardianes de los niveles 10 y 20.</span></p>
   <p>${U('s-brain')}<span><b>Gana ayudas</b>Mente te da vidas y poderes. Si te quedas sin movimientos, puedes rescatar el intento una vez. Cuanto más difícil sea el ejercicio, más movimientos ganas.</span></p>
  </div>
  <a class="roadSecondary" href="${Journey.link('index.html?prueba=guia')}">Practicar el primer nivel</a>
  <p class="roadNote">La práctica deja tu partida intacta.</p>
  <button class="roadLink" id="learnExtras">Ver lo que se abre en cada nivel</button>
 </section>`);
 $('#x').onclick=closeSheet;
 $('#learnExtras').onclick=milestonesSheet;
}
function milestonesSheet(){
 const a=course();
 sheet(`<section class="baseRoom">
  <div class="baseTop">${levelsBack()}<h2>Tu camino</h2></div>
  <p>Tu objetivo es superar el nivel ${S.lvl}. Cada nueva zona te ayuda a seguir avanzando.</p>
  ${course().tree?`<div class="learnList">
   <p>${U('em-raiz')}<span><b>Guardianes</b>Desde el nivel 20, invierte puntos de esfuerzo (PE) en el árbol para romper los escudos. Cualquier rama sirve.</span></p>
   <p>${U('s-alma')}<span><b>Renacer · Tras el nivel 30</b>Conservas tus minas y ganas almas. El árbol y los PE se reinician. Al volver al nivel que dejaste pendiente tendrás el doble de fuerza.</span></p>
  </div>`:''}
  <div class="learnList">${[...Journey.milestones,...Journey.powerSteps].sort((a,b)=>a.at-b.at).map(m=>`<p>${U(m.icon)}<span><b>${m.title} · ${a[m.id]||availablePowers().includes(m.id)?'Disponible':'Tras el nivel '+m.at}</b>${m.text}</span></p>`).join('')}</div>
  <button id="nowLevel" class="roadPlay">${actionText(S.lvl)}</button>
 </section>`);
 $('#x').onclick=closeSheet;$('#nowLevel').onclick=()=>launchCampaign();
}
function lessonWin(){
 sheet(`<section class="baseRoom"><h2>¡Ya sabes jugar!</h2>
  <p>Has recogido los 12 rubíes. Puedes volver a tu nivel o hacer la práctica de nuevo.</p>
  <a class="roadPlay" href="${Journey.link('index.html')}">Volver a mis niveles</a>
  <button class="roadLink" id="retryPractice">Practicar otra vez</button></section>`);
 $('#retryPractice').onclick=()=>location.reload();
}
function refreshHome(){
 if(sample||!S||!$('#play').hidden)return;
 const data=Journey.read(Journey.gameKey);
 if(data&&data.stars&&Number.isInteger(data.lvl))load(data);
 applyMotion();applySize();useStyle(S.style);
 if(!recoverCampaign())drawMap();
}
window.addEventListener('pageshow',e=>{if(e.persisted)refreshHome()});
window.addEventListener('storage',e=>{
 if(e.key===Journey.valleyKey&&!sample&&$('#play').hidden)drawMap();
});

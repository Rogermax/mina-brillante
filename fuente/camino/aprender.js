// Las pistas del nivel 1 se calculan sobre el tablero real, incluso después de reanudarlo.
function learningLevel(k){
 return typeof k==='number'&&k<=4&&k===S.lvl&&!S.rb&&(!sample||sample==='guia')?k:0;
}
function applyLesson(){
 const n=cur?.lesson||0;
 $('#play').dataset.lesson=n;
 $('#play').classList.toggle('learning',n>=1&&n<=4);
 if(!n||!G||busy||armed)return;
 if(G.over){
  if(G.win)$('#helpline').textContent='¡Objetivo conseguido!';
  return;
 }
 if(n===1){
  const count=G.goal.g[0],root=S.hints!==false;
  const red=MINA.scored(G).find(x=>x.grp&&G.cells[x.i]?.c===0);
  const target=red||MINA.scored(G)[0];
  const cells=target?.grp||(target?[target.i]:[]);
  for(const [i,p] of G.cells.entries()){
   if(!p)continue;
   PE.get(p.id)?.classList.toggle('lessonLit',root&&cells.includes(i));
   PE.get(p.id)?.classList.toggle('lessonDim',root&&!cells.includes(i));
  }
  let tip='Toca un grupo de dos o más rubíes juntos.';
  if(root&&red){
   tip=!G.used?'Toca un rubí iluminado. Recogerás los '+cells.length+' juntos.':
    (count===1?'¡Solo falta uno!':'¡Bien! Quedan '+count+'.')+' Toca el otro grupo rojo.';
  }else if(!red&&target)tip=target.grp?'Toca otro grupo para juntar los rubíes.':'Toca el poder para seguir recogiendo rubíes.';
  $('#helpline').textContent=tip;
 }else if(n===2){
  const special=G.cells.find(c=>c?.k==='p');
  const power=special?.p==='star'?'la estrella':special?.p==='bomb'?'la bomba':'la dinamita';
  $('#helpline').textContent=special?'Toca '+power+' para recoger más gemas.':
    !G.used?'Toca dos o más azules juntas. Haz lo mismo con las verdes.':
    !G.goal.g[1]?'¡Ya están las azules! Busca ahora grupos verdes.':
    !G.goal.g[2]?'¡Ya están las verdes! Busca ahora grupos azules.':
    'Si tocas un grupo de cinco gemas iguales, creas dinamita.';
 }
 else if(n===3)$('#helpline').textContent=G.goal.r===1?'¡Una roca más! Toca un grupo a su lado.':'Toca un grupo junto a una roca para romperla.';
 else if(n===4)$('#helpline').textContent='Toca grupos debajo de la pepita para bajarla hasta el fondo.';
}
function guideTouch(i){
 if(cur?.lesson!==1||G.used||S.hints===false||armed||!G.cells[i])return true;
 const p=G.cells[i];
 if(p.k==='g'&&p.c===0&&MINA.group(G,i).length>=2)return true;
 if(!MINA.candidates(G).some(a=>a.grp&&G.cells[a.i]?.c===0))return true;
 $('#helpline').textContent='Prueba con uno de los rubíes rojos que brillan.';
 return false;
}
function helpLevels(){
 sheet(`<section class="baseRoom">
  <div class="baseTop">${levelsBack()}<h2>Cómo jugar</h2></div>
  <div class="learnList">
   <p>${U('s-g0')}<span><b>Avanza por la mina</b>Toca un grupo de dos o más gemas iguales. Cumple el objetivo de arriba antes de agotar los movimientos.</span></p>
   <p>${U('s-bomb')}<span><b>Crea poderes</b>Con cinco gemas juntas haces dinamita, con siete una bomba y con nueve una estrella. Toca el poder para activarlo.</span></p>
   <p>${U('s-brain')}<span><b>Gana ayudas</b>Los ejercicios de Mente dan vidas, movimientos y poderes. Puedes jugar sin prisas.</span></p>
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
  <p>Tu objetivo es superar el nivel ${S.lvl}. Estas actividades son opcionales y te dan ventajas para los niveles.</p>
  <div class="learnList">${Journey.milestones.map(m=>`<p>${U(m.icon)}<span><b>${m.title} · ${a[m.id]?'Disponible':'Tras el nivel '+m.at}</b>${m.text}</span></p>`).join('')}</div>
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

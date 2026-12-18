// Un único criterio para el motor, la mochila, la tienda y los premios.
function availablePowers(){
 return sample==='libre'||sample==='arbol'?Object.keys(BOO):Journey.powers(S);
}
const powerOpen=id=>availablePowers().includes(id);
const article=id=>id==='dyn'?'un cohete':id==='pico'?'un pico':id==='vida'?'una vida':'una '+ITEMN[id];
const bestPrize=()=>availablePowers().at(-1)||'pico';
const mindPrize=()=>S.lives<MAXL?'vida':powerOpen('bomb')?'bomb':bestPrize();
const prizeIcon=id=>id==='vida'?'s-heart':BOO[id]?.s||TOOLS[id].ic;
function openPower(k){
 return !DEP()&&!S.rb&&typeof k==='number'&&k===S.lvl?Journey.powerSteps.find(m=>m.at===k):null;
}
function boardHint(){
 if(cur.L.bossHp)return guardHelp();
 if(G.cells.some(c=>c?.k==='p'))return 'Toca un poder para activarlo. Dos poderes vecinos se combinan.';
 if(G.powerTier===0)return 'Toca un grupo de dos o más gemas iguales.';
 if(MINA.candidates(G).some(c=>c.grp&&MINA.powerFor(G,c.grp)))return 'El símbolo del grupo indica qué poder puedes crear.';
 return 'Junta '+G.pw[0]+' gemas iguales para crear un cohete.';
}
function guardMove(){
 if(!G?.goal.b)return null;
 const i=G.cells.findIndex(c=>c?.boss);
 const adjacent=j=>Math.abs(i%G.W-j%G.W)+Math.abs(Math.floor(i/G.W)-Math.floor(j/G.W))===1;
 return MINA.scored(G).find(c=>c.grp?c.grp.some(adjacent):MINA.powerArea(G,c.i,c.p).includes(i));
}
function directionButton(){
 if(!G?.powerTier||!G.talents.rumbo&&!(G.talents.molde&&G.powerTier>=2))return '';
 const name=G.choice==='dyn'?'Cohete':G.choice==='bomb'?'Bomba':'Ajustar';
 const text=G.axis==='dynH'?'Fila':G.axis==='dynV'?'Columna':'';
 return `<button type="button" class="tool ${G.axis||G.choice?'on':''}" id="adjustPower" aria-label="Ajustar poderes${text?', '+text:''}${G.choice?', '+name:''}">
  ${U(G.axis?'s-'+G.axis:G.choice==='bomb'?'s-bomb':'em-forja')}<span>${text||name}</span></button>`;
}
function adjustPowers(){
 if(!G||G.over||busy)return;
 disarm();clearHints();clearTimeout(hintT);
 let axis=G.axis||'',choice=G.choice||'';
 const opts=(key,values,selected)=>`<div class="modeOptions">${values.map(([id,label,icon])=>`<button data-${key}="${id}" aria-pressed="${selected===id}">${U(icon)}${label}</button>`).join('')}</div>`;
 const draw=()=>{
  sheet(`<section class="baseRoom powerPanel">
   <div class="plhead"><h2>Ajustar poderes</h2><button class="x" id="x">Cancelar</button></div>
   ${G.talents.rumbo?`<h3>Dirección del cohete</h3>
    ${opts('axis',[['','Auto','em-forja'],['dynH','Fila','s-dynH'],['dynV','Columna','s-dynV']],axis)}
    <p>Afecta también a los cohetes que ya hay en el tablero.</p>`:''}
   ${G.talents.molde&&G.powerTier>=2?`<h3>Al crear un poder</h3>
    ${opts('choice',[['','El mayor','em-raiz'],['dyn','Cohete','s-dynH'],...(G.powerTier>=3?[['bomb','Bomba','s-bomb']]:[])],choice)}
    <p>Si el grupo permite varios poderes, crearás el que elijas.</p>`:''}
   <button id="setPower" class="roadPlay">Aplicar en este nivel</button>
   <p class="roadNote">Puedes cambiarlo sin gastar movimientos.</p>
  </section>`);
  $('#x').onclick=()=>{closeSheet();applyLesson();idle()};
  for(const b of document.querySelectorAll('.modeOptions button'))b.onclick=()=>{
   if(b.dataset.axis!==undefined)axis=b.dataset.axis;else choice=b.dataset.choice;
   for(const other of b.parentNode.children)other.setAttribute('aria-pressed',String(other===b));
  };
  $('#setPower').onclick=()=>{
   MINA.powerMode(G,axis,choice);
   save();closeSheet();applySnap(G.cells,true);markBig();drawTools();applyLesson();idle();
   const selected=[G.axis==='dynH'?'Cohetes en fila':G.axis==='dynV'?'Cohetes en columna':'',G.choice?'Crear '+article(G.choice):''].filter(Boolean);
   if(!cur.lesson||cur.freeMode||!Lessons.target(MINA,G,cur.lesson).length)$('#helpline').textContent=selected.join(' · ')||'Los grupos vuelven a crear su poder habitual.';
   tone(660,.14,'sine',.055);
  };
 };
 draw();
}

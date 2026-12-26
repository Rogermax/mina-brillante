// Cada cuatro victorias, tres cofres cerrados. Se elige uno y los otros dos se
// abren después: siempre hay los mismos premios, solo cambia dónde están.
// Cuentan las galerías nuevas, los encargos del lago y repetir una galería
// ganando alguna estrella más. Repetir por repetir no llena cofres.
night('cofres','Cofres sorpresa','Cada cuatro victorias eliges uno de tres cofres: jugadas para la galería siguiente o, si te quedan pocas, una luciérnaga.',()=>{
 Object.assign(S,{done:5,stone:13,coins:17,tier:0,chest:4});
 return ()=>openChests(()=>mine(5));
});
const chestEvery=4;
const chestReady=()=>mejora('cofres')&&(S.chest||0)>=chestEvery;
// Se apunta al ganar, antes de guardar. better: ha ganado más estrellas.
function countWin(fresh,better){
 if(!mejora('cofres'))return;
 if(fresh)delete S.lucky;
 if(fresh||better)S.chest=(S.chest||0)+1;
}
// El cofre espera detrás del botón de la ventana de victoria. Si se sale por
// otro lado, sigue lleno para la próxima.
function offerChest(){
 const btn=Q('#continue');
 if(!chestReady()||!dialog.open||!btn)return;
 const next=btn.onclick;
 btn.innerHTML=chestArt(0)+' Elegir un cofre';btn.classList.add('chestNext');
 btn.onclick=()=>openChests(next);
}
const chestTone=['#c8364e','#2f74d6','#23a06b'];
const chestArt=k=>`<svg class="chest" viewBox="0 0 96 84" aria-hidden="true" style="--c:${chestTone[k]}">
 <ellipse cx="48" cy="78" rx="42" ry="5" fill="#0007"/>
 <path class="inside" d="M12 40 18 26H78L84 40Z" fill="#2a1408"/><ellipse class="shineIn" cx="48" cy="38" rx="32" ry="9" fill="#ffe28a"/>
 <path d="M9 38H87V72Q87 77 82 77H14Q9 77 9 72Z" fill="var(--c)" stroke="#2b1609" stroke-width="3"/>
 <path d="M10 60H86V72Q86 76 82 76H14Q10 76 10 72Z" fill="#0003"/>
 <path d="M20 38h9v39h-9zM67 38h9v39h-9zM9 38h78v7H9z" fill="#f0bd58" stroke="#6b3f10" stroke-width="1.5"/>
 <g class="lid"><path d="M9 38Q9 9 32 9H64Q87 9 87 38Z" fill="var(--c)" stroke="#2b1609" stroke-width="3"/>
  <path d="M17 30Q19 15 33 14H52Q30 18 26 32Z" fill="#fff4"/>
  <path d="M20 38Q20 14 31 9H40Q29 16 29 38ZM76 38Q76 14 65 9H56Q67 16 67 38ZM9 31H87V38H9Z" fill="#f0bd58" stroke="#6b3f10" stroke-width="1.5"/>
  <rect x="39" y="28" width="18" height="20" rx="4" fill="#ffd97e" stroke="#6b3f10" stroke-width="2"/><path d="M48 34a3.4 3.4 0 0 1 1.7 6.3V44h-3.4v-3.7A3.4 3.4 0 0 1 48 34Z" fill="#4b2608"/></g></svg>`;
const luckyMoves=[3,5];
function chestPrizes(){
 // Una sola luciérnaga de cada tres premios: las jugadas se ganan sobre todo
 // con los retos de pensar. Con tres guardadas ya no hacen falta más.
 const list=[lightsLeft()<3||S.done>=chapters.length?{bugs:1}:{moves:4},...luckyMoves.map(moves=>S.done<chapters.length?{moves}:{bugs:1})];
 for(let i=2;i;i--){const j=Math.floor(Math.random()*(i+1));[list[i],list[j]]=[list[j],list[i]]}
 return list;
}
const prizeName=p=>p.moves?p.moves+' jugadas':one(p.bugs,'luciérnaga');
const prizeArt=p=>p.moves?'<b>+'+p.moves+'</b><small>jugadas</small>':'<b>+'+p.bugs+'</b>'+icon('glowBug');
function openChests(next){
 const list=chestPrizes();let picked=false;
 sheet('¡Un cofre para ti!',`<div class="chests" role="group" aria-label="Cofres">${list.map((p,k)=>`<button type="button" data-chest="${k}" aria-label="Cofre ${k+1}">${chestArt(k)}<span class="inChest">${prizeArt(p)}</span></button>`).join('')}</div>
  <p id="chestText" aria-live="polite">Elige uno.</p>${mainButton('chestDone','Seguir')}`,()=>{close();next()});
 const done=Q('#chestDone');done.style.visibility='hidden';
 // Ningún cofre sale marcado de antemano.
 const name=Q('#modalName');name.tabIndex=-1;name.focus({preventScroll:true});
 on('#chestDone',()=>{close();next()});
 for(const el of dialog.querySelectorAll('[data-chest]'))el.onclick=async()=>{
  if(picked)return;picked=true;
  const p=list[+el.dataset.chest];
  // Primero se guarda, así cerrar el juego a mitad no pierde ni repite.
  S.chest=Math.max(0,S.chest-chestEvery);
  if(p.moves)S.lucky=p.moves;else keepBook().spent-=p.bugs;
  writeSave();
  const all=[...dialog.querySelectorAll('[data-chest]')];
  all.forEach(b=>b.disabled=true);
  if(motion()){
   tone(170,.16,.07,0,'triangle',120);
   await el.animate([{rotate:'0deg'},{rotate:'-5deg'},{rotate:'5deg'},{rotate:'-4deg'},{rotate:'0deg'}],{duration:380}).finished.catch(()=>{});
  }
  if(!el.isConnected)return;
  el.classList.add('open','mine');chord();
  // Las chispas del tablero quedan por debajo de la ventana, así que el brillo va dentro.
  if(motion())el.insertAdjacentHTML('beforeend','<i class="chestRay" aria-hidden="true"></i>');
  Q('#chestText').textContent=p.moves?'¡'+p.moves+' jugadas más en la galería '+(S.done+1)+'!':'¡'+prizeName(p)+'! '+(p.bugs>1?'Te salvan':'Te salva')+' cuando te quedes sin jugadas.';
  await sleep(motion()?620:150);
  if(!el.isConnected)return;
  all.forEach(b=>b.classList.add('open'));
  done.style.visibility='';done.focus({preventScroll:true});
 };
}
// Las jugadas del cofre esperan hasta superar la galería pendiente.
function useLucky(i){
 if(!mejora('cofres')||!S.lucky||i!==S.done||chapters[i].first)return;
 MINA.addMoves(game,S.lucky);
}

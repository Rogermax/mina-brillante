// Dos caminos al observatorio. El coste del hierro se gana al cruzar el
// puente, de modo que nunca hay que vencer al guardián para poder mejorar.
const gate=workshop+2;
let pairs=null;
function beyond(more){
 if(S.done>gate)return observatory(more);
 const iron=S.tier===2;
 const fight=()=>mine(gate);
 const visit=()=>S.casting?pairGame():ironClass();
 const suggest=!iron&&(S.defeat||S.casting);
 story({kind:'sentinel',kicker:'El paso del norte',title:'El guardián',
  words:iron?'Tu nuevo pico de hierro golpea el triple. Rompe la coraza del guardián.':
   suggest?'Inés puede enseñarte a forjar un pico tres veces más fuerte.':
   'Rompe su coraza. Con piedra necesitarás cohetes. Con hierro será más fácil.',
  action:iron?'Usar el pico de hierro':suggest?S.casting?'Continuar la clase':'Mejorar mi pico':'Probar con piedra',
  start:suggest?visit:fight,
  other:iron?more.other:suggest?'Probar con piedra':'Mejorar mi pico',alt:iron?more.alt:suggest?fight:visit});
}
function suggestIron(){
 if(!S.defeat){S.defeat=true;writeSave()}
 const leave=()=>{clearTurn();home()};
 sheet('¡Sin jugadas!',`<p>La coraza resiste. Tu pico de piedra se queda corto. Inés puede enseñarte a forjar hierro.</p>
  ${mainButton('goSmith','Visitar a Inés')}
  ${mainButton('againNow',game.helped?'Reintentar':'Ganar jugadas','secondary')}
  ${mainButton('leave','Volver al valle','quiet')}`,leave);
 on('#goSmith',()=>{clearTurn();ironClass()});
 on('#againNow',()=>game.helped?retryMine():askHelp());on('#leave',leave);
}
function ironClass(){
 if(S.tier===2||S.done<gate)return;
 if(S.casting)return pairGame();
 story({kind:'smith',kicker:'Inés · Segunda clase',title:'Pico de hierro',
  words:'«Encuentra las parejas de minerales y forjaremos un pico tres veces más fuerte».',
  extra:mats(3,10),action:'Usar los materiales',other:'Volver al valle',alt:home,
  start:()=>{
   if(S.casting||S.coins<10||S.stone<3)return;
   S.coins-=10;S.stone-=3;S.casting=true;
   const deck=[0,0,1,1,2,2,3,3];
   for(let j=deck.length-1;j>0;j--){
    const k=Math.floor(Math.random()*(j+1));[deck[k],deck[j]]=[deck[j],deck[k]];
   }
   S.deck=deck;S.matched=[];writeSave();pairGame();
  }});
}
const card=i=>Q('[data-card="'+i+'"]');
const instructions='Da la vuelta a dos minerales iguales.';
function pairGame(){
 const row=pairs={turn:[],locked:false};
 resize.disconnect();
 const cards=S.deck.map((k,i)=>`<button data-card="${i}" class="memoryCard" aria-label="Carta ${i+1}">
   <span class="cover">${icon('i-compass')}</span><span class="face">${icon('cielo-g'+k)}</span></button>`);
 cards.splice(4,0,`<div class="mould">${tool(2)}</div>`);
 show('forge',`${header('La clase de Inés',true)}
 <div class="play level">
  <section class="info"><h1>Forja el hierro</h1>
   <div class="rhythm" aria-hidden="true">${S.deck.slice(0,4).map(()=>'<i></i>').join('')}</div>
  </section>
  <div class="grid-space"><div class="tray"><div class="cards" role="group" aria-label="Cuatro parejas">${cards.join('')}</div></div></div>
  <section class="under"><div id="hint"></div></section>
 </div>`);
 fit();resize.observe(Q('.grid-space'));on('#back',exitIron);
 hint(instructions);matched();
 root.querySelectorAll('[data-card]').forEach(el=>el.onclick=()=>{
  const i=+el.dataset.card;
  if(row!==pairs||row.locked||row.turn.includes(i)||S.matched.includes(i))return;
  flip(row,i);
 });
}
function face(i,open){
 const el=card(i);
 el.classList.toggle('faceUp',open);
 el.setAttribute('aria-label','Carta '+(i+1)+(open?', '+ORE.gems[S.deck[i]]:''));
}
function matched(){
 for(const i of S.matched){
  face(i,true);const el=card(i);el.classList.add('matched');el.disabled=true;
 }
 root.querySelectorAll('.rhythm i').forEach((el,i)=>el.classList.toggle('ok',i<S.matched.length/2));
}
function exitIron(){
 if(!pairs||pairs.locked)return;
 pairs=null;home();
}
async function flip(row,i){
 face(i,true);row.turn.push(i);tone(311,.16,.09,0,'triangle',468);
 if(row.turn.length===1){hint('Busca su pareja.');return}
 row.locked=true;
 const [a,b]=row.turn;
 if(S.deck[a]!==S.deck[b]){
  hint('Son distintos. Recuerda dónde están.');
  await sleep(1280);face(a,false);face(b,false);await sleep(250);
  hint(instructions);
 }else{
  S.matched.push(a,b);matched();
  const won=S.matched.length===S.deck.length;
  if(won){S.tier=2;S.casting=false;S.deck=null;S.matched=[]}
  writeSave();await sleep(280);
  chord(won?[330,494,660,784,988]:[494,659]);
  for(const n of row.turn)sparks(card(n),['#ffca69','#ffeebb','#82eec7'],12,.88);
  hint(won?'¡Has forjado el pico de hierro!':'¡Pareja encontrada!');
  if(won){
   const el=Q('.mould .tool');
   if(motion())el.animate([{scale:1},{scale:1.55},{scale:1.16}],{duration:900,fill:'forwards'});
   await sleep(1000);
   outcome({won:true,title:'¡Pico de hierro!',art:tool(2),text:'Golpea tres veces más fuerte que el de piedra.',
    action:'Volver al valle',go:()=>{pairs=null;home()}});
   return;
  }
  await sleep(380);
 }
 row.turn=[];row.locked=false;
}
function observatory(more){
 if(!S.stars)return story({kind:'valley',kicker:'El guardián ha caído',title:'El observatorio',
  words:'Con el oro del guardián puedes reparar la cúpula.',extra:mats(0,20),
  action:'Encender el valle',start:async()=>{
   if(S.stars||S.coins<20)return;
   S.stars=true;S.coins-=20;writeSave();busy=true;
   await reveal('.tower','stars','¡Vuelven las estrellas!');
   busy=false;home();
  }});
 if(S.north)return northHome(more);
 const iron=S.tier>=2;
 story({...more,kicker:'El observatorio',title:'El valle brilla',
  words:iron?'El telescopio revela un pasadizo en la roca del río. Ábrelo con hierro.':
   '¡Lo lograste con piedra! Aún puedes aprender a forjar hierro con Inés.',
  action:iron?'Volver a la roca':'Forjar el pico de hierro',
  start:iron?()=>mine(workshop):ironClass});
}

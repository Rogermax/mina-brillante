// Adaptación del Semillero (exgames.js). Cada golpe tiene un número,
// una gema y una nota. No hay reloj ni coste por volver a mirar.
const stepsForHelp=[
 {name:'Fácil',notes:2,turns:2},
 {name:'Media',notes:3,turns:4},
 {name:'Difícil',notes:5,turns:6}
];
let lesson=null;
function phrase(n){
 const seq=[];
 while(seq.length<n){
  const k=Math.floor(Math.random()*4);
  if(k!==seq[seq.length-1])seq.push(k);
 }
 return seq;
}
function payClass(){
 if(S.axe||S.done!==workshop+1)return;
 if(!S.paid){
  if(S.coins<12)return;
  S.coins-=12;S.paid=true;S.song=phrase(3);writeSave();
 }
 anticipate('arboleda');
 rhythm(S.song,home,()=>{
  S.axe=true;S.song=null;writeSave();
  return {message:'¡Has forjado tu hacha!',next:home};
 });
}
function askHelp(d=S.practice){
 const rule=stepsForHelp[d];
 const unlockNext=d===S.practice&&d<stepsForHelp.length-1;
 const back=()=>{clearTurn();home()};
 sheet('Gana más jugadas',`<p>Recuerda el orden de ${rule.notes} golpes.</p>
  ${S.practice?`<div class="pager">
    <button id="prev" class="round" aria-label="Más fácil" ${d?'':'disabled'}>${icon('i-back')}</button>
    <b>${rule.name}</b>
    <button id="next" class="round" aria-label="Más difícil" ${d<S.practice?'':'disabled'}>${icon('i-back')}</button></div>`:''}
  <p class="unlock">${unlockNext?'Acierta para abrir otro reto.':'Puedes repetir sin coste.'}</p>
  ${mainButton('practice','Jugar por +'+rule.turns+' jugadas')}
  <div class="pair">${mainButton('retry','Reiniciar','quiet')}${mainButton('leave','Salir','quiet')}</div>`,back);
 on('#practice',()=>rhythm(phrase(rule.notes),()=>{loadBoard();askHelp(d)},()=>{
  MINA.addMoves(game,rule.turns);game.helped=true;
  const before=S.practice;
  S.practice=Math.max(S.practice,Math.min(stepsForHelp.length-1,d+1));saveTurn();
  return {message:'¡Bien! +'+rule.turns+' jugadas.',next:()=>{
   loadBoard();if(S.practice>before)hint('Nuevo reto disponible. ¡Sigue jugando!');
  }};
 }));
 on('#prev',()=>askHelp(d-1));on('#next',()=>askHelp(d+1));
 on('#retry',retryMine);on('#leave',back);
}
function stopRhythm(){
 if(!lesson||lesson.won)return;
 const go=lesson.back;lesson=null;go();
}
function rhythm(seq,back,reward){
 const row=lesson={seq,back,phase:'show',index:0,run:0,won:false};
 resize.disconnect();
 show('forge',`${header(game?'Jugadas extra':'La clase de Inés',true)}
 <div class="play lesson">
  <section class="info"><h1>La fragua</h1>
   <div class="rhythm" aria-hidden="true">${seq.map(()=>'<i></i>').join('')}</div>
  </section>
  <div class="grid-space"><div class="tray"><div class="pads" aria-label="Gemas de la fragua" role="group">
   ${[0,1,2,3].map(n=>`<button class="pad" aria-label="${n+1}, ${ORE.gems[n]}" data-note="${n}">${icon('cielo-g'+n,'gem')}<span>${n+1}</span></button>`).join('')}
  </div></div></div>
  <section class="under">
   <div id="hint"></div>${mainButton('listen',icon('i-again')+' Ver otra vez','secondary')}
  </section>
 </div>`);
 const buttons=[...root.querySelectorAll('.pad')],marks=[...root.querySelectorAll('.rhythm i')];
 fit();resize.observe(Q('.grid-space'));on('#back',stopRhythm);
 const ready=enabled=>{
  buttons.forEach(el=>{el.disabled=!enabled});
  Q('#listen').disabled=!enabled;
 };
 const clear=()=>buttons.forEach(p=>p.classList.remove('lit','miss'));
 const note=k=>{
  buttons[k].classList.add('lit');forgeNote(k);
 };
 async function watch(slow){
  if(row!==lesson||row.won)return;
  const run=++row.run;
  const playing=()=>row===lesson&&run===row.run;
  row.phase='show';row.index=0;ready(false);clear();
  marks.forEach(m=>m.className='');
  hint('Mira el orden de los '+seq.length+' golpes.');
  await sleep(900);
  for(const [j,k]of seq.entries()){
   if(!playing())return;
   marks[j].className='seen';note(k);live('Golpe '+(j+1)+'. '+(k+1));
   await sleep(slow?910:685);
   if(!playing())return;
   clear();await sleep(slow?360:290);
  }
  if(!playing())return;
  marks.forEach(m=>m.className='');row.phase='repeat';ready(true);
  hint('Ahora tú. Repite el mismo orden.');
 }
 on('#listen',()=>watch(true));
 buttons.forEach((pad,k)=>pad.onclick=async()=>{
  if(lesson!==row||row.phase!=='repeat')return;
  clear();
  const expected=seq[row.index];
  if(k!==expected){
   ready(false);row.phase='miss';
   pad.classList.add('miss');buttons[expected].classList.add('lit');
   hint('Tocaba el '+(expected+1)+'. Vamos otra vez.');tone(206,.34,.06,0,'triangle',152);
   await sleep(1650);
   if(lesson===row)watch(true);
   return;
  }
  note(k);marks[row.index++].className='ok';sparks(pad,[shine[k],'#fff4af'],9,.6);
  if(row.index<seq.length){
   const count=row.index,run=row.run;
   setTimeout(()=>{if(lesson===row&&row.run===run&&row.index===count&&row.phase==='repeat')clear()},310);
   return;
  }
  row.phase='win';row.won=true;ready(false);
  const {message,next}=reward();
  hint(message);sparks(pad,['#ffdb85','#fff9ec'],24,1.3);
  await sleep(290);buttons.forEach(el=>el.classList.add('lit'));chord();
  await sleep(1380);
  if(lesson===row){lesson=null;next()}
 });
 watch(false);
}

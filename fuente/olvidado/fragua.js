// Adaptación del Semillero (exgames.js). Cada golpe tiene un número,
// una gema y una nota. No hay reloj ni coste por volver a mirar.
const stepsForHelp=[
 {name:'Fácil',notes:2,tools:2,turns:2},
 {name:'Media',notes:3,tools:3,turns:4},
 {name:'Difícil',notes:5,tools:4,turns:6}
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
  return {message:'¡Has forjado tu hacha!',art:tool(1,true),text:'Ya puedes cortar troncos en la arboleda.',action:'Volver al valle',next:home};
 });
}
// Un único rescate por partida. Los retos comparten la dificultad
// desbloqueada y los premios. Se guarda cada tablero por separado.
// Juega con las pistas hasta que la siguiente gana.
function playUntilLast(g){
 for(let i=ORE.suggest(g)[0];ORE.breaks(g,MINA.group(g,i)).length<g.goal.r;i=ORE.suggest(g)[0])ORE.tap(g,i);
}
function previewHelp(){
 const photo=photoPreviews.includes(chapterPreview),d=(photo?photoPreviews:orderPreviews).indexOf(chapterPreview);
 Object.assign(S,{done:3,stone:6,coins:8,practice:2,helpLevel:d,helpMode:photo?'photo':'order',prints:0});
 const trial=ORE.create(chapters[3],0);
 trial.index=3;
 // El siguiente toque rompería lo que queda, pero no hay jugadas.
 playUntilLast(trial);
 trial.moves=0;trial.over=true;
 S.active=MINA.snapshot(trial);
}
function helpPicture(){
 const pending=game?.rescue;
 if(pending){
  const scene=pending.art??pending.photo0?.id??pending.photo1?.id??pending.photo2?.id;
  if(scene!=null)return scene;
 }
 if(photoPreviews.includes(chapterPreview))return [0,1,7][photoPreviews.indexOf(chapterPreview)];
 const ids=availablePhotos(),b=book();
 return ids.find(id=>!b.pages.includes(id))??(ids.length?ids[(S.prints||0)%ids.length]:0);
}
// Los retos se turnan. Tomás entra en la rueda después de su clase.
const helpNames={echo:'memoria',photo:'postal',order:'Tomás',table:'gemas',word:'palabra'};
const helpRound=()=>['photo','echo',...(knowsTomas()?['order']:[]),...(knowsTable()?['table']:[]),...(knowsWord()?['word']:[])];
const nextHelp=mode=>{const list=helpRound();return list[(list.indexOf(mode)+1)%list.length]};
function askHelp(d=S.helpLevel??S.practice,mode=S.helpMode||'echo'){
 if(!helpRound().includes(mode))mode='photo';
 const rule=stepsForHelp[d],photo=mode==='photo';
 const back=()=>{clearTurn();home()};
 const level=S.practice?`<div class="pager">
    <button id="prev" class="round" aria-label="Más fácil" ${d?'':'disabled'}>${icon('i-back')}</button>
    <b>${rule.name}</b>
    <button id="next" class="round" aria-label="Más difícil" ${d<S.practice?'':'disabled'}>${icon('i-back')}</button></div>`:'';
 const other=nextHelp(mode),order=mode==='order';
 const task=mode==='word'?'Ordena '+['5','6 o 7','8 o 9'][d]+' letras':mode==='table'?'Coloca '+[7,9,11][d]+' gemas en la mesa':order?'Dale '+rule.tools+' herramientas a Tomás':photo?'Ordena '+(d+2)**2+' piezas':'Recuerda '+rule.notes+' golpes';
 sheet('¡Sin jugadas!',`<p class="shortfall">${stillLeft(game)} Gana más y sigue donde estabas.</p>
 <div class="challenge">
  ${order?'<span class="echoIcon tomas"></span>':mode==='word'?'<span class="echoIcon abc">Abc</span>':mode==='table'?'<span class="echoIcon mini4">'+[0,1,2,3].map(c=>icon('cielo-g'+c)).join('')+'</span>':photo?picture(helpPicture()):'<span class="echoIcon">'+icon('cielo-g0')+icon('cielo-g1')+'</span>'}
  <div><b>${task}</b><button id="changeTask">Cambiar a ${helpNames[other]}</button></div>
 </div>
 ${level}
 ${mainButton('practice','Jugar por +'+rule.turns+' jugadas')}
 <div class="pair">${mainButton('retry','Reiniciar','quiet')}${mainButton('leave','Salir','quiet')}</div>`,back);
 Q('#practice').focus({preventScroll:true});
 const select=(next,type,focus)=>{
  askHelp(next,type);
  const el=Q(focus);(el.disabled?Q('#practice'):el).focus({preventScroll:true});
  live(({photo:'Postal. ',order:'Tomás. ',table:'Mesa de gemas. ',word:'Palabra. '}[type]||'Fragua. ')+stepsForHelp[next].turns+' jugadas.');
 };
 on('#changeTask',()=>select(d,other,'#changeTask'));
 on('#practice',()=>beginHelp(d,mode));
 on('#prev',()=>select(d-1,mode,'#prev'));on('#next',()=>select(d+1,mode,'#next'));
 on('#retry',retryMine);on('#leave',back);
}
function beginHelp(level,mode){
 const g=game;
 if(!g?.over||g.win||g.helped||level<0||level>S.practice)return;
 const photo=mode==='photo',order=mode==='order',rule=stepsForHelp[level];
 const draft=g.rescue??={};
 Object.assign(draft,{level,mode,playing:true});
 if(photo)draft.art??=helpPicture();
 const task=draft[mode+level]??=(photo?newPostcard(helpPicture(),level):mode==='table'?TABLE.create(level):mode==='word'?newWord(level):order?ORDER.random(rule.tools):phrase(rule.notes));
 saveTurn();
 const back=()=>{
  draft.playing=false;saveTurn();loadBoard();askHelp(level,mode);
 };
 const reward=()=>{
  MINA.addMoves(g,rule.turns);g.helped=true;delete g.rescue;
  const before=S.practice;
  S.practice=Math.max(S.practice,Math.min(stepsForHelp.length-1,level+1));
  S.helpLevel=before===level?S.practice:level;
  S.helpMode=nextHelp(mode);
  const fresh=photo&&collectPhoto(task.id);
  if(photo)S.prints=(S.prints||0)+1;
  saveTurn();
  return {message:'Ganas '+rule.turns+' jugadas. Sigue donde estabas.',action:'Volver a la mina',next:()=>{
   loadBoard();
   hint(fresh?'¡Postal en tu álbum! Ganas una luciérnaga.':S.practice>before?'¡Has desbloqueado un reto más difícil!':'¡Tienes '+rule.turns+' jugadas más!');
  }};
 };
 if(mode==='table')return startTable(task,back,reward,saveTurn);
 if(mode==='word')return startWord(task,back,reward,saveTurn);
 if(order)return startOrder(task,back,reward);
 if(!photo)return rhythm(task,back,reward);
 mountPhoto(task,{heading:'Por '+rule.turns+' jugadas',backLabel:'Volver a los retos',back,change:won=>won?reward():saveTurn()});
}
function stopRhythm(){
 if(!lesson||lesson.won)return;
 const go=lesson.back;lesson=null;go();
}
function rhythm(seq,back,reward,heading=game?'Jugadas extra':'La clase de Inés'){
 const row=lesson={seq,back,phase:'show',index:0,run:0,won:false};
 resize.disconnect();
 show('forge',`${header(heading,true)}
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
   hint('Tocaba el '+(expected+1)+'.');tone(206,.34,.06,0,'triangle',152);
   await sleep(1250);
   if(lesson===row)outcome({title:'Ese no era',text:'Tocaba el '+(expected+1)+'. Mira los golpes y prueba otra vez.',
    action:'Ver otra vez',go:()=>watch(true),other:game?'Volver a los retos':'Volver al valle',alt:stopRhythm});
   return;
  }
  note(k);marks[row.index++].className='ok';sparks(pad,[shine[k],'#fff4af'],9,.6);
  if(row.index<seq.length){
   const count=row.index,run=row.run;
   setTimeout(()=>{if(lesson===row&&row.run===run&&row.index===count&&row.phase==='repeat')clear()},310);
   return;
  }
  row.phase='win';row.won=true;ready(false);
  const {message,next,text,art,action}=reward();
  hint('¡Muy bien!');sparks(pad,['#ffdb85','#fff9ec'],24,1.3);
  await sleep(290);buttons.forEach(el=>el.classList.add('lit'));chord();
  await sleep(800);
  if(lesson===row)outcome({won:true,title:text?message:'¡Lo has conseguido!',text:text||message,art,action,
   go:()=>{lesson=null;next()}});
 });
 watch(false);
}

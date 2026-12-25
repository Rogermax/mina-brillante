// Los dos primeros retos utilizan los motores del juego. En memoria el jugador decide cuándo ocultar las caras.
const rounds=new Map();
// No guardamos los efectos ni la ayuda abierta, solo los tableros que se pueden continuar.
function packRounds(){
 const out={};
 for(const [id,r] of rounds){
  if(id===0)out[id]={snapshot:MINA.snapshot(r.board),lit:r.lit||null};
  if(id===1)out[id]={pipes:r.board.pipes,locked:r.board.locked};
  if(id===2)out[id]={cards:r.cards,study:r.study,matched:r.matched,shown:r.shown};
 }
 return out;
}
function loadRounds(state,kept){
 if(!kept)return;
 const valid=(xs,n)=>Array.isArray(xs)&&new Set(xs).size===xs.length&&xs.every(x=>Number.isInteger(x)&&x>=0&&x<n);
 for(const q of V.sites){
  const k=kept[q.id];
  if(!k||state.won.includes(q.id)||!state.dug.includes(q.spot))continue;
  try{
   if(q.id===0){
    const board=MINA.resume(k.snapshot);
    if(board?.W!==5||board?.H!==5||board.win||!board.cells.every(c=>c&&(c.k==='g'||c.k==='p')))continue;
    board.powerTier=Journey.powers(Journey.read(Journey.gameKey)).length;
    rounds.set(0,{board,lit:valid(k.lit,25)?k.lit:null});
   }else if(q.id===1){
    const board=Rooms.water(2);
    if(!Array.isArray(k.pipes)||k.pipes.length!==9||!valid(k.locked,9))continue;
    const mask=(n,j)=>((n<<j)|(n>>4-j))&15;
    if(!k.pipes.every((m,i)=>[0,1,2,3].some(j=>m===mask(board.goal[i],j))))continue;
    if(!board.locked.every(i=>k.locked.includes(i))||!k.locked.every(i=>k.pipes[i]===board.goal[i]))continue;
    board.pipes=k.pipes;board.locked=k.locked;
    if(Rooms.flood(board).size<9)rounds.set(1,{board});
   }else{
    if(!Array.isArray(k.cards)||k.cards.length!==8||![0,1,2,4].every(n=>k.cards.filter(x=>x===n).length===2))continue;
    if(!valid(k.matched,8)||k.matched.length===8||k.matched.length%2||!k.matched.every((v,i)=>k.cards[v]===k.cards[k.matched[i^1]]))continue;
    if(!valid(k.shown,8)||k.shown.length>2||k.shown.some(i=>k.matched.includes(i)))continue;
    rounds.set(2,{cards:k.cards,study:!!k.study,matched:k.matched,shown:k.shown});
   }
  }catch(e){/* Una ronda dañada se puede volver a iniciar sin perder las obras. */}
 }
}
function makeRound(id){
 if(id===0)return {board:MINA.newGame({moves:10,map:Array(5).fill('.....'),goals:{gems:{0:9}},colors:4},{seed:96,powerTier:Journey.powers(Journey.read(Journey.gameKey)).length})};
 if(id===1)return {board:Rooms.water(2)};
 const cards=[0,1,2,4,0,1,2,4];
 do{
  for(let i=7;i>0;i--){const j=Math.floor(Math.random()*(i+1));[cards[j],cards[i]]=[cards[i],cards[j]]}
 }while(cards.every((v,i)=>v===cards[i%4]));
 return {cards,study:true,shown:[],matched:[]};
}
function launch(id){
 const q=V.sites[id];
 if(!q||!s.dug.includes(q.spot)||s.won.includes(id))return;
 selected=id;page='reto';
 if(!rounds.has(id))rounds.set(id,makeRound(id));
 save();draw();window.scrollTo(0,0);
 outOfTurns();
}
const colors=['rubí','zafiro','esmeralda','topacio','amatista'];
const powers={bomb:'bomba',dynH:'cohete horizontal',dynV:'cohete vertical',star:'estrella'};
function gemBoard(r){
 const g=r.board;
 const tiles=g.cells.map((c,i)=>{
  const gem=c.k==='g',name=gem?colors[c.c]:powers[c.p],size=gem?MINA.group(g,i).length:0;
  const label=`Fila ${1+Math.floor(i/g.W)}, columna ${1+i%g.W}. ${name}${gem?', grupo de '+size:''}`;
  return `<button class="gem ${r.lit?.includes(i)?'shine':''} ${r.fresh?.has(c.id)?'new':''}" data-do="move" data-v="${i}" aria-label="${label}" ${g.over?'disabled':''}>${ic(gem?'s-g'+c.c:'s-'+c.p)}</button>`;
 }).join('');
 return `<div class="grid jewels">${tiles}</div>`;
}
function pipesBoard(r){
 const g=r.board,filled=Rooms.flood(g);
 return `<div class="grid pipes">${g.pipes.map((mask,i)=>{
  const d=['M50 50V0','M50 50H100','M50 50V100','M50 50H0'].filter((_,j)=>mask&1<<j).join('');
  const orientation=['arriba','derecha','abajo','izquierda'].filter((_,j)=>mask&1<<j).join(', ');
  const spin=!g.locked.includes(i),spring=i===g.spring,wet=filled.has(i);
  return `<button data-do="move" data-v="${i}" class="pipe ${wet?'filled':''} ${spin?'turnable':''}" aria-label="Tramo ${i+1}. ${wet?'Con agua':'Seco'}. ${orientation}. ${spin?'Girar':'Fijo'}" ${spin?'':'disabled'}>
   <svg viewBox="0 0 100 100" aria-hidden="true"><path d="${d}" class="rim"/><path d="${d}" class="flow"/>
   <circle cx="50" cy="50" r="13" class="joint"/>
   ${spring?'<path d="M50 20C40 37 31 44 31 55A19 19 0 0 0 69 55Q69 47 50 20Z" fill="#befeff" stroke="#075060" stroke-width="4"/>':''}
   ${spin?'<path d="M70 24a11 11 0 1 1 14 6M82 21l-1 10 10 2" fill="none" stroke="#ffe0a6" stroke-width="3.5"/>':''}</svg>
  </button>`;
 }).join('')}</div>`;
}
function memoryBoard(r){
 return `<div class="grid memory">${r.cards.map((v,i)=>{
  const found=r.matched.includes(i),up=r.study||r.shown.includes(i)||found;
  return `<button data-do="move" data-v="${i}" class="card ${found?'matched':up?'open':''}" ${found||r.study?'disabled':''} aria-label="Carta ${i+1}${up?', '+colors[v]:', oculta'}">
  ${ic(up?'s-g'+v:'em-raiz')}${found?ic('i-check','tick'):''}</button>`
 }).join('')}</div>`;
}
function challenge(){
 const id=selected,q=V.sites[id],r=rounds.get(id),g=r.board;
 let desc=['Toca grupos de dos o más rubíes.','Gira los tubos hasta llevar agua a todos.','Memoriza las gemas y ocúltalas.'][id],status='',controls='',board='';
 if(id===0){
  board=gemBoard(r);status=`${ic('s-g0')} ${Math.max(g.goal.g[0],0)} por recoger <span>${g.moves} ${g.moves===1?'jugada':'jugadas'}</span>`;
  if(g.over&&!g.win){
   desc='Suma para ganar cinco jugadas.';
   controls=action('again','Repetir prueba','quiet');
  }else if(g.used&&g.cells.some(c=>c.k==='p'))desc='Toca un poder para activarlo.';
 }else if(id===1){
  board=pipesBoard(r);status=`${ic('i-mill')} ${Rooms.flood(g).size} de 9 con agua`;
 }else{
  board=memoryBoard(r);status=`${ic('i-glass')} ${r.matched.length/2} de 4 parejas`;
  if(r.study)controls=action('hideCards','Ocultar y jugar','primary');
  else desc=r.shown.length===2?'Son distintas. Toca otra carta.':'Toca dos gemas iguales.';
 }
 const help=id===0&&g.over?'Ganar 5 jugadas':id===1?'Encajar un tramo':id===2?'Ver las cartas':'Pista y 5 jugadas';
 return frame(`<div class="scene game game${id}">${board}</div>`,
  `<h1>${q.level}</h1>
   <div class="score">${status}</div>
   <p class="description" id="tip">${desc}</p>
   <div class="buttons">${controls}
   ${id!==2||!r.study?action('help',ic('s-brain')+help,id===0&&g.over?'primary':'soft'):''}
   </div>`);
}
function move(i){
 const r=rounds.get(selected);if(!r||page!=='reto')return;
 if(selected===0){
  const g=r.board;if(g.over||!g.cells[i])return;
  const before=new Set(g.cells.map(c=>c.id)),frames=MINA.tap(g,i);
  if(!frames){note('Toca dos o más gemas iguales que estén juntas.');return}
  r.lit=null;r.fresh=new Set(g.cells.filter(c=>!before.has(c.id)).map(c=>c.id));
  sound('gem');
  if(g.win)return claim(0);
 }else if(selected===1){
  if(!Rooms.rotate(r.board,i))return;
  sound('tick');
  if(Rooms.flood(r.board).size===9)return claim(1);
 }else{
  if(r.study||r.matched.includes(i)||r.shown.length===1&&r.shown[0]===i)return;
  if(r.shown.length===2)r.shown=[];
  r.shown.push(i);sound('tick');
  if(r.shown.length===2){
   if(r.cards[r.shown[0]]===r.cards[r.shown[1]]){
    r.matched.push(...r.shown);r.shown=[];sound('gem');
    if(r.matched.length===8)return claim(2);
   }
  }
 }
 save();draw();
 if(selected===0&&r.board.over)setTimeout(outOfTurns,650);
}
function claim(id){
 if(!V.win(s,id))return;
 // Se muestra la última conexión, gema o pareja antes de enseñar el premio.
 draw();rounds.delete(id);save();sound('win');
 const stage=$('#stage'),game=$('.scene.game');
 stage.querySelectorAll('button').forEach(button=>button.disabled=true);
 game.classList.add('finished');
 game.insertAdjacentHTML('beforeend','<div class="miniSuccess" role="status">¡Prueba superada!</div>');
 setTimeout(()=>{
  if(!game.isConnected||page!=='reto'||id!==selected)return;
  showPrize(id);
 },reduce()?1350:1970);
}
function showPrize(id){
 const q=V.sites[id];page='valle';selected=id;draw();window.scrollTo(0,0);
 modal(`<div class="medal">${ic('i-'+q.icon)}</div><p class="eyebrow">Prueba superada</p>
  <h2 id="modalName">${q.object}</h2><p>${q.ready}</p><div class="checkRow">${amount(q.earn,true)}<span>${s.coins} en total</span></div>
  ${action('close','Ver la obra','primary')}${id===0?'':action('mine','Seguir excavando','textButton')}`);
 spark('reward');
}
// Sin jugadas. La ventana dice qué ha faltado y ofrece seguir o repetir.
function outOfTurns(){
 const r=rounds.get(0),g=r?.board;
 if(page!=='reto'||selected!==0||!g?.over||g.win)return;
 const n=Math.max(g.goal.g[0],0);
 modal(`<div class="medal">${ic('s-g0')}</div><p class="eyebrow">Fin del intento</p>
  <h2 id="modalName">¡Sin jugadas!</h2><p>${n===1?'Falta un rubí':'Faltan '+n+' rubíes'}. Haz una suma y sigue donde estabas.</p>
  ${action('help','Ganar 5 jugadas','primary')}${action('again','Repetir prueba','quiet')}${action('valley','Volver al valle','textButton')}`);
}
// Las ayudas se obtienen jugando. La suma no tiene reloj ni penalización.
let sum=null;
function mind(){
 if(page!=='reto')return;
 const start=2+Math.floor(Math.random()*5),nums=[start,start+1,start+4,start+6,start+9];
 const a=Math.floor(Math.random()*2),b=2+Math.floor(Math.random()*3);
 sum={nums,target:nums[a]+nums[b],picked:[],id:selected};
 for(let i=4;i>0;i--){const j=Math.floor(Math.random()*(i+1));[nums[i],nums[j]]=[nums[j],nums[i]]}
 modal(`<div class="medal">${ic('s-brain')}</div><p class="eyebrow">Mente</p>
 <h2 id="modalName">Suma ${sum.target}</h2>
 <p>Toca dos números que sumen ${sum.target} para ${['ganar cinco jugadas y una pista','encajar una tubería','volver a ver las cartas'][selected]}.</p>
 <div class="numbers">${sum.nums.map((n,i)=>action('digit',n,'digit',i)).join('')}</div>
 <p id="sumNote" role="status">Sin límite de tiempo</p>${action('close','Volver a la prueba','quiet')}`);
}
function digit(idx){
 if(!sum||page!=='reto'||sum.id!==selected)return;
 const a=sum.picked;
 if(a.length>=2)a.length=0;
 if(a.includes(idx))a.splice(a.indexOf(idx),1);else a.push(idx);
 document.querySelectorAll('.digit').forEach((el,i)=>el.setAttribute('aria-pressed',String(a.includes(i))));
 const feedback=$('#sumNote');
 if(a.length!==2){feedback.textContent=a.length?sum.nums[a[0]]+' + … = '+sum.target:'Elige dos números';return}
 const [x,y]=a.map(i=>sum.nums[i]);
 if(x+y!==sum.target){feedback.textContent=`${x} + ${y} = ${x+y}. Prueba otra vez.`;return}
 sum=null;hideModal();
 if(!s.help.includes(selected))s.help.push(selected);
 const r=rounds.get(selected);sound('win');
 if(selected===0){
  MINA.addMoves(r.board,5);
  const c=MINA.scored(r.board)[0];r.lit=c.grp||[c.i];r.fresh=null;
  note('Cinco jugadas más. Prueba el grupo iluminado.');
 }else if(selected===1){
  const g=r.board,i=g.pipes.findIndex((v,i)=>v!==g.goal[i]);
  if(i>=0){g.pipes[i]=g.goal[i];g.locked.push(i)}
  if(Rooms.flood(g).size===9)return claim(1);
  note('Una tubería ha encajado.');
 }else{r.study=true;r.shown=[]}
 save();draw();window.scrollTo(0,0);
}

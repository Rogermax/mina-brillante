// Cada prueba tiene tres rondas. La dificultad se guarda por juego.
const PRUEBAS=['parejas','ruta','cambio'];
const figuras=['s-g0','s-g1','s-g2','s-g3','s-g4','s-heart','s-lamp','s-cart'];
const nombres=['Rubí','Zafiro','Esmeralda','Topacio','Amatista','Corazón','Farol','Vagoneta'];
function parejas(st,d,done){
 const n=d<3?3:d<6?4:d<10?6:8;
 const ids=shuffle(figuras.map((_,i)=>i)).slice(0,n);
 const deck=shuffle([...ids,...ids]);
 let first=null,left=n,errors=d<4?3:d<9?2:1,locked=true;
 st.innerHTML=`<p class="q">Recuerda las parejas</p>
  <div class="puzzle memorySet" style="--cols:${n===3?3:4};--rows:${n===3?2:n/2}">${deck.map(id=>`<button disabled aria-label="${nombres[id]}">${U(figuras[id])}</button>`).join('')}</div>
  <div class="memoryFooter"><button class="btn green">Ocultar y jugar</button>
   <div class="memoryCount" role="status" hidden></div></div>`;
 const cards=[...st.querySelectorAll('.puzzle button')],q=st.querySelector('.q'),meter=st.querySelector('.memoryCount');
 const flip=(i,up)=>{
  const b=cards[i];
  b.innerHTML=up?U(figuras[deck[i]]):U('em-raiz');
  b.className=up?'open':'covered';
  b.disabled=up;
  b.ariaLabel=up?nombres[deck[i]]:'Carta '+(i+1);
  if(!RM)b.animate([{transform:'perspective(520px) rotateY(-80deg)'},{transform:'perspective(520px) rotateY(0deg)'}],{duration:225,easing:'ease-out'});
 };
 const status=()=>{
  q.textContent=left?'Busca dos iguales':'¡Todas las parejas!';
  meter.innerHTML=`<span>Parejas <b>${n-left} / ${n}</b></span><span>${errors?'Fallos libres':'Sin fallos libres'} ${errors?' <b>'+errors+'</b>':''}</span>`;
 };
 st.querySelector('.btn').onclick=e=>{
  e.currentTarget.hidden=true;meter.hidden=false;
  cards.forEach((b,i)=>flip(i,false));status();locked=false;
 };
 cards.forEach((b,i)=>b.onclick=()=>{
  if(locked||b.disabled)return;
  flip(i,true);
  if(first===null){first=i;return}
  const a=first;first=null;
  if(deck[a]===deck[i]){
   cards[a].className=b.className='matched';left--;status();tone(780);
   if(!RM)for(const card of [cards[a],b])card.animate([{filter:'brightness(1)'},{filter:'brightness(1.35)'},{filter:'brightness(1)'}],{delay:160,duration:280});
   if(!left){locked=true;done(true)}
  }else if(!errors){
   locked=true;cards.forEach((c,j)=>{if(!c.disabled)flip(j,true)});
   cards[a].className=b.className='miss';done(false,'Estas dos eran distintas. Mira dónde estaban sus parejas.');
  }else{
   locked=true;errors--;q.textContent='Son distintas';
   setTimeout(()=>{if(!st.isConnected)return;flip(a,false);flip(i,false);status();locked=false},1300);
  }
 });
}
function makeChange(d){
 const count=d<3?2:d<7?3:d<12?4:5;
 const values=shuffle(Array.from({length:d<3?9:d<5?16:30},(_,i)=>i+1)).slice(0,count+4);
 const solution=values.slice(0,count);
 return {values:shuffle(values),solution,count,target:solution.reduce((s,v)=>s+v,0)};
}
function cambio(st,d,done){
 const {values,solution,count,target}=makeChange(d);
 st.innerHTML=`<p class="q">Suma ${target} con ${count} fichas</p>
 <div class="puzzle tokens" style="--cols:3">${values.map(v=>`<button aria-pressed="false">${v}</button>`).join('')}</div>
 <div class="sum" aria-live="polite"></div><button class="btn green" disabled>Comprobar</button>`;
 const bs=[...st.querySelectorAll('.tokens button')],check=st.querySelector('.btn');
 const chosen=new Set();
 const update=()=>{
  st.querySelector('.sum').textContent=[...chosen].join(' + ')||'Elige las fichas';
  bs.forEach((b,i)=>{b.setAttribute('aria-pressed',chosen.has(values[i]));b.disabled=chosen.size===count&&!chosen.has(values[i])});
  check.disabled=chosen.size!==count;
 };
 bs.forEach((b,i)=>b.onclick=()=>{const v=values[i];if(!chosen.delete(v))chosen.add(v);update()});
 update();
 check.onclick=()=>{
  check.disabled=true;bs.forEach(b=>b.disabled=true);
  const sum=[...chosen].reduce((s,v)=>s+v,0);
  done(sum===target,`Suman ${sum}. Una solución es ${solution.join(' + ')} = ${target}.`);
 };
}

function adjacent(i,n){
 const x=i%n,y=Math.floor(i/n);
 return [x>0?i-1:-1,x<n-1?i+1:-1,y>0?i-n:-1,y<n-1?i+n:-1].filter(j=>j>=0);
}
// Búsqueda en anchura. Se puede volver a pasar por una casilla con más gemas.
function solveRoute({n,start,exit,rocks,gems}){
 const bits=i=>gems.includes(i)?1<<gems.indexOf(i):0;
 const queue=[{path:[start],mask:0}],seen=new Set();
 for(const {path,mask} of queue){
  const i=path[path.length-1],key=i+mask*n*n;
  if(seen.has(key))continue;
  seen.add(key);
  if(i===exit&&mask===(1<<gems.length)-1)return path;
  for(const j of adjacent(i,n))if(!rocks.includes(j))queue.push({path:[...path,j],mask:mask|bits(j)});
 }
}
function makeRoute(d){
 const n=d<3?3:d<7?4:5,amount=d<4?1:d<9?2:3;
 for(let tries=0;;tries++){
  const [start,exit,...rest]=shuffle(Array.from({length:n*n},(_,i)=>i));
  const map={n,start,exit,gems:rest.slice(0,amount),rocks:tries>=40?[]:rest.slice(amount,amount+Math.min(n+1,Math.ceil(d/2)))};
  const path=solveRoute(map);
  if(path&&(path.length>n||tries>=40))return {...map,path};
 }
}
function ruta(st,d,done){
 const {n,start,exit,rocks,gems,path}=makeRoute(d);
 const walk=[start];
 st.innerHTML=`<p class="q"></p><div class="puzzle route" style="--cols:${n}">${'<button></button>'.repeat(n*n)}</div>
 <div class="routeActions"><button class="btn ghost">Deshacer</button><button class="btn blue">Ver solución</button></div>`;
 const cells=[...st.querySelectorAll('.puzzle button')],q=st.querySelector('.q');
 const [undo,help]=st.querySelectorAll('.routeActions button');
 const draw=()=>{
  help.dataset.confirm='';help.textContent='Ver solución';
  const pos=walk[walk.length-1],left=path.length-walk.length,found=gems.filter(i=>walk.includes(i)).length;
  q.textContent=`Gemas ${found}/${gems.length} · Pasos ${left}`;
  undo.disabled=walk.length===1;
  cells.forEach((b,i)=>{
   const rock=rocks.includes(i),gem=gems.includes(i)&&!walk.includes(i);
   const id=i===pos?'s-cart':rock?'s-rocks':gem?'s-g0':i===exit?'s-chest':null;
   const name=i===pos?'Vagoneta':rock?'Roca':gem?'Rubí':i===exit?'Cofre':'Camino';
   b.ariaLabel=`${name}, fila ${1+Math.floor(i/n)}, columna ${1+i%n}`;
   b.disabled=!left||rock||!adjacent(pos,n).includes(i);
   b.className=i===pos?'here':rock?'rock':walk.includes(i)?'visited':'';
   b.innerHTML=id?U(id):walk.includes(i)?'•':'';
  });
  if(pos===exit&&found===gems.length){
   undo.disabled=help.disabled=true;done(true);
  }else if(!left)q.textContent='Sin pasos. Prueba a deshacer.';
  else if(pos===exit)q.textContent=`Faltan gemas · Pasos ${left}`;
 };
 cells.forEach((b,i)=>b.onclick=()=>{walk.push(i);draw()});
 undo.onclick=()=>{walk.pop();draw()};
 help.onclick=()=>{
  if(help.dataset.confirm!=='yes'){help.dataset.confirm='yes';help.textContent='¿Saltar ronda?';return}
  undo.disabled=help.disabled=true;
  cells.forEach((b,i)=>{b.disabled=true;b.innerHTML=path.map((j,k)=>j===i?k:'').filter(k=>k!=='').join('·');b.className=path.includes(i)?'visited':'rock'});
  q.textContent='Del 0 al '+(path.length-1);
  done(false,'Los números indican el orden de los pasos.');
 };
 draw();
}
Object.assign(GAMES,{
 parejas:{n:'Parejas',area:'Memoria visual',rounds:3,how:'Mira las cartas el tiempo que quieras. Ocúltalas y destapa dos iguales cada vez. Encuentra todas las parejas.',round:parejas},
 ruta:{n:'La vagoneta',area:'Planificación',rounds:3,how:'Recoge los rubíes y termina en el cofre. Toca una casilla vecina iluminada para avanzar. Puedes deshacer pasos.',round:ruta},
 cambio:{n:'Suma exacta',area:'Cálculo mental',rounds:3,how:'Elige las fichas que suman la cantidad indicada. Toca otra vez una ficha para quitarla.',round:cambio}
});
PRUEBAS.forEach((k,i)=>{GKEYS.push(k);ICON[k]=U(['s-g2','s-cart','s-coin'][i]).replace('<svg ','<svg class="gi" ')});

// El recorrido se conserva entre días. Repetir un juego da su premio, pero
// para completar la expedición hay que superar tres juegos diferentes.
function markTrial(id){
 if(S.lamps.includes(id))return 'Ya tienes este farol. Prueba otro juego para encender el siguiente.';
 S.lamps.push(id);
 if(S.lamps.length<3)return `¡Farol encendido! Llevas ${S.lamps.length} de 3.`;
 S.lamps=[];S.trips++;giveItem('iman',1);
 return `¡Expedición ${S.trips} completa! Ganas también un imán.`;
}
function lanterns(){
 return `<div class="lanterns"><div>${[0,1,2].map(i=>`<span class="${S.lamps[i]?'lit':''}">${U('s-lamp')}</span>`).join('')}</div>
 <div><b>Expedición ${S.trips+1} · ${S.lamps.length}/3</b><br>Tres juegos distintos te dan un imán.</div></div>`;
}
function training(reward=mindPrize(),fromRail=false){
 regen();newDay();
 const pool=availablePowers();
 const items={vida:{s:'s-heart',n:'Vida'},...Object.fromEntries(pool.map(id=>[id,BOO[id]]))};
 if(!pool.length)items.pico={s:'s-pico',n:'Pico'};
 if(!items[reward]||reward==='vida'&&S.lives>=MAXL)reward=mindPrize();
 const reason=article(reward);
 sheet(`<button class="x" id="x">Cerrar</button><h2 class="mindTitle">Mente</h2>
  ${fromRail?'<div class="railPrompt">Completa un reto para ganar una señal para el tren y el premio que elijas.</div>':''}
  ${lanterns()}
  <h3 class="mindSub">¿Qué quieres ganar?</h3>
  <div class="rewards" style="--count:${Object.keys(items).length}">${Object.entries(items).map(([id,it])=>`<button data-reward="${id}" aria-pressed="${id===reward}" ${id==='vida'&&S.lives>=MAXL?'disabled':''}>${U(it.s)}<span>${it.n}<small>${id==='vida'?S.lives+'/'+MAXL:'× '+(S.bo[id]??S.inv[id])}</small></span></button>`).join('')}</div>
  <h3 class="mindSub">Elige un juego</h3>
  ${gameMenu()}
  <button class="btn ghost" id="dailyLink">Cofre del día · ${S.chest===today()?'abierto':Math.min(3,S.exDone)+'/3'}</button>`);
 $('#x').onclick=fromRail?openRail:closeSheet;
 $('#dailyLink').onclick=dailyPrize;
 document.querySelectorAll('[data-reward]').forEach(b=>b.onclick=()=>training(b.dataset.reward,fromRail));
 bindGames(id=>exercise(reason,()=>{
  if(reward!=='vida')giveItem(reward,1);
  else return grantLife();
 },()=>training(reward,fromRail),false,id,fromRail?'rail':true));
}
function grantLife(){
 regen();
 if(S.lives>=MAXL){const alt=mindPrize();giveItem(alt,1);return article(alt)+' porque ya tienes todas las vidas'}
 const gain=talents().balsamo&&S.lives+2<=MAXL?2:1;
 S.lives+=gain;regen();
 if(gain===2)return 'dos vidas';
}
function gameMenu(moves=false){
 const tile=k=>{
  const {tier}=Challenges.status(k,S.ex[k]);
  const note=moves?'Nivel '+tier+' · +'+Challenges.reward(tier,rescueBonus())+' mov.':
   S.lamps.includes(k)?'✓ Farol encendido':'Nivel '+tier;
  return `<button data-game="${k}">${ICON[k]}<span><b>${GAMES[k].n}</b><small>${note}</small></span></button>`;
 };
 return `<div class="gameMenu">${PRUEBAS.map(tile).join('')}</div>
 <details class="otherGames"><summary>Otros juegos (${GKEYS.length-PRUEBAS.length})</summary><div class="gameMenu">${GKEYS.filter(k=>!PRUEBAS.includes(k)).map(tile).join('')}</div></details>`;
}
function bindGames(fn){
 document.querySelectorAll('[data-game]').forEach(b=>b.onclick=()=>fn(b.dataset.game));
}
function pickGame(reason,onPass,after,resume,moves=false){
 const title=moves?'Ganar movimientos':'Juegos';
 sheet(`<section class="gameChoices"><button class="x" id="x">Volver</button><h2 class="mindTitle">${title}</h2>
  <p class="center">${moves?'Elige un juego. Podrás ajustar su dificultad.':'Para ganar '+reason}</p>
  ${moves?'':lanterns()}${gameMenu(moves)}</section>`);
 $('#x').onclick=()=>leaveExercise({resume,after});
 bindGames(id=>exercise(reason,onPass,after,resume,id,false,moves));
}
function leaveExercise(R){
 run=null;closeSheet();
 if(R.resume&&G&&G.over&&!G.win)endLevel();
 else if(R.after)R.after();
}

// Número de jugadas para el trofeo, sin cambiar los movimientos de la partida.
const goldMoves=[5,9,5,5,11,11,8,18,9,14,13,20,7,11,23,10,32,13,13,12,10,11,28,14,22,8,22,25,17,14];
function goldTarget(k,L){
 if(!DEP()&&goldMoves[k-1])return goldMoves[k-1];
 return Math.max(1,Math.ceil(L.moves*(L.cls==='E'?.7:L.cls==='N'?.85:1)));
}
const goldKey=k=>DEP()+'-'+k;
function awardGold(k,L,used){
 if(typeof k!=='number')return '';
 const key=goldKey(k),limit=goldTarget(k,L),prev=S.records[key];
 S.records[key]=Math.min(used,prev??Infinity);
 if(used<=limit&&(prev===undefined||prev>limit)){
  addPE(2);
  return `¡Trofeo de oro! ${used} de ${limit} jugadas. +2 puntos de esfuerzo.`;
 }
 return `${used} jugadas · Tu mejor marca es ${S.records[key]}. ${S.records[key]<=limit?'Ya tienes el oro.':'Oro en '+limit+' o menos.'}`;
}
function dailyPrize(){
 sheet(`<section class="baseRoom">
  <div class="baseTop">${levelsBack()}<h2>Cofre del día</h2></div>
  <div class="daily" id="daily"></div>
  <button class="roadLink" id="toMind">Volver a Mente</button>
 </section>`);
 $('#x').onclick=closeSheet;
 $('#toMind').onclick=mindRoom;
 drawDaily();
}

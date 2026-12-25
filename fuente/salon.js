// Salón de juegos. Cada partida tiene su propio tablero y su avance se guarda por turno.
const ROOM_INFO={
 agua:{name:'Acueductos',newBoard:Rooms.water,undo:Rooms.undoWater,icon:'rose',prize:'una reparación'},
 astro:{name:'Astrolabio',newBoard:Rooms.stars,undo:Rooms.undoStars,icon:'orbit',prize:'una nueva distribución con una pista'}
};
const ASTROS=[
 ['Sol','#ffd05c'],['Luna','#b6ddff'],['Saturno','#f5ae81'],['Estrella','#ffef9f'],
 ['Cometa','#ffa8a4'],['Telescopio','#89f4d0'],['Cristal','#74ddff'],['Abeto','#a9e480'],
 ['Rayo','#ffc567'],['Navío','#afa6ff'],['Reloj','#f2a4e5'],['Gota','#70e7ef']
];
function gamesGallery(){
 const games=[
  ['evMo','cobre','Mosaico','Encaja piezas y completa líneas.',S.mosaic?.score?fmt(S.mosaic.score)+' puntos':''],
  ['evWater','mapa','Acueductos','Orienta los canales para llevar el agua.',roomProgress('agua')],
  ['evSky','cielo','Astrolabio','Retira parejas y descubre las capas.',roomProgress('astro')]
 ];
 return `<div class="gallery">${games.map(([id,style,title,desc,state])=>
  `<button id="${id}" data-game-style="${style}"><span><strong>${title}</strong>${desc}${state?`<small>${state}</small>`:''}</span><i aria-hidden="true">›</i></button>`).join('')}</div>`;
}
function roomProgress(id){
 const r=S.rooms?.[id];
 return r?`Nivel ${r.level} · ${r.stars} ★`:'';
}
function waterFace(pipe,wet,spring,movable,teaching){
 const path=['M50 50V-1','M50 50H101','M50 50V101','M50 50H-1'].filter((_,d)=>pipe&(1<<d)).join('');
 const end=(pipe&(pipe-1))===0;
 return `<svg viewBox="0 0 100 100" aria-hidden="true">
  <rect x="1" y="1" width="98" height="98" rx="8" fill="url(#stone-face)"/>
  <rect x="5" y="5" width="90" height="90" rx="5" stroke="${movable?'#854c20':'#bb965c'}" fill="none" stroke-width="${movable?3:1.5}"/>
  <g stroke-linecap="round" fill="none">
   <path d="${path}" stroke="#856233" stroke-width="38"/>
   <path d="${path}" stroke="#fbe8ab" stroke-width="33"/>
   <path d="${path}" stroke="#4f391e" stroke-width="28"/>
   <path d="${path}" stroke="${wet?'#047c89':'#a48e6c'}" stroke-width="23"/>
   ${wet?`<path d="${path}" stroke="#85faf5" stroke-width="8"/><path class="current" d="${path}" stroke="#edfffe" stroke-width="4" stroke-dasharray="6 21"/>`:''}
  </g>
  ${spring?`<circle cx="50" cy="50" r="32" fill="url(#aqua-source)" stroke="#ffedaa" stroke-width="4"/><use href="#astro11" x="24" y="23" width="52" height="52" fill="#eafffe"/>`:
     end?`<circle cx="50" cy="50" r="13" fill="${wet?'#91fdf2':'#866b4d'}" stroke="#fff1ba" stroke-width="3"/>`:''}
  ${movable&&!teaching?'':movable?'<g transform="translate(82 18)"><circle r="14" fill="#813822"/><path d="M7 0a7 7 0 1 1-3-6M5-10l1 6-7 1" stroke="#fff1ca" stroke-width="2.7" fill="none"/></g>':
   '<g fill="#947140"><circle cx="11" cy="11" r="3"/><circle cx="89" cy="89" r="3"/></g>'}
 </svg>`;
}
function drawWater(b,wet){
 return b.pipes.map((p,i)=>{
  const spring=i===b.spring,movable=p!==15&&!b.locked.includes(i);
  const exits=['arriba','derecha','abajo','izquierda'].filter((_,d)=>p&(1<<d)).join(', ');
  return `<button class="canal" data-pos="${i}" ${movable?'':'disabled'}
   aria-label="${spring?'Manantial':wet.has(i)?'Con agua':'Seco'} · ${exits}${movable?' · Girar':' · Fijo'}">${waterFace(p,wet.has(i),spring,movable,b.level<=2)}</button>`;
 }).join('');
}
function drawSky(b,selected){
 const free=Rooms.opens(b);
 return b.pieces.map((v,i)=>{
  if(v<0)return '';
  const {x,y,z}=b.slots[i],[name,color]=ASTROS[v],open=free.includes(i);
  return `<button class="tessera layer${z} ${b.guide?.includes(i)?'guided':''}" data-pos="${i}" aria-pressed="${i===selected}" ${open?'':'disabled'}
   style="left:${50*x/b.w}%;top:${50*y/b.h}%;z-index:${z+1};--tone:${color};--h:${z}"
   aria-label="${name}, fila ${y/2+1}, columna ${x/2+1}, capa ${z+1}, ${open?'libre':'tapada'}">
   <span>${U('astro'+v)}</span></button>`;
 }).join('');
}
function room(id){
 S.rooms=S.rooms||{};
 const r=S.rooms[id]||(S.rooms[id]={level:1,stars:0});
 const t=ROOM_INFO[id],water=id==='agua';
 if(!r.board||r.board.level!==r.level)r.board=t.newBoard(r.level);
 const b=r.board;
 let selected=-1;
 const again=()=>room(id);
 const solved=()=>water?Rooms.flood(b).size===b.pipes.length:b.pieces.every(v=>v<0);
 function complete(board){
  // Cobro único e inmediato. Cerrar la pestaña durante la celebración
  // no repite los puntos ni obliga a resolver de nuevo el tablero.
  if(r.board!==b)return;
  const stars=Rooms.rating(id,b),coins=10+stars*5,pe=stars;
  r.stars+=stars;r.level++;r.board=null;
  addPE(pe);S.coins+=coins;railwayEarn('brain');save();hud();winS();
  const verdict=water?'El agua llega a todos los canales.':'Has retirado todas las parejas.';
  if(board){
   const salon=board.closest('.salon');
   salon.querySelectorAll('button').forEach(button=>button.disabled=true);
   board.classList.add('finished');
   const message=$('#roomMessage');
   message.textContent=verdict;
   const ribbon=document.createElement('div');
   ribbon.className='miniSuccess';ribbon.setAttribute('role','status');
   ribbon.textContent='¡Nivel superado!';
   board.parentElement.appendChild(ribbon);
   if(!RM&&water){
    for(const channel of board.children){
     const n=+channel.dataset.pos;
     const dist=Math.abs(n%b.n-b.spring%b.n)+Math.abs(Math.floor(n/b.n)-Math.floor(b.spring/b.n));
     channel.animate([{filter:'brightness(1)'},{filter:'brightness(1.26)'},{filter:'brightness(1)'}],{duration:400,delay:140+dist*55});
    }
   }
   setTimeout(()=>{
    if(!board.isConnected||$('#ov').hidden)return;
    showReward();
   },RM?1350:1970);
  }else showReward();
  function showReward(){
  sheet(`<section class="roomResult">
    <div class="roomWin ${id}"><div>${U(t.icon)}</div><h2>${t.name} · ${b.level}</h2></div>
    <div class="roomAwards">
     <div class="roomStars" aria-label="${stars} de 3 estrellas">${'★'.repeat(stars)}<span>${'☆'.repeat(3-stars)}</span></div>
     <p class="center"><b>+${pe} PE · +${coins} monedas</b>${sample||!course().train?'':'<br>+1 señal para el tren'}</p>
     <button class="roadPlay" id="roomNext">Jugar el nivel ${r.level}</button>
     <button class="roadLink" id="roomBack">Otros juegos</button>
     <button class="roadLink" id="x">Volver a la mina</button>
    </div></section>`);
  $('#roomNext').onclick=again;$('#roomBack').onclick=miniRoom;$('#x').onclick=closeSheet;
  }
 }
 save();
 sheet(`<div class="salon ${id}">
   <div class="salonHead"><div><small>Nivel ${b.level} · ${r.stars} ★</small><h2>${t.name}</h2></div><button class="x" id="x">Cerrar</button></div>
   <div class="roomMeter" id="roomMeter"></div>
   <div class="roomFrame" style="--ratio:${b.n?1:b.w/b.h}"><div role="group" aria-label="Tablero de ${t.name}" id="roomBoard" style="--cols:${b.n||b.w};--rows:${b.n||b.h}"></div></div>
   <div class="roomMessage" aria-live="polite" id="roomMessage"></div>
   <div class="roomBar">
    <button id="roomUndo" class="btn ghost">Deshacer</button>
    <button id="roomHint" class="btn blue">Ayuda</button>
   </div>
   <div class="roomBar">
    <button id="roomReset">Reiniciar</button><button id="roomOther">Otros juegos</button>
   </div></div>`);
 const board=$('#roomBoard');
 function repaint(msg='',focus=-1){
  if(r.board!==b||!board.isConnected)return;
  const final=solved();
  const wet=water?Rooms.flood(b):null,n=water?wet.size:b.pieces.filter(v=>v>=0).length/2;
  const pairs=!water&&Rooms.pairs(b).length;
  board.innerHTML=water?drawWater(b,wet):drawSky(b,selected);
  $('#roomUndo').disabled=b.history.length===0;
  $('#roomMeter').innerHTML=water?`<b>${n} de ${b.pipes.length} con agua</b><span>${(b.used||0)+b.history.length} giros</span>`:
    `<b>${n} ${n===1?'pareja':'parejas'}</b><span>${final?'Completado':pairs?'Hay jugada':'Sin jugadas'}</span>`;
  const rule=water?(b.level<=2?'Gira los tubos con flecha.':'Lleva agua a todos los tubos.'):
    !pairs?'Deshaz una jugada o pide ayuda.':selected>=0?'Busca otra ficha de '+ASTROS[b.pieces[selected]][0].toLowerCase()+'.':
    b.guide?'Toca las dos fichas marcadas.':'Toca dos fichas iluminadas iguales.';
  $('#roomMessage').textContent=msg||rule;
  if(final)return complete(board);
  if(!water&&!pairs)setTimeout(()=>{
   if(!board.isConnected||r.board!==b||Rooms.pairs(b).length)return;
   verdict({title:'No quedan parejas libres',text:'Deshaz una jugada o pide ayuda para seguir.',
    buttons:[...b.history.length?[['skyUndo','Deshacer una jugada',()=>$('#roomUndo').click()]]:[],['skyHelp','Pedir ayuda',()=>$('#roomHint').click()]]});
  },700);
  if(focus>=0)board.querySelector(`[data-pos="${focus}"]:enabled`)?.focus({preventScroll:true});
  save();
 }
 board.onclick=e=>{
  const button=e.target.closest('button[data-pos]');
  if(!button||button.disabled||r.board!==b)return;
  const i=+button.dataset.pos,focus=e.detail===0?i:-1;
  if(water){
   const before=Rooms.flood(b).size;
   if(!Rooms.rotate(b,i))return;
   const after=Rooms.flood(b).size;
   tone(after>before?554:277,.14,'sine',.085);
   if(after>before)tone(830,.18,'sine',.065,.08);
   repaint('',focus);
   const item=board.querySelector(`[data-pos="${i}"] svg`);
   if(!RM&&item?.animate)item.animate([{transform:'rotate(-90deg)'},{transform:'rotate(0)'}],{duration:180,easing:'ease-out'});
   return;
  }
  if(selected===i){selected=-1;repaint('',focus);return}
  if(selected>=0&&Rooms.match(b,selected,i)){
   const last=solved(),pair=[board.querySelector(`[data-pos="${selected}"]`),button];
   selected=-1;tone(523,.22);tone(784,.27,'sine',.065,.09);
   repaint('',focus===-1?-1:Rooms.opens(b)[0]);
   // Conserva una copia visual de las dos fichas mientras se descubre la capa inferior.
   for(const el of pair){
    const ghost=el.querySelector('span');
    el.removeAttribute('data-pos');el.className='matchedTile';
    el.inert=true;el.setAttribute('aria-hidden','true');el.setAttribute('aria-pressed','true');
    board.appendChild(el);
    if(!RM)ghost.animate([{filter:'brightness(1.1)'},{filter:'brightness(1.5)',transform:'scale(1.06)',offset:.42},{opacity:0,transform:'scale(.64)'}],{duration:last?580:290,easing:'ease-out',fill:'forwards'});
    setTimeout(()=>el.remove(),last?580:290);
   }
   return;
  }
  const msg=selected>=0?'Son distintas. Prueba otra.':'';
  selected=i;tone(392,.11,'sine',.07);repaint(msg,focus);
 };
 $('#roomUndo').onclick=()=>{if(t.undo(b)){selected=-1;repaint('Jugada deshecha.')}};
 $('#roomHint').onclick=()=>{
  sheet(`<h2>${water?'Reparar canales':'Ordenar el cielo'}</h2>
   <p>${water?'Resuelve un ejercicio para fijar hasta tres tubos.':'Resuelve un ejercicio para mezclar las fichas y ver una pareja.'}</p>
   <p class="sub">Con ayuda ganas una estrella. Solo podrás deshacer los pasos nuevos.</p>
   <button id="getHint" class="btn green">Ver ejercicio</button><button class="btn ghost" id="x">Volver a la partida</button>`);
  $('#x').onclick=again;
  $('#getHint').onclick=()=>exercise(t.prize,()=>{
   if(water)Rooms.helpWater(b);else Rooms.helpStars(b);
  },again);
 };
 $('#roomReset').onclick=()=>{
  sheet(`<h2>¿Empezar de nuevo?</h2><p>Solo se reinicia este tablero.</p>
   <button class="btn blue" id="restart">Reiniciar el nivel ${b.level}</button><button class="btn ghost" id="x">Seguir jugando</button>`);
  $('#x').onclick=again;$('#restart').onclick=()=>{r.board=null;again()};
 };
 $('#x').onclick=closeSheet;$('#roomOther').onclick=miniRoom;
 repaint();
}

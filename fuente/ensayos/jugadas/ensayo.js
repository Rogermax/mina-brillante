const Q=s=>document.querySelector(s),stage=Q('#stage'),dialog=Q('#dialog');
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const sleep=t=>new Promise(r=>setTimeout(r,t));
const brain=PENSAR(JUGADAS,Math.random);
const art=name=>`<svg viewBox="0 0 100 100" aria-hidden="true"><use href="#${name}"/></svg>`;
const names=['rubí','zafiro','esmeralda','topacio','amatista'];
const many=['rubíes','zafiros','esmeraldas','topacios','amatistas'];
const g=(c,v=1)=>({k:'g',c,v}),r=(n,c=null)=>({k:'r',n,c}),p=kind=>({k:'p',p:kind});
const WAYS={
 suma:{title:'Junta fuerza',text:'Las gemas se juntan donde tocas y suman. La roca pide un número.',
  demo:[g(0,5),g(0,3),r(8),g(1)],
  lose:'Para una roca grande, junta varias veces el mismo color y acércalo.',
  start:'Toca un grupo. Se junta en una sola gema donde tocas.',
  hint:'Llega al número de la roca tocándola con un color.'},
 color:{title:'Cada roca, su color',text:'La roca solo se rompe con gemas de su color. Quita otras para que caigan a su lado.',
  demo:[r(3,1),g(1),g(1),g(1)],
  lose:'Guarda el color que pide la roca y quita lo que hay debajo para bajarlo.',
  start:'Junta al lado de cada roca las gemas de su color.',
  hint:'El número de la roca dice cuántas gemas juntas necesita.'},
 poder:{title:'Poderes que se suman',text:'Las gemas solas no rompen roca. Cuatro dan un cohete y seis, una bomba. Dos juntos pegan mucho más.',
  demo:[p('h'),p('b'),r(3),g(2)],
  lose:'Coloca el cohete en la línea de las rocas. Dos poderes pegados golpean 3.',
  start:'Junta 4 gemas en fila para crear un cohete donde tocas.',
  hint:'Fila de 4: cohete tumbado. Columna de 4: cohete de pie. Con 6: bomba.'}
};
const done=new Set();
let game=null,way='',level=0,busy=false,held=null,turn=0;
function piece(c){
 if(!c)return '';
 const num=n=>`<span class="num">${n}</span>`;
 if(c.k==='r')return `<div class="piece rock ${c.c!=null?'tinted':''}">${art('ore')}${c.c!=null?`<div class="seed">${art('cielo-g'+c.c)}</div>`:''}${num(c.n)}</div>`;
 if(c.k==='p')return `<div class="piece ${c.p}">${art(c.p==='b'?'seaBomb':'beamRocket')}</div>`;
 return `<div class="piece">${art('cielo-g'+c.c)}${c.v>1?num(c.v):''}</div>`;
}
function label(c){
 if(c.k==='r')return 'Roca '+c.n+(c.c!=null?' de '+names[c.c]:'');
 if(c.k==='p')return c.p==='b'?'Bomba':c.p==='h'?'Cohete horizontal':'Cohete vertical';
 return names[c.c]+(c.v>1?' de '+c.v:'');
}
let ac;
function tone(f,d=.16,vol=.07,wait=0,end=f){
 try{
  ac??=new (window.AudioContext||window.webkitAudioContext)();
  const t=ac.currentTime+wait,o=ac.createOscillator(),v=ac.createGain();
  o.type='triangle';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+d);
  v.gain.setValueAtTime(vol,t);v.gain.exponentialRampToValueAtTime(.0001,t+d);
  o.connect(v);v.connect(ac.destination);o.start(t);o.stop(t+d);
 }catch{}
}
function home(){
 game=null;turn++;
 stage.innerHTML=`<header class="intro"><h1>Tres maneras de jugar</h1><p>El mismo tablero con tres reglas distintas. Empieza cada una por el 1.</p></header>
 ${Object.entries(WAYS).map(([id,w])=>`<section class="way"><div class="demo" aria-hidden="true">${w.demo.map(c=>`<div class="cell">${piece(c)}</div>`).join('')}</div>
  <h2>${w.title}</h2><p>${w.text}</p>
  <div class="boards">${TABLEROS[id].map((_,i)=>`<button data-way="${id}" data-level="${i}" class="${done.has(id+i)?'done':''}" aria-label="${w.title}, tablero ${i+1}${done.has(id+i)?', superado':''}">${i+1}</button>`).join('')}</div></section>`).join('')}`;
 stage.querySelectorAll('[data-way]').forEach(b=>b.onclick=()=>play(b.dataset.way,+b.dataset.level));
 scrollTo(0,0);
}
function play(id,n){
 way=id;level=n;busy=false;turn++;
 // El primer tablero es siempre el mismo. En los demás cambia la caída.
 game=JUGADAS.create(TABLEROS[id][n],n?Math.floor(Math.random()*2**31):7);
 stage.innerHTML=`<header class="bar"><button class="round" id="back" aria-label="Volver"><svg viewBox="0 0 24 24"><use href="#i-back"/></svg></button><b>${WAYS[id].title} · ${n+1}</b></header>
 <div class="status"><span>Rocas<b id="left"></b></span><span id="movesBox">Jugadas<b id="moves"></b></span></div>
 <div class="field"><p class="soon">Las siguientes en caer</p><div class="coming" aria-hidden="true"></div><div class="tray"><div id="board" role="group" aria-label="Tablero"></div></div></div>
 <div id="hint"></div>
 <div class="pair"><button class="quiet" id="tip">Pista</button><button class="quiet" id="again">Empezar de nuevo</button></div>`;
 Q('#back').onclick=home;
 Q('#again').onclick=()=>play(way,level);
 Q('#tip').onclick=tip;
 draw();say(WAYS[id].start);scrollTo(0,0);
 const board=Q('#board');
 // Al apretar se ve lo que va a pasar. Si se suelta en otro sitio, no cuenta.
 const at=e=>{const el=document.elementFromPoint(e.clientX,e.clientY)?.closest('#board [data-i]');return el?+el.dataset.i:null};
 board.onpointerdown=e=>{if(busy||!e.isPrimary)return;held=at(e);preview(held)};
 board.onpointermove=e=>{if(held==null)return;const i=at(e);if(i!==held){held=null;preview(null)}};
 board.onpointerup=e=>{const i=held;held=null;preview(null);if(i!=null&&i===at(e))move(i)};
 board.onpointercancel=()=>{held=null;preview(null)};
 board.onclick=e=>{const b=e.target.closest('[data-i]');if(b&&!e.detail)move(+b.dataset.i)};
}
const cell=i=>Q(`#board [data-i="${i}"]`);
const say=text=>{Q('#hint').textContent=text;Q('#live').textContent=text};
function draw(before){
 const old=new Map((before||[]).map((c,i)=>[c?.id,i]));
 Q('#board').innerHTML=game.cells.map((c,i)=>`<button class="cell" data-i="${i}" aria-label="${label(c)}">${piece(c)}</button>`).join('');
 Q('.coming').innerHTML=game.next.map(c=>`<div class="cell">${art('cielo-g'+c.c)}</div>`).join('');
 Q('#left').textContent=game.left;Q('#moves').textContent=game.moves;
 Q('#movesBox').classList.toggle('low',game.moves<=3);
 if(before&&!calm)game.cells.forEach((c,i)=>{
  const from=old.get(c.id);if(from===i)return;
  const rows=from==null?Math.floor(i/game.W)+1:Math.floor(i/game.W)-Math.floor(from/game.W);
  cell(i).firstElementChild.animate([{transform:`translateY(${-rows*106}%)`},{transform:'translateY(4%)',offset:.82},{transform:'none'}],
   {duration:190+rows*32,easing:'cubic-bezier(.4,0,.6,1)'});
 });
}
function preview(i){
 stage.querySelectorAll('.held,.reach,.will').forEach(el=>el.classList.remove('held','reach','will'));
 if(i==null||!game)return;
 const c=game.cells[i];
 if(c.k==='p'){
  const b=JUGADAS.blast(game,i);
  b.area.forEach(j=>cell(j).classList.add('reach'));
  [i,...b.mates].forEach(j=>cell(j).classList.add('held'));
  b.area.filter(j=>game.cells[j].k==='r').forEach(j=>cell(j).classList.add('will'));
  say('Golpea '+b.power+'.');return;
 }
 const part=JUGADAS.group(game,i);if(part.length<2)return;
 part.forEach(j=>cell(j).classList.add('held'));
 const hits=JUGADAS.hits(game,part);
 hits.forEach(j=>cell(j).classList.add('will'));
 if(way==='suma')say('Suman '+JUGADAS.sum(game,part)+(hits.length?'. ¡Rompe la roca!':'.'));
 else if(way==='color')say(part.length+' '+many[c.c]+(hits.length?'. ¡Rompe la roca!':'.'));
 else{const m=JUGADAS.powerFor(game,part);say(m==='b'?'Dará una bomba.':m==='h'?'Dará un cohete tumbado.':m?'Dará un cohete de pie.':part.length+' gemas. Con 4 sale un cohete.')}
}
function tip(){
 if(busy||game.over)return;
 const i=brain.piensa(game);
 stage.querySelectorAll('.cue').forEach(el=>el.classList.remove('cue'));
 cell(i).classList.add('cue');say('Prueba a tocar aquí.');
}
function bits(el,colors,n){
 if(calm)return;
 const b=el.getBoundingClientRect();
 for(let k=0;k<n;k++){
  const s=document.createElement('i'),a=Math.random()*6.3,d=b.width*(.4+Math.random()*.9),w=4+Math.random()*6;
  s.className='bit';s.style.cssText=`left:${b.left+b.width/2}px;top:${b.top+b.height/2}px;width:${w}px;height:${w}px;background:${colors[k%colors.length]}`;
  document.body.append(s);
  s.animate([{transform:'none'},{transform:`translate(${Math.cos(a)*d}px,${Math.sin(a)*d}px) rotate(200deg)`,opacity:.9,offset:.6},
   {transform:`translate(${Math.cos(a)*d*1.2}px,${Math.sin(a)*d+b.height*.7}px) rotate(400deg)`,opacity:0}],{duration:480+Math.random()*200}).onfinish=()=>s.remove();
 }
}
const shine=['#ff7770','#65caff','#50ecaf','#ffdc6b','#eaabff'];
async function burst(e,before){
 if(calm)return sleep(90);
 const at=cell(e.at).getBoundingClientRect();
 if(e.kind){
  const box=e.area.map(j=>cell(j).getBoundingClientRect());
  // Las cruces se dibujan como dos franjas.
  const bands=e.kind==='hv'||e.kind==='hb'?[box.filter(b=>Math.abs(b.top-at.top)<at.height*(e.kind==='hb'?1.5:.5)),box.filter(b=>Math.abs(b.left-at.left)<at.width*(e.kind==='hb'?1.5:.5))]:[box];
  for(const band of bands){
   const l=Math.min(...band.map(b=>b.left)),t=Math.min(...band.map(b=>b.top)),R=Math.max(...band.map(b=>b.right)),B=Math.max(...band.map(b=>b.bottom));
   const s=document.createElement('i');s.className='beam';s.style.cssText=`left:${l}px;top:${t}px;width:${R-l}px;height:${B-t}px;transform-origin:${at.left+at.width/2-l}px ${at.top+at.height/2-t}px`;
   document.body.append(s);s.animate([{transform:'scale(.1)',opacity:1},{transform:'none',opacity:.85,offset:.45},{transform:'none',opacity:0}],{duration:420}).onfinish=()=>s.remove();
  }
  tone(e.kind==='h'||e.kind==='v'?320:150,.4,.14,0,e.kind==='h'||e.kind==='v'?1100:45);
 }else tone(330+Math.min(e.group.length,10)*40,.2,.09);
 for(const j of e.group){
  const el=cell(j).firstElementChild,c=before[j];if(!el)continue;
  const b=cell(j).getBoundingClientRect(),into=e.fused||e.made;
  if(into&&j!==e.at)el.animate([{transform:'none'},{transform:`translate(${at.left-b.left}px,${at.top-b.top}px) scale(.5)`}],{duration:210,fill:'forwards',easing:'ease-in'});
  else if(!into){el.animate([{transform:'none'},{transform:'scale(1.15)',offset:.3},{transform:'scale(.1)',opacity:0}],{duration:200,fill:'forwards'});if(c?.k==='g')bits(cell(j),[shine[c.c],'#fff6db'],5)}
 }
 await sleep(e.fused||e.made?210:120);
 e.hit.forEach((h,k)=>{
  const el=cell(h.i);
  tone(130+k*40,.25,.16,k*.04,50);
  bits(el,['#fee493','#ac9781','#ffb438','#786061'],h.gone?16:7);
  if(h.gone)el.firstElementChild?.animate([{filter:'brightness(2.4)'},{transform:'scale(.1) rotate(20deg)',opacity:0}],{duration:210,fill:'forwards'});
 });
 await sleep(e.hit.length?230:60);
}
async function move(i){
 if(busy||!game||game.over)return;
 const before=game.cells.map(c=>c&&{...c}),mine=turn,events=JUGADAS.tap(game,i);
 if(!events){
  const c=game.cells[i];
  say(c.k==='r'?(way==='poder'?'La roca se rompe con cohetes y bombas.':way==='color'?`Pide ${c.n} ${many[c.c]} juntos a su lado.`:`Pide ${c.n} de fuerza a su lado.`):'Está sola. Toca dos o más iguales juntas.');
  tone(175,.1,.06);return;
 }
 busy=true;
 for(const e of events){await burst(e,before);if(mine!==turn)return}
 draw(before);
 const e=events[0],broken=events.reduce((n,x)=>n+x.hit.filter(h=>h.gone).length,0);
 say(broken>1?`¡${broken} rocas de un golpe!`:broken?'¡Roca rota!':e.fused?`Ya tienes ${e.total}. Júntala con más de su color.`:
  e.made?'Tócalo para lanzarlo, o deja otro a su lado.':WAYS[way].hint);
 if(e.fused||e.made)cell(game.cells.findIndex(c=>e.made?c.k==='p'&&!before.some(b=>b?.id===c.id):c.id===before[i].id))
  ?.firstElementChild.animate([{scale:.6},{scale:1.2},{scale:1}],{duration:300});
 await sleep(calm?60:260);
 if(mine!==turn)return;
 busy=false;
 if(game.over){busy=true;await sleep(500);if(mine===turn)finish()}
}
function finish(){
 const last=level===TABLEROS[way].length-1,w=WAYS[way];
 if(game.win){done.add(way+level);[392,494,587,784].forEach((f,i)=>tone(f,.5,.09,i*.09))}else tone(206,.35,.08,0,150);
 dialog.innerHTML=game.win?`<h2 id="result">¡Has roto todas las rocas!</h2><p>${game.moves?'Te '+(game.moves===1?'ha sobrado 1 jugada.':'han sobrado '+game.moves+' jugadas.'):'Con la última jugada.'}</p>
  <button class="primary" id="go">${last?'Probar otra manera':'Siguiente tablero'}</button>${last?'':'<button class="quiet" id="other">Elegir otra manera</button>'}`:
  `<h2 id="result">Te has quedado sin jugadas</h2><p>${game.left===1?'Faltaba 1 roca.':'Faltaban '+game.left+' rocas.'} ${w.lose}</p>
  <button class="primary" id="go">Intentarlo otra vez</button><button class="quiet" id="other">Elegir otra manera</button>`;
 const buttons=[...dialog.querySelectorAll('button')];
 // Un toque rápido no debe cerrar la ventana sin leerla.
 buttons.forEach(b=>b.disabled=true);setTimeout(()=>buttons.forEach(b=>b.disabled=false),420);
 const leave=fn=>()=>{dialog.close();fn()},won=game.win;
 Q('#go').onclick=leave(()=>won?(last?home():play(way,level+1)):play(way,level));
 if(Q('#other'))Q('#other').onclick=leave(home);
 dialog.oncancel=e=>e.preventDefault();
 dialog.showModal();
}
home();

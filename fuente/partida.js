// Una sola escritura incluye el inventario y el tablero que lo usó.
// Si se cierra durante la celebración se recupera la victoria previa al reparto.
function stateForDisk(){
 if(!G||!cur||cur.closed||typeof cur.k!=='number'&&cur.k!=='e')return S;
 const {L,...level}=cur;
 return {...S,pending:{v:1,depth:DEP(),level,game:MINA.snapshot(G)}};
}
// Dos pestañas comparten la partida. Solo escribe la que conoce el último
// guardado. La otra vuelve a leerlo y nunca borra niveles ya ganados.
function outdated(){return Journey.storage().getItem(KEY)!==lastSave}
function save(){
 if(sample||cur?.settling)return;
 try{
  if(outdated()){if(!document.hidden)location.reload();return}
  const value=JSON.stringify(stateForDisk());
  Journey.storage().setItem(KEY,value);lastSave=value;
 }catch(e){}
}
function returnToTab(){
 if(document.hidden)return save();
 try{if(!sample&&outdated())location.reload()}catch(e){}
}
function recoverCampaign(){
 const pending=S.pending;
 delete S.pending;
 if(!pending||pending.v!==1||pending.depth!==DEP())return false;
 const level=pending.level;
 if(!level||!level.tools||!Array.isArray(level.invIds)||level.closed||level.settling)return false;
 if(level.k==='e'){
  const t=level.season;
  if(!Number.isSafeInteger(t?.w))return false;
  const visit=Seasons.visit(S,t.w);
  if(!visit.prize||visit.id!==t.id||visit.step!==t.step)return false;
 }else if(!Number.isInteger(level.k)||level.k<1||level.k>S.lvl)return false;
 const game=MINA.resume(pending.game);
 if(!game)return false;
 G=game;
 // No se reconstruye un tablero de la versión anterior. Los poderes que el
 // jugador ya pagó se mantienen, y los siguientes respetan su progreso.
 const previous=G.powerTier==null;
 G.powerTier??=availablePowers().length;
 if(previous&&!DEP()&&!G.over&&[10,20].includes(level.k)){
  // Conserva los golpes ya dados y suma solo los movimientos nuevos. Un
  // guardián todavía en pie necesita al menos un último golpe del jugador.
  const revised=LV(level.k),boss=G.cells.find(c=>c?.boss);
  if(boss&&revised.bossHp<boss.max){
   G.moves+=Math.max(0,revised.moves-G.L.moves);
   G.goal.b=boss.hp=Math.max(1,revised.bossHp-(boss.max-boss.hp));
   boss.max=revised.bossHp;
   G.L=revised;
  }
 }
 const lesson=previous&&level.k!==1?0:level.lesson??learningLevel(level.k);
 cur={...level,L:G.L,lesson};
 // En la 4.2 se cobraba y se sumaba un intento al entrar. Si aún no se
 // ha jugado, convierte ese cobro en la misma reserva que en un nivel nuevo.
 if(!G.over&&G.used===0&&!cur.reservedPowers){
  const h=S.stats[cur.k];
  if(h?.a){
   h.a--;
   if(cur.invIds.length&&h.ah)h.ah--;
   if(!h.a&&!h.w)delete S.stats[cur.k];
  }
  cur.reservedPowers=returnUnusedPowers();
 }
 if(lesson===3)cur.lessonPick??=toolCount('pico')>0;
 presentBoard(true);
 if(G.over)endLevel();
 else{
  const progress=cur.lesson===1?'Sigue recogiendo grupos de rubíes.':
   G.moves===1?'Te queda un movimiento.':'Te quedan '+G.moves+' movimientos.';
  sheet(`<h2>${cur.season?eventStage(cur.season):'Nivel '+cur.k}</h2>
   <p class="center">${progress}</p>
   <button class="btn green" id="resumeLevel">Seguir jugando</button>
   <button class="btn ghost" id="stopLevel">Salir del nivel</button>`);
  $('#resumeLevel').onclick=()=>{closeSheet();applyLesson();idle()};
  $('#stopLevel').onclick=()=>{closeSheet();pauseGame()};
 }
 return true;
}
// Hasta la primera jugada las fichas elegidas están en el tablero y siguen
// en la mochila. La reserva se guarda con el tablero, incluso si está vacía.
function beginAttempt(){
 if(!cur.reservedPowers)return; // Ya se cobró, también en partidas de la 4.2.
 for(const id of cur.reservedPowers)S.bo[id]--;
 if(typeof cur.k==='number'){
  const history=st(cur.k);history.a++;
  if(cur.reservedPowers.length)history.ah++;
 }
 delete cur.reservedPowers;
}
function pauseGame(){
 if(busy||!G||G.over||cur.closed)return;
 const game=G,mar=cur.k==='m',practice=sample==='guia'||sample==='forja';
 const untouched=G.used===0&&(!mar||cur.mar.t===0);
 const free=untouched||practice||cur.lesson===1||cur.k==='e';
 const powers=cur.invIds.length;
 const note=untouched&&powers?'No pierdes vidas ni poderes.':
  !free&&!mar?(powers?'Perderás una vida y los poderes elegidos.':'Perderás una vida.'):'';
 const exit=practice?'Volver a mis niveles':mar?'Terminar el maratón':
  free?(note?'Salir del nivel':'Salir sin perder vidas'):'Abandonar el nivel';
 sheet(`<h2>¿Salir del nivel?</h2>
  ${note?`<p class="center">${note}</p>`:''}
  <button class="btn green" id="stay">Seguir jugando</button>
  <button class="btn ghost" id="leave">${exit}</button>`);
 $('#stay').onclick=()=>{closeSheet();applyLesson();idle()};
 $('#leave').onclick=()=>{
  if(G!==game||cur.closed)return;
  closeSheet();
  if(free){
   const event=!!cur.season;
   cur.closed=true;
   if(!cur.reservedPowers)returnUnusedPowers();
   save();backToMap();
   if(event)seasonRoom();
   else if(practice)location.assign(Journey.link('index.html'));
  }else if(mar)marEnd();else lose();
 };
}
function startLevel(k,boosters,helped,nInv=0){
 if(shieldInfo(k))return preLevel(k);
 const L=k==='m'?marL(0):LV(k),po=passOpts(k);
 const lesson=learningLevel(k);
 const powerTier=availablePowers().length;
 const presentation=Lessons.setup(MINA,L,k===1&&!DEP()?1:lesson,{...po,powerTier});
 // En los tableros que enseñan un poder se empieza en modo automático.
 G=MINA.newGame(L,{
  seed:duel&&k===trialLevel?31000+k:undefined,...presentation,
  powerTier,boosters:[...boosters,...po.ini],
  extraMoves:po.extra,pow:po.pow,rockMinus:po.rockMinus,bias:po.bias,up:S.up||{},
  talents:po.talents,echo:po.echo,guardian:po.guardian
 });
 const invIds=G.bIds.slice(0,nInv);
 cur={k,L,helped,lesson,total:MINA.goalsLeft(G),season:k==='e'?eventToken():null,
  extra:0,tools:toolsPerLevel(po.talents),mar:k==='m'?{t:0}:null,
  invIds,reservedPowers:boosters.slice(0,invIds.length)};
 if(po.village?.pick)cur.tools.pico++;
 if(lesson===3)cur.lessonPick=toolCount('pico')>0;
 if(typeof k==='number')S.seen=true;
 save();presentBoard(false);
}
function presentBoard(restored){
 const {k,L}=cur,game=G,tip=DEP()===0?TIPS[k]:null;
 armed=null;selCell=-1;queued=null;lastGoal=null;
 $('#scorebox').style.visibility=k==='m'?'hidden':'';
 for(const id of ['sk1','sk2','sk3'])$('#'+id).classList.remove('on');
 $('#scorebox .sbar').style.display=starT(k)?'':'none';setScore(G.score);
 const mine=typeof k==='number'&&mineList().find(m=>m.a<=k&&m.b>=k);
 $('#runMine').textContent=cur.season?Seasons.maps[cur.season.id].name:L.bossHp?GUARDS[G.guardian].name:mine?.n||'Mina Brillante';
 $('#runLevel').textContent=cur.season?eventStage(cur.season):k==='m'?'Maratón':lvTitle(k);
 $('#play').classList.toggle('playingEvent',!!cur.season);
 $('#frame').className='frame fr-'+(S.frame||'base');
 shownSc=G.score;$('#map').hidden=true;$('#play').hidden=false;window.scrollTo(0,0);
 applyLesson();
 hudPlay(0,false);drawTools();
 build();applySnap(G.cells,true);markBig();idle();
 $('#helpline').textContent=k==='m'?`Maratón · tramo 1 · récord ${S.marBest||0}`:tip||'Toca un grupo de gemas del mismo color.';
 if(!restored&&!Lessons.demos[cur.lesson]&&S.hints!==false&&tip&&!S.rb&&(L.goals.rocks||L.goals.gold))setTimeout(()=>{
  if(G===game&&!G.used)for(const p of G.cells)if(p&&(p.k==='r'||p.k==='n')){
   const el=PE.get(p.id);el?.classList.add('hint');setTimeout(()=>el?.classList.remove('hint'),9000);
  }
 },700);
 if(L.bossHp||L.mech&&!tip){
  const m=(L.bossHp?['boss']:L.mech).find(x=>MTIP[x]);
  if(m)$('#helpline').textContent=m==='boss'?guardHelp():MTIP[m];
 }
 if(cur.season)$('#helpline').textContent=L.tip||goalText(L);
 else if(k===6&&!S.rb&&S.lvl===6&&!G.used)$('#helpline').textContent='Toca una herramienta para ver cómo se usa.';
 $('#crackL').innerHTML='';drawIce();applyLesson();
 if(!restored)giftFx();
 if(S.pet==='topo'&&!Lessons.demos[cur.lesson]&&k!=='m'&&!cur.molePlayed&&!G.used){
  setTimeout(()=>{if(G===game&&!G.over&&!busy&&!G.used&&$('#ov').hidden)petTopo()},G.bIds.length?1200:650);
 }
}
function guardHelp(){
 const next=G.bossCycle-G.used%G.bossCycle;
 if(G.guardian===2&&next===1)return 'Activa un poder ahora para evitar las cadenas.';
 if(G.guardian===1&&G.ice.some(v=>v>0))return 'Rompe el hielo con grupos junto a las gemas congeladas.';
 return 'Toca grupos junto al guardián. Los de cinco o más hacen doble daño.';
}
// En horizontal, reserva la columna derecha para marcadores y herramientas.
// clientWidth sigue siendo fiable si un tablero anterior era más ancho que el móvil.
function boardSize(){
 const area=$('#play'),width=area.clientWidth,height=document.documentElement.clientHeight;
 const style=getComputedStyle(area),across=style.display==='grid';
 const wide=style.getPropertyValue('--wide-play').trim()==='1';
 const hudHeight=$('.hud').offsetHeight;
 let w=width,h=height-hudHeight;
 if(!across){
  // El espacio de la pista es fijo. Una frase nueva no redimensiona las fichas.
  const px=n=>parseFloat(n)||0;
  h-=px(style.paddingTop)+px(style.paddingBottom)+px(getComputedStyle(area.parentElement).paddingTop);
  for(const item of area.children){
   const cs=getComputedStyle(item);
   if(cs.display==='none')continue;
   h-=px(cs.marginTop)+px(cs.marginBottom);
   if(item.id!=='frame')h-=item.id==='helpline'?px(cs.minHeight):item.offsetHeight;
  }
 }
 if(wide){
  area.style.setProperty('--top-bar',hudHeight+'px');
  w=parseFloat(style.gridTemplateColumns)||width*.53;
  h=height-hudHeight-44;
 }else if(across){
  w=width-Math.max(232,Math.min(335,width*.4))-16;
  h=height-20;
 }
 const min=Math.min(27,(w-20)/G.W);
 return Math.max(12,Math.floor(Math.min(500/G.W,(w-20)/G.W,Math.max(min,(h-24)/G.H))));
}
let fitTimer=0;
function fitBoard(){
 if(!G||$('#play').hidden||cur?.settling)return;
 if(busy){fitTimer=setTimeout(fitBoard,180);return}
 if(cell===boardSize())return;
 queued=null;build();applySnap(G.cells,true);drawIce();markBig();applyLesson();
 $('#crackL').innerHTML='';
 if(selCell>=0)PE.get(G.cells[selCell]?.id)?.classList.add('sel');
}
function scheduleFit(){
 clearTimeout(fitTimer);
 if(G&&!$('#play').hidden)fitTimer=setTimeout(fitBoard,100);
}
window.addEventListener('resize',scheduleFit);
if(typeof ResizeObserver!=='undefined'){
 const layoutObserver=new ResizeObserver(scheduleFit);
 layoutObserver.observe($('#play'));layoutObserver.observe($('.hud'));
}
// Una sola insignia por grupo y la misma información al recorrer las casillas con teclado.
const gemNames=['Rubí','Zafiro','Esmeralda','Topacio','Amatista'];
const powerNames={dynH:'Cohete horizontal',dynV:'Cohete vertical',star:'Estrella',bomb:'Bomba'};
function markBig(){
 document.querySelectorAll('.pc .mk').forEach(el=>el.remove());
 const info=new Map();
 if(!G)return;
 if(!G.over)for(const {grp} of MINA.candidates(G)){
  if(!grp)continue;
  const power=MINA.powerFor(G,grp);
  for(const i of grp)info.set(i,{power,count:grp.length});
  if(!power)continue;
  const j=Math.max(...grp.filter(i=>!G.ice[i])),el=PE.get(G.cells[j]?.id);
  if(!el)continue;
  const badge=document.createElement('i');
  badge.className='mk';badge.innerHTML=U('s-'+power);el.appendChild(badge);
 }
 for(const tile of document.querySelectorAll('#tiles .tile')){
  const i=+tile.dataset.i,p=G.cells[i],meta=info.get(i);
  tile.classList.toggle('hasPower',!!meta?.power);
  let name='Hueco';
  if(p){
   if(p.k==='g'){
    name=gemNames[p.c];
    if(G.ice[i])name+=', congelada';
    else if(meta)name+=', grupo de '+meta.count+(meta.power?', crea '+powerNames[meta.power]:'');
    else name+=', sin grupo';
   }else if(p.k==='p')name=powerNames[p.p];
   else if(p.boss)name=GUARDS[G.guardian].name+', '+p.hp+' de vida';
   else if(p.k==='n')name='Pepita de oro';
   else if(p.lava)name='Lava';
   else if(p.ch!=null)name=gemNames[p.ch]+' con cadenas';
   else name='Roca de '+p.hp;
  }
  tile.setAttribute('aria-label',`Fila ${Math.floor(i/G.W)+1}, columna ${i%G.W+1}. ${name}`);
 }
}
$('#tiles').addEventListener('keydown',e=>{
 if(!G||G.over||!$('#ov').hidden)return;
 const step={ArrowLeft:-1,ArrowRight:1,ArrowDown:G.W,ArrowUp:-G.W}[e.key];
 if(!step)return;
 e.preventDefault();
 const tile=e.target.closest('.tile');
 let pos=+tile.dataset.i;
 const row=Math.floor(pos/G.W);
 do{
  pos+=step;
  if(pos<0||pos>=G.cells.length||Math.abs(step)===1&&Math.floor(pos/G.W)!==row)return;
 }while(G.hole[pos]);
 const dest=$('#tiles [data-i="'+pos+'"]');
 if(!dest)return;
 tile.tabIndex=-1;dest.tabIndex=0;dest.focus();
});
function cellAt(e){
 const tile=e.target.closest('.tile');
 if(tile&&e.detail===0)return +tile.dataset.i;
 const rc=$('#board').getBoundingClientRect();
 const x=Math.floor((e.clientX-rc.left)/cell),y=Math.floor((e.clientY-rc.top)/cell);
 return x<0||y<0||x>=G.W||y>=G.H?-1:y*G.W+x;
}
let queued=null;
function bufferTap(i){
 // Evita aplicar un doble toque a una ficha que todavía está cayendo.
 const p=G.cells[i],el=p&&PE.get(p.id);
 if(!el||+el.dataset.x!==i%G.W||+el.dataset.y!==Math.floor(i/G.W))return;
 queued={id:p.id,i};
}
async function hitTile(i){
 if(!G||G.over||i<0||!$('#ov').hidden)return;
 if(busy){if(!armed)bufferTap(i);return}
 if(armed){idle();return toolTap(i)}
 if(!guideTouch(i))return;
 const demo=Lessons.demos[cur.lesson],usedPower=demo?.item&&G.cells[i]?.p?.startsWith(demo.item);
 const saved=G.savedMoves,fr=MINA.tap(G,i);idle();
 const message=$('#helpline');
 if(!fr){
  const p=G.cells[i],el=p&&PE.get(p.id);
  if(el&&!RM){
   const x=+el.dataset.x,y=+el.dataset.y;
   el.animate([{transform:tr(x,y)},{transform:tr(x,y,' translateX(-4px)')},{transform:tr(x,y,' translateX(4px)')},{transform:tr(x,y)}],{duration:240});
  }
  message.textContent=p?.boss?guardHelp():p?.k==='g'&&G.ice[i]>0?'Rompe el hielo con grupos a su lado o con un poder.':
   p?.k==='g'?'Esa gema está sola. Busca dos o más iguales juntas.':'Toca un grupo de gemas junto a esa pieza.';
  tone(196,.17,'sine',.065);return;
 }
 beginAttempt();
 if(usedPower)S.seenM['practica'+cur.lesson]=1;
 save();
 if(cur.lesson&&!cur.freeMode){if(G.win)message.textContent='¡Objetivo conseguido!'}
 else if(cur.season)message.textContent=cur.L.tip||goalText(cur.L);
 else if(cur.L.bossHp)message.textContent=guardHelp();
 else if(!cur.L.mech||G.used>4)message.textContent=boardHint();
 if(G.savedMoves>saved){
  const b=$('#movesbox').getBoundingClientRect();ptsPop(b.left+b.width/2,b.bottom,'+'+(G.savedMoves-saved)+' mov.');
 }
 $('#moves').textContent=G.moves;await play(fr);hudPlay();await petOwl();applyLesson();
 const next=queued;queued=null;
 if(G.over){await wait(RM?200:480);endLevel()}
 else if(next&&G.cells[next.i]?.id===next.id)hitTile(next.i);
}

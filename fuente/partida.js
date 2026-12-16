// Una sola escritura incluye el inventario y el tablero que lo usó.
// Si se cierra durante la celebración se recupera la victoria previa al reparto.
function stateForDisk(){
 if(!G||!cur||cur.closed||typeof cur.k!=='number')return S;
 const {L,...level}=cur;
 return {...S,pending:{v:1,depth:DEP(),level,game:MINA.snapshot(G)}};
}
function save(){
 if(sample||cur?.settling)return;
 try{localStorage.setItem(KEY,JSON.stringify(stateForDisk()))}catch(e){}
}
function recoverCampaign(){
 const pending=S.pending;
 delete S.pending;
 if(!pending||pending.v!==1||pending.depth!==DEP())return false;
 const level=pending.level;
 if(!level||!level.tools||!Array.isArray(level.invIds)||!Number.isInteger(level.k)||
    level.k<1||level.k>S.lvl||level.closed||level.settling)return false;
 const game=MINA.resume(pending.game);
 if(!game)return false;
 G=game;
 cur={...level,L:G.L};
 presentBoard(true);
 if(G.over)endLevel();
 else{
  sheet(`<h2>Nivel ${cur.k} en pausa</h2>
   <p class="center">Te quedan <b>${G.moves} movimientos</b>. Tienes ${fmt(G.score)} puntos.</p>
   <button class="btn green" id="resumeLevel">Seguir jugando</button>
   <button class="btn ghost" id="stopLevel">Salir del nivel</button>`);
  $('#resumeLevel').onclick=()=>{closeSheet();idle()};
  $('#stopLevel').onclick=()=>{closeSheet();pauseGame()};
 }
 return true;
}
function pauseGame(){
 if(busy||!G||G.over)return;
 const mar=cur.k==='m',campaign=typeof cur.k==='number'&&!sample;
 sheet(`<h2>${campaign?'Nivel '+cur.k+' en pausa':'¿Salir del nivel?'}</h2>
  ${campaign?'<p class="center">Si cierras la aplicación, podrás continuar desde esta jugada.</p>':''}
  <button class="btn green" id="stay">Seguir jugando</button>
  <button class="btn ghost" id="leave">${mar?'Terminar el maratón':'Abandonar · Pierdes una vida'}</button>`);
 $('#stay').onclick=()=>{closeSheet();idle()};
 $('#leave').onclick=()=>{closeSheet();if(mar)marEnd();else lose()};
}
function startLevel(k,boosters,helped,nInv=0){
 const L=k==='m'?marL(0):LV(k),po=passOpts(k);
 G=MINA.newGame(L,{
  seed:duel&&k===trialLevel?31000+k:undefined,boosters:[...boosters,...po.ini],
  extraMoves:po.extra,pow:po.pow,rockMinus:po.rockMinus,bias:po.bias,up:S.up||{},
  talents:po.talents,echo:po.echo,guardian:po.guardian
 });
 cur={k,L,helped,extra:0,tools:toolsPerLevel(po.talents),mar:k==='m'?{t:0}:null,invIds:G.bIds.slice(0,nInv)};
 if(typeof k==='number'){
  const history=st(k);history.a++;
  if(helped)history.ah++;
 }
 save();presentBoard(false);
}
function presentBoard(restored){
 const {k,L}=cur,game=G;
 armed=null;selCell=-1;qEv=[];lastGoal=null;
 $('#scorebox').style.visibility=k==='m'?'hidden':'';
 for(const id of ['sk1','sk2','sk3'])$('#'+id).classList.remove('on');
 $('#scorebox .sbar').style.display=starT(k)?'':'none';setScore(G.score);
 $('#frame').className='frame fr-'+(S.frame||'base');
 shownSc=G.score;$('#map').hidden=true;$('#play').hidden=false;window.scrollTo(0,0);
 build();applySnap(G.cells,true);hudPlay(0);drawTools();idle();
 $('#helpline').textContent=k==='m'?`Maratón · tramo 1 · récord ${S.marBest||0}`:TIPS[k]||'Toca 2 o más gemas iguales que se toquen.';
 if(!restored&&TIPS[k]&&!S.rb&&(L.goals.rocks||L.goals.gold))setTimeout(()=>{
  if(G===game&&!G.used)for(const p of G.cells)if(p&&(p.k==='r'||p.k==='n')){
   const el=PE.get(p.id);el?.classList.add('hint');setTimeout(()=>el?.classList.remove('hint'),9000);
  }
 },700);
 if(L.bossHp||L.mech&&!TIPS[k]){
  const m=(L.bossHp?['boss']:L.mech).find(x=>MTIP[x]);
  if(m)$('#helpline').textContent=m==='boss'?guardHelp():MTIP[m];
 }
 $('#crackL').innerHTML='';drawIce();
 if(!restored)giftFx();
 if(S.pet==='topo'&&k!=='m'&&!cur.molePlayed&&!G.used){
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
 const across=getComputedStyle(area).display==='grid';
 const w=across?width-Math.max(232,Math.min(335,width*.4))-16:width;
 const h=across?height-14:height-$('.hud').offsetHeight-(height<=700?190:222);
 const min=Math.min(across?36:40,(w-20)/G.W);
 return Math.max(12,Math.floor(Math.min(500/G.W,(w-20)/G.W,Math.max(min,(h-20)/G.H))));
}
let fitTimer=0;
function fitBoard(){
 if(!G||$('#play').hidden||cur?.settling)return;
 if(busy){fitTimer=setTimeout(fitBoard,180);return}
 if(cell===boardSize())return;
 qEv=[];build();applySnap(G.cells,true);drawIce();markBig();
 $('#crackL').innerHTML='';
 if(selCell>=0)PE.get(G.cells[selCell]?.id)?.classList.add('sel');
}
window.addEventListener('resize',()=>{clearTimeout(fitTimer);fitTimer=setTimeout(fitBoard,100)});

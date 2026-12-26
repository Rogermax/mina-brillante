// Tras dos derrotas en la misma galería, Inés se ofrece a jugarla mientras
// tú miras. Usa el mismo tablero, tu mismo pico y las mismas jugadas, y dice
// antes de cada golpe por qué lo elige. Mirar no gasta ni da nada.
night('ensena','Inés te enseña cómo se hace','Si pierdes dos veces en la misma galería, Inés juega el mismo tablero y te explica cada golpe.',()=>{
 Object.assign(S,{done:4,stone:11,coins:14,tier:0});
 return ()=>offerLesson(4);
});
const misses=new Map();
const canTeach=i=>mejora('ensena')&&i>=0&&!!chapters[i]&&!chapters[i].first&&!chapters[i].eclipse;
// Cuenta el intento perdido y dice si toca ofrecer la clase. Solo una vez
// por galería: quien prefiere seguir solo no vuelve a ver la pregunta.
function wantsLesson(i){
 if(!canTeach(i))return false;
 const n=(misses.get(i)||0)+1;misses.set(i,n);
 return n===2;
}
function offerLesson(i){
 const alone=()=>{close();mine(i)};
 sheet('¿Te enseño?',`<div class="teacher"><span class="face4" aria-hidden="true"></span></div>
  <p>Inés juega esta galería con tu mismo pico y te cuenta cada golpe.</p>
  ${mainButton('watchInes','Ver cómo lo hace')}${mainButton('playAlone','Jugar yo','quiet')}`,alone);
 on('#watchInes',()=>watchInes(i));on('#playAlone',alone);
}
async function watchInes(i){
 close();
 const g=game=ORE.create(chapters[i],S.tier,S.north?.tools);
 g.index=i;g.demo=true;loadBoard();
 const board=Q('#board');board.classList.add('watching');
 Q('.under').insertAdjacentHTML('beforeend',mainButton('myTurn','Ahora juego yo','quiet'));
 on('#myTurn',()=>{if(!busy)mine(i)});
 hint('Mira cómo lo hago yo.');
 const here=()=>game===g;
 await sleep(1300);
 while(here()&&!g.over){
  const sel=ORE.suggest(g),c=g.cells[sel[0]];
  if(!c)break;
  hint(inesWhy(g,sel));
  (g.L.sum&&c.k==='g'?MINA.group(g,sel[0]):sel).forEach(j=>tile(j)?.classList.add('cue'));
  await sleep(2100);
  if(!here())return;
  g.turn=true;await hit(sel[0],false,true);
 }
}
// Lo que consigue el golpe, mirando el tablero de después en una copia.
function inesWhy(g,sel){
 const c=g.cells[sel[0]],group=c.k==='g'?MINA.group(g,sel[0]):sel;
 const copy=MINA.resume(JSON.parse(JSON.stringify(MINA.snapshot(g))));
 ORE.tap(copy,sel[0]);
 const broken=ORE.rocks(g).length-ORE.rocks(copy).length,moon=g.L.crystal,some=moon?['luna','lunas']:['roca','rocas'];
 const breaks=broken>1?'rompo '+broken+' '+some[1]:'rompo una '+some[0],gain=ORE.remaining(g)-ORE.remaining(copy);
 const had=new Set(g.cells.map(x=>x?.k==='p'&&x.id)),made=copy.cells.find(x=>x?.k==='p'&&!had.has(x.id))?.p;
 if(g.L.sum&&c.k==='g'){
  const n=MINA.weight(g,group);
  if(!broken)return 'Aquí junto '+n+'. Aún no rompe, pero guardo fuerza.';
  return (g.boost?n+' y '+g.boost+' del pico: ':'Con '+n+' ')+breaks+'.';
 }
 if(c.k==='p'){
  const name=c.p==='bomb'?'la bomba':c.p==='star'?'la estrella':'el cohete';
  return 'Uso '+name+(broken?' y '+breaks+'.':gain>0?' para abrir paso.':'.');
 }
 if(made)return 'Junto '+group.length+' iguales para crear '+(made==='bomb'?'una bomba':made==='star'?'una estrella':'un cohete')+'.';
 if(broken)return 'Toco cerca y '+breaks+'.';
 if(g.L.haul)return gain>0?'Quito las gemas de debajo y el lingote baja.':'Preparo el sitio para el siguiente golpe.';
 if(g.L.parcel!=null)return gain>0?'Recojo '+one(gain,'gema')+' de las que pide.':'Preparo el sitio para el siguiente golpe.';
 return gain>0?'Este grupo daña más la roca.':'Muevo las gemas para el siguiente golpe.';
}
function lessonOver(g){
 const i=g.index;
 outcome({won:true,title:'Ahora te toca a ti',art:'<div class="teacher"><span class="face4" aria-hidden="true"></span></div>',
  text:g.win?'Inés lo ha hecho en '+one(g.used,'golpe')+'. El tablero es el mismo.':'Esta galería también le cuesta a Inés. El tablero es el mismo.',
  action:'Jugar yo',go:()=>mine(i),other:'Verlo otra vez',alt:()=>watchInes(i)});
}

// La mesa de gemas: un sudoku de cuatro por cuatro con gemas. Es el cuarto
// reto para ganar jugadas. Sin reloj, con pistas gratis y sin castigo: una
// gema repetida se marca y se puede cambiar.
night('mesa','La mesa de gemas','Un reto de lógica nuevo para ganar jugadas: un sudoku pequeño con gemas en tres dificultades.',()=>{
 Object.assign(S,{done:5,stone:12,coins:16,practice:2,helpLevel:0,helpMode:'table'});
 const g=ORE.create(chapters[5],0);g.index=5;
 for(let k=0;k<4;k++)ORE.tap(g,ORE.suggest(g)[0]);
 g.moves=0;g.over=true;S.active=MINA.snapshot(g);
});
const TABLE=(()=>{
 const empties=[7,9,11];
 const mates=Array.from({length:16},(_,i)=>{
  const x=i%4,y=i>>2;
  return Array.from({length:16},(_,j)=>j).filter(j=>j!==i&&(j%4===x||j>>2===y||(j%4>>1)===(x>>1)&&(j>>3)===(y>>1)));
 });
 const clash=(cells,i)=>cells[i]==null?[]:mates[i].filter(j=>cells[j]===cells[i]);
 const shuffle=list=>{const a=list.slice();for(let i=a.length;i--;){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 function solve(cells,limit,order=[0,1,2,3]){
  // Primero la casilla con menos opciones.
  let at=-1,options=null;
  for(let i=0;i<16;i++)if(cells[i]==null){
   const o=order.filter(c=>mates[i].every(j=>cells[j]!==c));
   if(!options||o.length<options.length){at=i;options=o}
  }
  if(at<0)return [cells.slice()];
  const found=[];
  for(const c of options){
   cells[at]=c;found.push(...solve(cells,limit-found.length,order));cells[at]=null;
   if(found.length>=limit)break;
  }
  return found;
 }
 // Solo se quita una gema si el dibujo sigue teniendo una única solución.
 function create(level){
  for(;;){
   const solution=solve(Array(16).fill(null),1,shuffle([0,1,2,3]))[0];
   const mixed=shuffle([0,1,2,3]),full=turn(solution).map(c=>mixed[c]),cells=full.slice();
   let left=empties[level];
   for(const i of shuffle([...cells.keys()])){
    if(!left)break;
    const c=cells[i];cells[i]=null;
    if(solve(cells.slice(),2).length===1)left--;else cells[i]=c;
   }
   if(!left)return {full,given:cells.map(c=>c!=null),cells};
  }
 }
 // Cambiar filas o columnas hermanas conserva las reglas y da más dibujos.
 function turn(full){
  const lines=()=>shuffle([0,1]).flatMap(b=>shuffle([0,1]).map(k=>b*2+k)),r=lines(),c=lines();
  return full.map((_,i)=>full[r[i>>2]*4+c[i%4]]);
 }
 const won=t=>t.cells.every((c,i)=>c!=null&&!clash(t.cells,i).length);
 return {create,clash,won,solve,mates};
})();
const knowsTable=()=>mejora('mesa')&&S.done>=5;
let table=null;
function startTable(task,back,reward,change,heading='Jugadas extra'){
 const row=table={task,back,reward,change,at:task.cells.indexOf(null),won:false};
 resize.disconnect();
 show('forge',`${header(heading,'Volver a los retos')}
 <div class="play lesson gemTable">
  <section class="info"><h1>La mesa de gemas</h1></section>
  <div class="grid-space"><div class="tray"><div class="tableGrid" role="group" aria-label="Mesa de cuatro por cuatro">
   ${task.cells.map((_,i)=>`<button type="button" class="seat ${task.given[i]?'given':''}" data-seat="${i}"></button>`).join('')}
  </div></div></div>
  <section class="under"><div id="hint"></div>
   <div class="gemPicks" role="group" aria-label="Gemas">${[0,1,2,3].map(c=>`<button type="button" data-put="${c}" aria-label="${ORE.gems[c]}">${icon('cielo-g'+c)}</button>`).join('')}</div>
   ${mainButton('tableHint','Pista','quiet')}
  </section>
 </div>`);
 on('#back',exitTable);on('#tableHint',tableHint);
 for(const el of root.querySelectorAll('[data-seat]'))el.onclick=()=>{
  if(row!==table||row.won)return;
  const i=+el.dataset.seat;
  if(task.given[i]){tone(262,.12);hint('Esa gema es fija. Toca un hueco.');return}
  row.at=i;tone(440,.1,.05);paintTable();
 };
 for(const el of root.querySelectorAll('[data-put]'))el.onclick=()=>putGem(+el.dataset.put);
 fit();resize.observe(Q('.grid-space'));paintTable();
 hint('No repitas gema en fila, columna ni cuadro.');
}
function paintTable(){
 const {task,at}=table;
 root.querySelectorAll('[data-seat]').forEach((el,i)=>{
  const c=task.cells[i],bad=TABLE.clash(task.cells,i).length>0;
  el.classList.toggle('chosen',i===at);
  el.classList.toggle('near',at>=0&&i!==at&&TABLE.mates[at].includes(i));
  el.classList.toggle('bad',bad);
  if(el.dataset.art!==String(c)){el.dataset.art=String(c);el.innerHTML=c==null?'':icon('cielo-g'+c)}
  el.setAttribute('aria-label','Fila '+(1+(i>>2))+', columna '+(1+i%4)+': '+(c==null?'vacía':ORE.gems[c]+(bad?', repetida':'')));
 });
}
function putGem(c,sure=false){
 const row=table;
 if(!row||row.won)return;
 const {task,at}=row;
 if(at<0||task.given[at])return hint('Toca primero un hueco.');
 task.cells[at]=c;
 const seat=Q('[data-seat="'+at+'"]'),bad=TABLE.clash(task.cells,at);
 if(bad.length){
  paintTable();tone(206,.26,.05,0,'triangle',152);
  hint('Se repite '+(bad.some(j=>j>>2===at>>2)?'en su fila':bad.some(j=>j%4===at%4)?'en su columna':'en su cuadro')+'. Prueba otra gema.');
  row.change();return;
 }
 forgeNote(c);sparks(seat,[shine[c],'#fff4af'],10,.6);
 if(!TABLE.won(task)){
  // El siguiente hueco es el que menos opciones tiene cerca del último.
  const next=task.cells.findIndex((v,i)=>v==null&&TABLE.mates[at].includes(i));
  const seatAt=next>=0?next:task.cells.indexOf(null);
  if(seatAt>=0)row.at=seatAt;
  paintTable();
  const left=task.cells.filter(v=>v==null).length;
  hint(sure?'Aquí solo cabía '+['el rubí','el zafiro','la esmeralda','el topacio'][c]+'.':left?(left===1?'¡Falta una!':'¡Bien! Faltan '+left+'.'):'Hay gemas repetidas. Toca una y cámbiala.');
  row.change();return;
 }
 row.won=true;row.at=-1;paintTable();
 const {message,action,next}=row.reward();
 row.next=next;hint('¡Mesa completa!');
 (async()=>{
  await sleep(320);chord();sparks(Q('.tableGrid'),['#ffdb85','#fff9ec','#8ff3d0'],36,1.6);
  await sleep(800);
  if(table===row)outcome({won:true,title:'¡Mesa completa!',text:message,action,go:()=>{table=null;next()}});
 })();
}
// La pista corrige antes un hueco equivocado. Si no hay, rellena uno que se
// pueda deducir ya: donde solo cabe una gema.
function tableHint(){
 const row=table;if(!row||row.won)return;
 const {cells,full,given}=row.task;
 const wrong=cells.findIndex((c,i)=>c!=null&&!given[i]&&c!==full[i]);
 let at=wrong;
 if(at<0){
  const free=i=>[0,1,2,3].filter(c=>TABLE.mates[i].every(j=>cells[j]!==c)).length;
  const empty=cells.flatMap((c,i)=>c==null?[i]:[]).sort((a,b)=>free(a)-free(b)||(b===row.at)-(a===row.at));
  at=empty[0];
 }
 row.at=at;putGem(full[at],wrong<0);
 if(wrong>=0&&!row.won)hint('Esa no era. Ya está en su sitio.');
}
function exitTable(){
 if(!table)return;
 const {won,back,next}=table;table=null;(won?next:back)();
}

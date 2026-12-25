// Se conoce un camino al crear la carta, pero se acepta cualquier recorrido
// que visite cada estrella una vez y alcance la luna en el último paso.
let chartGame=null;
const skyPoint=(a,i)=>[(i%a.size+.5)*100/a.size,(Math.floor(i/a.size)+.5)*100/a.size];
const skyNear=(a,i,j)=>Math.abs(i%a.size-j%a.size)+Math.abs(Math.floor(i/a.size)-Math.floor(j/a.size))===1;
function skyEdges(a){
 return a.stars.flatMap(i=>a.stars.filter(j=>i<j&&skyNear(a,i,j)).map(j=>
  `M${skyPoint(a,i).join(' ')}L${skyPoint(a,j).join(' ')}`)).join('');
}
const skyPolyline=(a,steps)=>steps.map(i=>skyPoint(a,i).join(',')).join(' ');
function skySigil(a){
 return `<g transform="translate(11 11) scale(.78)">
 <polyline points="${skyPolyline(a,a.stars)}" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linejoin="round"/>
 ${a.stars.map(i=>{const [x,y]=skyPoint(a,i);return `<circle cx="${x}" cy="${y}" r="4.3" fill="currentColor"/>`}).join('')}</g>`;
}
function skyOptions(a,line){
 const end=a.stars.at(-1),last=line.at(-1);
 return a.stars.filter(j=>!line.includes(j)&&skyNear(a,last,j)&&(j!==end||line.length===a.stars.length-1));
}
function skyTip(a,line){
 // Buscar una continuación desde el trazado real. Las cartas tienen
 // como máximo 25 casillas, así que cabe el conjunto en un entero.
 const avoid=new Set();
 const canFinish=(path,mask)=>{
  if(path.length===a.stars.length)return path.at(-1)===a.stars.at(-1);
  const key=mask*32+path.at(-1);
  if(avoid.has(key))return false;
  const ok=skyOptions(a,path).some(i=>canFinish(path.concat(i),mask|(1<<i)));
  if(!ok)avoid.add(key);
  return ok;
 };
 const mask=line.reduce((s,j)=>s|(1<<j),0);
 return skyOptions(a,line).find(i=>canFinish(line.concat(i),mask|(1<<i)));
}
function traceChart(){
 const m=S.moon,a=atlas[m.count];
 if(!a||S.done!==a.end)return;
 openChart(a,m,()=>{
  m.count++;m.gift=m.count<atlas.length;
  if(m.count===2)S.north.tools.starlight=true;
 });
}
function openChart(a,owner,win){
 if(busy||chartGame)return;
 if(!owner.line?.length)owner.line=[a.stars[0]];
 const play=chartGame={a,owner,win,line:owner.line};
 const buttons=a.stars.slice().sort((i,j)=>i-j).map(i=>{
  const [x,y]=skyPoint(a,i),sun=i===a.stars[0],moon=i===a.stars.at(-1);
  return `<button type="button" class="skyDot ${sun?'sun':moon?'moon':''}" data-star="${i}"
   aria-label="${sun?'Sol':moon?'Luna':'Estrella'}, fila ${Math.floor(i/a.size)+1}, columna ${i%a.size+1}"
   style="left:${x}%;top:${y}%">${icon(sun?'sunDisk':moon?'halfMoon':'skyPoint')}</button>`;
 }).join('');
 resize.disconnect();
 show('skyChart',`${header('Carta celeste',true)}
 <div class="play level chart">
  <section class="info"><h1>${a.name}</h1>
   <div id="chartCount" class="held"></div>
  </section>
  <div class="grid-space"><div class="tray">
   <div class="starField" role="group" aria-label="Une las estrellas para llegar a la luna" style="--cells:${a.size}">
    <svg class="wires" viewBox="0 0 100 100" aria-hidden="true">
     <path d="${skyEdges(a)}" stroke="#93b9dd" opacity=".69" stroke-dasharray="1.6 1.4" stroke-width=".66" fill="none"/>
     <polyline class="skyLine" fill="none" stroke="#ffd681" stroke-width="1.45" stroke-linejoin="round"/>
    </svg>
    ${buttons}
   </div>
  </div></div>
  <section class="under">
   <div id="hint"></div>
   <div class="pair">${mainButton('undoStar','Deshacer','secondary')}${mainButton('tipStar','Pista','secondary')}</div>
  </section>
 </div>`);
 fit();resize.observe(Q('.grid-space'));on('#back',exitChart);
 on('#undoStar',()=>undoStar(play));on('#tipStar',()=>showStarTip(play));
 for(const btn of root.querySelectorAll('[data-star]'))btn.onclick=()=>addStar(play,+btn.dataset.star);
 drawChart(play);
}
const starNode=i=>Q('[data-star="'+i+'"]');
function exitChart(){
 if(!chartGame||busy)return;
 chartGame=null;home();
}
function drawChart(play){
 const {a,line}=play,now=line.at(-1),left=a.stars.length-line.length-1;
 clearTimeout(hintTimer);
 Q('#chartCount').textContent=left<0?'¡Carta completa!':left?(left===1?'Queda una estrella':'Quedan '+left+' estrellas'):'Solo falta la luna';
 play.restartAt=0;
 Q('#undoStar').textContent='Deshacer';
 Q('#undoStar').disabled=line.length===1;
 Q('#undoStar').classList.remove('litTip');
 Q('.skyLine').setAttribute('points',skyPolyline(a,line));
 const next=skyOptions(a,line);
 for(const i of a.stars){
  const btn=starNode(i);
  btn.classList.toggle('now',i===now);
  btn.classList.toggle('done',line.includes(i));
  btn.classList.toggle('near',next.includes(i));
  btn.classList.remove('litTip');
  btn.setAttribute('aria-pressed',String(line.includes(i)));
 }
 if(left<0)return;
 if(!next.length)return suggestUndo();
 hint(left===0?'Termina tocando la luna.':line.length===1?'Toca una estrella junto al sol.':'Sigue las líneas sin repetir estrellas.');
 if(next.length===1&&(line.length===1||!left))starNode(next[0]).classList.add('litTip');
 hintTimer=setTimeout(()=>showStarTip(play),12500);
}
function suggestUndo(){
 const {line,a}=chartGame;
 // Una ayuda explícita o un final sin salida permiten volver de un toque
 // hasta la última posición que aún tiene solución.
 let n=line.length-1;
 while(n>1&&skyTip(a,line.slice(0,n))==null)n--;
 chartGame.restartAt=n;
 Q('#undoStar').classList.add('litTip');
 Q('#undoStar').textContent='Volver atrás';
 hint('Sin salida. Vuelve al último cruce.');
}
function showStarTip(play){
 if(chartGame!==play||busy)return;
 const i=skyTip(play.a,play.line);
 if(i==null)return suggestUndo();
 starNode(i).classList.add('litTip');
 hint('Prueba el punto que brilla.');
}
function undoStar(play,oneStep=false){
 if(busy||chartGame!==play||play.line.length<2)return;
 const rewind=!oneStep&&play.restartAt;
 play.line.length=rewind||play.line.length-1;
 writeSave();tone(311,.15,.06);drawChart(play);
 if(rewind)showStarTip(play);
}
async function addStar(play,i){
 if(chartGame!==play||busy)return;
 const {a,line,owner,win}=play;
 if(line.at(-2)===i)return undoStar(play,true);
 if(!skyOptions(a,line).includes(i)){
  if(!skyOptions(a,line).length)return suggestUndo();
  hint(i===a.stars.at(-1)?'Pasa por cada estrella antes de la luna.':
   line.includes(i)?'Ya has pasado por ahí.':'Toca una estrella unida a la anterior.');
  tone(202,.23,.043,0,'triangle',138);return;
 }
 line.push(i);
 const node=starNode(i),won=line.length===a.stars.length;
 if(won){busy=true;owner.line=[];win()}
 writeSave();drawChart(play);
 const scale=[330,392,440,494,587,660,784];
 tone(scale[(line.length-2)%scale.length],.37,.074);
 sparks(node,['#f5e1a3','#96edff','#e1e9ff'],won?42:9,won?1.35:.5);
 if(!won)return;
 Q('#tipStar').disabled=Q('#undoStar').disabled=true;
 Q('.starField').classList.add('finished');
 hint('¡Constelación completa!');chord([330,392,494,587,660,784,988],.12);
 await sleep(1250);busy=false;
 outcome({won:true,title:'¡Constelación completa!',art:icon('skyPoint'),text:'Has unido todas las estrellas de «'+a.name+'».',
  action:'Seguir el viaje',go:()=>{chartGame=null;home()}});
}

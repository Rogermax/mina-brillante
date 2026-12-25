// Mosaico. La primera casilla de cada pieza es el punto de colocación.
// Cada pieza ocupa como máximo una cuadrícula de 3 × 3.
const Mosaic=(()=>{
 const size=6;
 const shapes=['0','01','03','012','036','013','014','034','134','0134','0124','0345','0145','0136','03678','012345','012345678']
  .map(s=>[...s].map(Number)).map(a=>a.map(v=>[v%3-a[0]%3,Math.floor(v/3)]));
 const lines=Array.from({length:size*2},(_,i)=>Array.from({length:size},(_,j)=>i<size?size*i+j:i-size+j*size));
 function cells(board,id,at){
  const res=[];
  if(id==null||at<0||at>=board.length)return null;
  for(const [dx,dy] of shapes[id]){
   const x=at%size+dx,y=Math.floor(at/size)+dy;
   if(x<0||x>=size||y>=size||board[y*size+x])return null;
   res.push(y*size+x);
  }
  return res;
 }
 function fits(board,id){return board.some((_,i)=>cells(board,id,i))}
 function deal(board,cleared){
  const max=cleared<3?9:cleared<8?13:cleared<15?15:16;
  const tray=Array.from({length:3},()=>r(0,max));
  if(!tray.some(k=>fits(board,k)))tray[0]=0;
  return tray;
 }
 function fresh(){
  return {board:Array(size*size).fill(0),tray:[3,9,1],score:0,cleared:0,rescued:false};
 }
 function play(state,slot,at){
  const id=state.tray[slot],indices=cells(state.board,id,at);
  if(!indices)return null;
  const board=state.board.slice(),tray=state.tray.slice();
  indices.forEach(i=>board[i]=1+id%5);
  const full=lines.filter(line=>line.every(i=>board[i]));
  const n=full.length;
  full.flat().forEach(i=>board[i]=0);
  tray[slot]=null;
  const cleared=state.cleared+n;
  const score=state.score+indices.length*10+100*n*n;
  return {board,tray:tray.every(k=>k===null)?deal(board,cleared):tray,score,cleared,rescued:state.rescued};
 }
 return {size,shapes,cells,play,fits,fresh};
})();

function mosaic(){
 const m=S.mosaic||(S.mosaic=Mosaic.fresh());
 if(!S.mosaicKnown){
  sheet(`<section class="baseRoom moWelcome">
   <div class="plhead"><h2>Mosaico</h2><button class="x" id="x">Cerrar</button></div>
   <div class="moExample">${[1,2,3,4,5,1].map(i=>U('s-g'+(i-1))).join('')}</div>
   <p>Elige una pieza y toca un punto para colocarla.</p>
   <p>Completa filas o columnas de seis gemas de cualquier color.</p>
   <button class="roadPlay" id="moStart">Jugar sin gastar vidas</button></section>`);
  $('#x').onclick=closeSheet;
  $('#moStart').onclick=()=>{S.mosaicKnown=true;save();mosaic()};
  return;
 }
 const can=i=>Mosaic.fits(m.board,m.tray[i]);
 let selected=m.tray.findIndex((_,i)=>can(i));
 const stuck=selected<0;
 function draw(){
  const mini=id=>{
   if(id==null)return '<span aria-hidden="true">✓</span>';
   const offsets=Mosaic.shapes[id],min=Math.min(...offsets.map(([x])=>x));
   const width=1+Math.max(...offsets.map(([x])=>x))-min;
   return `<span class="moMini" style="--w:${width}">${offsets.map(([x,y],j)=>`<i class="${j?'':'anchor'}" style="grid-area:${y+1}/${x-min+1}">${U('s-g'+id%5)}</i>`).join('')}</span>`;
  };
  sheet(`<div class="mo"><div class="plhead"><h2>Mosaico</h2><button id="x" class="x">Salir</button></div>
   <div class="moStats"><b>${fmt(m.score)} puntos</b><span>Récord ${fmt(S.mosaicBest||0)}</span></div>
   <div class="moMeter"><span>${m.cleared} líneas</span>${[0,1,2,3,4].map(i=>`<i class="${i<(S.mosaicLines||0)%5?'on':''}"></i>`).join('')}<span>+1 PE</span></div>
   <div class="moGrid">${m.board.map((v,i)=>{
    const valid=!stuck&&Mosaic.cells(m.board,m.tray[selected],i);
    return `<button data-at="${i}" aria-label="Fila ${Math.floor(i/6)+1}, columna ${i%6+1}${v?', ocupada':''}" ${valid?'':'disabled'}>${v?U('s-g'+(v-1)):valid?'<i></i>':''}</button>`;
   }).join('')}</div>
   <div class="moTray" ${stuck?'hidden':''}>${m.tray.map((k,i)=>`<button data-slot="${i}" aria-label="Pieza ${i+1}, ${k===null?0:Mosaic.shapes[k].length} gemas" aria-pressed="${selected===i}" ${can(i)?'':'disabled'}>${mini(k)}</button>`).join('')}</div>
   <div id="moHint" role="status">${(stuck?'No caben más piezas.': 'Toca un punto del tablero.')}</div>
   ${stuck&&!m.rescued?'<button class="btn green" id="moHelp">Ganar 3 gemas con Mente</button>':''}
   <div class="routeActions"><button class="btn ghost" id="moUndo" ${S.mosaicUndo?'':'disabled'}>Deshacer</button><button class="btn blue" id="moReset">Reiniciar</button></div></div>`);
  $('#x').onclick=closeSheet;
  $('#moUndo').onclick=()=>{S.mosaic=S.mosaicUndo;S.mosaicUndo=null;save();mosaic()};
  $('#moReset').onclick=()=>{
   sheet(`<h2>¿Empezar de nuevo?</h2><p class="center big">Conservas el récord y las líneas ganadas.</p><button class="btn green" id="x">Seguir aquí</button><button class="btn ghost" id="yes">Vaciar tablero</button>`);
   $('#x').onclick=mosaic;$('#yes').onclick=()=>{S.mosaic=Mosaic.fresh();S.mosaicUndo=null;save();mosaic()};
  };
  const help=()=>exercise('tres gemas sueltas',()=>{
   m.tray=[0,0,0];m.rescued=true;S.mosaicUndo=null;
  },mosaic);
  if($('#moHelp'))$('#moHelp').onclick=help;
  if(stuck){
   const restart=()=>{S.mosaic=Mosaic.fresh();S.mosaicUndo=null;save();mosaic()};
   const undo=()=>$('#moUndo').click(),look=()=>{};
   verdict({title:'No caben más piezas',text:`Has hecho ${fmt(m.score)} puntos y ${m.cleared} ${m.cleared===1?'línea':'líneas'}.`,
    buttons:[m.rescued?['stuckNew','Empezar otra partida',restart]:['stuckHelp','Ganar 3 gemas con Mente',help],
     ...S.mosaicUndo?[['stuckUndo','Deshacer la última pieza',undo]]:[],
     m.rescued?['stuckLook','Ver el tablero',look]:['stuckNew','Empezar otra partida',restart]]});
  }
  document.querySelectorAll('[data-slot]').forEach(b=>b.onclick=()=>{selected=+b.dataset.slot;draw()});
  const squares=[...document.querySelectorAll('[data-at]')];
  const resetPreview=()=>squares.forEach(el=>el.classList.remove('moPreview'));
  squares.forEach(b=>{
   const preview=()=>{
    resetPreview();
    if(!b.disabled)Mosaic.cells(m.board,m.tray[selected],+b.dataset.at).forEach(i=>squares[i].classList.add('moPreview'));
   };
   b.onpointerdown=b.onfocus=preview;
   b.onpointercancel=b.onblur=b.onpointerleave=resetPreview;
   b.onpointerenter=e=>{if(e.pointerType==='mouse')preview()};
  });
  squares.forEach(b=>b.onclick=()=>{
   const next=Mosaic.play(m,selected,+b.dataset.at);
   if(!next)return;
   const n=next.cleared-m.cleared;
   // No se deshacen premios ya concedidos ni se vuelve a sortear la bandeja.
   S.mosaicUndo=n||m.tray.filter(v=>v!==null).length===1?null:m;
   S.mosaic=next;S.mosaicBest=Math.max(S.mosaicBest||0,next.score);
   const total=S.mosaicLines||0;
   S.mosaicLines=total+n;
   const pe=Math.floor((total+n)/5)-Math.floor(total/5);
   if(pe){addPE(pe);railwayEarn('brain',pe)}
   save();mosaic();
   if(n){
    winS();
    if(!RM){
     const placed=Mosaic.cells(m.board,m.tray[selected],+b.dataset.at);
     document.querySelectorAll('[data-at]').forEach((el,i)=>{
      if(!next.board[i]&&(m.board[i]||placed.includes(i)))el.animate(
       [{background:'#fff8af',transform:'scale(1.05)'},{background:'#ffb145',offset:.35},{transform:'scale(1)'}],
       {duration:520});
     });
    }
    $('#moHint').textContent=`${n===1?'¡Una línea!':'¡'+n+' líneas!'} +${next.score-m.score} puntos${pe?(sample||!course().train?' · +1 PE':' · +1 PE y 1 señal'):''}`;
   }else tone(490);
  });
 }
 draw();
}

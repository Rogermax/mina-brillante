// Ventana de resultado común a todos los retos. Dice qué ha pasado y lleva
// dentro el único paso siguiente. El tablero de debajo queda inactivo.
// Los botones tardan un instante en activarse para que un toque rápido en
// el tablero no cierre la ventana antes de leerla.
function outcome({won,title,text='',art='',action,go,other='',alt,mind}){
 if(won){const more=noteMind(mind);if(more)text+=(text?'<br>':'')+more}
 const mark=`<span class="verdictMark">${won?'✓':icon('i-again')}</span>`;
 sheet(title,`<div class="verdict ${won?'won':'lost'}">${art||mark}</div>
  ${text?'<p>'+text+'</p>':''}
  ${mainButton('continue',action)}${other?mainButton('elsewhere',other,'quiet'):''}`,()=>leave(go));
 const buttons=[...dialog.querySelectorAll('button')],panel=buttons[0];
 let ready=false;
 const leave=next=>{if(!ready||!panel.isConnected)return;ready=false;close();next()};
 buttons.forEach(b=>b.disabled=true);
 on('#continue',()=>leave(go));on('#elsewhere',()=>leave(alt));
 setTimeout(()=>{
  if(!panel.isConnected)return;
  ready=true;buttons.forEach(b=>b.disabled=false);panel.focus({preventScroll:true});
 },420);
}
// Lo que falta en el tablero, con el mismo recuento que el marcador.
function stillLeft(g){
 const n=leftToWin(g),L=g.L;
 const [w,m]=L.haul?['lingote']:L.parcel!=null?['gema']:L.crystal?['cristal','cristales']:['roca'];
 return (n===1?'Falta ':'Faltan ')+one(n,w,m)+'.';
}

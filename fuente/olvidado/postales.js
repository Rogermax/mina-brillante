// Cada lámina contiene cuatro escenas. La pieza usa la misma imagen
// de fondo que el modelo, también en el archivo portátil sin conexión.
const views=[
 'Martín pescador','El zorro','La lechuza','El ciervo',
 'El lince','El lobo','La nutria','La garza'
];
const photoPreviews=['postal','postal9','postal16'];
const sheetArt=id=>id<4?'ribera':'cumbres';
function landscapeAt(id,n=1,piece=0){
 const span=n/.496;
 const offset=(half,i)=>100*((.002+half/2)*span+i)/(span-1);
 return `--art:var(--img-${sheetArt(id)});--size:${100*span}%;--left:${offset(id%2,piece%n)}%;--top:${offset((id%4)>>1,Math.floor(piece/n))}%`;
}
const picture=(id,cls='')=>`<span class="print ${cls}" aria-hidden="true" style="${landscapeAt(id)}"></span>`;
function newPostcard(id,d){
 const n=d+2,slots=Array.from({length:n*n},(_,i)=>i),order=slots.slice();
 // Se barajan ciclos de posiciones distintas. El número de cambios
 // mínimos es conocido y nunca se entrega una imagen ya terminada.
 const take=()=>slots.splice(Math.floor(Math.random()*slots.length),1)[0];
 for(const count of [[2,2],[3,3,2],[5,4,3,2]][d]){
  const cycle=Array.from({length:count},take);
  cycle.forEach((v,i)=>order[v]=cycle[(i+1)%count]);
 }
 return {id,n,order};
}
const fixedPieces=photo=>photo.order.filter((v,i)=>v===i).length;
function photoHint({photo,selected}){
 // Si se ha seleccionado una pieza, se coloca esa misma en su destino.
 // El origen y el destino estarán libres en toda permutación no resuelta.
 const i=selected??photo.order.findIndex((v,i)=>i!==v);
 return [i,photo.order[i]];
}
let mosaic=null;
const panel=i=>Q('[data-panel="'+i+'"]');
const swapText='Toca dos piezas para intercambiarlas.';
function mountPhoto(photo,handlers){
 const {id,n,order}=photo;
 const row=mosaic={photo,handlers,selected:null,locked:false,model:false};
 resize.disconnect();
 show('postcard',`${header(handlers.heading,handlers.backLabel||true)}
 <div class="play level jigsaw">
  <section class="info"><h1>${views[id]}</h1>
   <div class="held" id="photoCount"></div>
  </section>
  <div class="grid-space"><div class="tray">
   <div class="mosaic" role="group" aria-label="Piezas de la postal" style="--n:${n}">
    ${order.map((_,i)=>`<button class="panel" data-panel="${i}" aria-pressed="false"><span class="print"></span></button>`).join('')}
    ${picture(id,'model')}
   </div>
  </div></div>
  <section class="under">
   <div id="hint"></div><div class="pair">
    ${mainButton('model','Ver postal','secondary')}${mainButton('photoHint','Pista','secondary')}
   </div>
  </section>
 </div>`);
 fit();resize.observe(Q('.grid-space'));on('#back',exitPhoto);
 for(const el of root.querySelectorAll('.panel'))el.onclick=()=>choosePanel(row,+el.dataset.panel);
 on('#model',()=>showModel(row,!row.model));
 on('#photoHint',()=>pointPanels(row));
 on('.model',()=>showModel(row,false));
 paintPhoto(row);hint(swapText);awaitHint(row);
}
function awaitHint(row){
 clearTimeout(hintTimer);
 if(!row.locked&&!row.model)hintTimer=setTimeout(()=>{
  if(mosaic===row&&!row.locked&&!row.model)pointPanels(row);
 },16000);
}
function exitPhoto(){
 if(!mosaic||mosaic.locked)return;
 const {back}=mosaic.handlers;
 clearTimeout(hintTimer);mosaic=null;back();
}
function paintPhoto(row){
 const {photo:{id,order,n},selected}=row;
 const cell=i=>'fila '+(1+Math.floor(i/n))+', columna '+(1+i%n);
 order.forEach((piece,i)=>{
  const el=panel(i),placed=piece===i;
  el.firstElementChild.setAttribute('style',landscapeAt(id,n,piece));
  el.classList.toggle('placed',placed);
  el.classList.remove('suggested');
  el.setAttribute('aria-pressed',String(selected===i));
  el.setAttribute('aria-label','Pieza en '+cell(i)+(placed?', bien colocada':'. Va en '+cell(piece)));
  el.disabled=placed||row.model||row.locked;
 });
 Q('#photoCount').textContent=fixedPieces(row.photo)+' de '+order.length+' en su sitio';
}
function showModel(row,showing){
 if(mosaic!==row||row.locked)return;
 row.model=showing;
 Q('.mosaic').classList.toggle('showModel',showing);
 Q('#model').textContent=showing?'Volver':'Ver postal';
 Q('#model').setAttribute('aria-pressed',String(showing));
 Q('#photoHint').disabled=showing;
 paintPhoto(row);
 hint(showing?'Así quedará la postal.':row.selected==null?swapText:'Toca la otra pieza.');
 awaitHint(row);
}
function pointPanels(row){
 if(row!==mosaic||row.locked||row.model)return;
 clearTimeout(hintTimer);
 const [i,j]=photoHint(row);
 if(i<0)return;
 paintPhoto(row);
 if(row.selected==null)panel(i).classList.add('suggested');
 panel(j).classList.add('suggested');
 hint(row.selected==null?'Intercambia las dos piezas iluminadas.':'Ahora toca la pieza iluminada.');
}
async function choosePanel(row,i){
 if(row!==mosaic||row.locked||row.model)return;
 const {photo,selected:j,handlers}=row,{order}=photo;
 if(order[i]===i)return;
 if(j==null||j===i){
  row.selected=j==null?i:null;
  const guided=panel(i).classList.contains('suggested');
  paintPhoto(row);tone(j==null?443:330,.17,.055);
  hint(j==null?'Toca la otra pieza.':swapText);
  awaitHint(row);
  if(guided&&j==null)pointPanels(row);
  return;
 }
 row.locked=true;row.selected=null;clearTimeout(hintTimer);
 [order[i],order[j]]=[order[j],order[i]];
 const placed=[i,j].filter(k=>order[k]===k);
 const won=fixedPieces(photo)===order.length;
 // Guardar primero. Al cerrar durante el último vuelo ya se ha entregado
 // el premio y al recargar no se puede volver a cobrar.
 const result=handlers.change(won);
 const a=panel(i),b=panel(j);
 for(const el of root.querySelectorAll('.panel')){
  el.classList.remove('suggested');el.setAttribute('aria-pressed','false');
 }
 if(motion()){
  const x=a.offsetLeft-b.offsetLeft,y=a.offsetTop-b.offsetTop;
  for(const [el,sign] of [[a,-1],[b,1]]){
   const dx=sign*x,dy=sign*y;
   el.animate([{transform:'none'},{transform:`translate(${dx*.5-dy*.09}px,${dy*.5+dx*.09}px) scale(.91)`},
    {transform:`translate(${dx}px,${dy}px)`}],{duration:380,easing:'ease-in-out',fill:'forwards'});
   el.style.zIndex=sign+5;
  }
  await sleep(385);
  for(const el of [a,b]){el.getAnimations().forEach(a=>a.cancel());el.style.zIndex=''}
 }else await sleep(95);
 if(row!==mosaic)return;
 row.locked=won;paintPhoto(row);
 for(const k of placed)sparks(panel(k),['#ffde87','#fff9d1','#96ffdb'],14,.85);
 if(!won){
  if(placed.length)chord([523,659,784]);else tone(330,.22,.07);
  hint(placed.length===2?'¡Las dos en su sitio!':placed.length?'¡Esa encaja!':'Busca dónde encaja cada pieza.');
  awaitHint(row);return;
 }
 Q('.mosaic').classList.add('photoDone');
 Q('#photoHint').disabled=Q('#model').disabled=true;
 Q('#photoCount').textContent='¡Postal completa!';
 hint('¡Muy bien!');chord([392,494,587,784,988]);
 await sleep(440);sparks(Q('.model'),['#ffeeac','#caf4ff','#ffbf63'],36,1.35);
 await sleep(900);
 if(mosaic===row)outcome({won:true,title:'¡Postal completa!',art:picture(photo.id),text:result.message,
  action:result.action,go:()=>{mosaic=null;result.next()},
  other:result.other,alt:()=>{mosaic=null;result.alt()}});
}

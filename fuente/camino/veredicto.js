// Ventana de resultado sobre el juego en curso. Dice qué ha pasado y contiene
// el paso siguiente. Los botones tardan un instante en activarse para que
// un toque rápido en el juego no la cierre antes de leerla.
let verdictBox=null;
function closeVerdict(){
 const box=verdictBox;verdictBox=null;
 if(box){box.close();box.remove()}
}
function verdict({won,title,text='',icon='',buttons}){
 closeVerdict();
 const box=verdictBox=document.createElement('dialog');
 box.className='verdictBox '+(won?'won':'lost');
 box.setAttribute('aria-labelledby','verdictTitle');
 box.innerHTML=`<div class="verdictMark" aria-hidden="true">${icon?U(icon):won?'✓':'↻'}</div>
  <h2 id="verdictTitle">${title}</h2>${text?'<p>'+text.replaceAll(' €','\u00a0€')+'</p>':''}
  ${buttons.map(([id,label],i)=>`<button type="button" class="${i?'roadLink':'roadPlay'}" id="${id}" disabled>${label}</button>`).join('')}`;
 document.body.appendChild(box);
 const els=[...box.querySelectorAll('button')];
 els.forEach((el,i)=>el.onclick=()=>{if(verdictBox===box){closeVerdict();buttons[i][2]()}});
 // Sin salida con Escape. Hay que elegir uno de los botones.
 box.oncancel=e=>e.preventDefault();
 box.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation()}};
 box.showModal();
 setTimeout(()=>{
  if(verdictBox!==box)return;
  els.forEach(el=>el.disabled=false);els[0].focus({preventScroll:true});
 },420);
}

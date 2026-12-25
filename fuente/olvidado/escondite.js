// El escondite guarda una sola luz extra, incluso sin postales montadas. Solo cuentan las galerías y los
// encargos nuevos. Construir la obra tras el cuarto encargo no suma dos veces.
const hidePreviews=['escondite','escondite6','escondite8'];
const routeWins=()=>S.done+(S.lake?lakeIndex():0);
function canHide(){
 const b=book();
 return !b.spark&&discovered(3)&&routeWins()>=(b.nextHide||0);
}
function inviteHide(){
 if(!canHide()||!Q('#continue'))return;
 // La invitación breve acompaña una victoria de cada cuatro. Entre
 // invitaciones, la partida sigue disponible en el álbum.
 if(S.lake?S.lake.step!==4:(S.done-19)%4!==0)return;
 const next=Q('#continue').onclick;
 Q('#continue').insertAdjacentHTML('afterend',`<button class="found" id="inviteHide">
  ${picture(2)}<span><b>El escondite</b><span>Gana una luciérnaga</span></span>${icon('glowBug')}
 </button>`);
 on('#inviteHide',()=>startHide(next));
}
function deal(list){
 const a=list.slice();
 for(let i=a.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));
  [a[i],a[j]]=[a[j],a[i]];
 }
 return a;
}
function newHide(){
 const ids=availablePhotos(),trial=hidePreviews.indexOf(chapterPreview);
 const n=trial<0?2*Math.floor(ids.length/2):4+trial*2;
 const cards=deal(ids).slice(0,n);
 return {cards,targets:deal(cards).slice(0,n/2-1),step:0,peek:true};
}
let hiding=null;
function startHide(next){
 if(game||hiding||mosaic||busy||!canHide())return;
 const b=keepBook(),r=b.hide??=newHide();
 if(r.open&&r.advance&&!next)next=home;
 r.open=true;r.advance=!!next;writeSave();
 const back=next?home:albumHome;
 hiding={r,next:next||back,back,locked:false,won:false};
 resize.disconnect();
 const ring=r.cards.length===8;
 show('hiding',`${header(next?'El valle':'Mi álbum',next?'Volver al valle':'Volver al álbum')}
 <div class="play level tracker">
  <section class="info"><h1></h1><div class="held" id="wanted"></div></section>
  <div class="grid-space"><div class="tray">
   <div class="wild deck${r.cards.length}" role="group" aria-label="Animales">
    ${r.cards.map((id,i)=>`${ring&&i===4?'<span class="nest">'+icon('glowBug')+'</span>':''}
    <button class="den" data-den="${i}">
     <span class="flip" aria-hidden="true"><span class="trackFace">${picture(id)}<span class="tag">${views[id]}</span></span><span class="night">${icon('starRose')}</span></span>
     <b>${i+1}</b><i aria-hidden="true">✓</i>
    </button>`).join('')}
   </div>
  </div></div>
  <section class="under"><div id="hint"></div>${mainButton('cover','Tapar las cartas')}</section>
 </div>`);
 on('#back',exitHide);
 on('#cover',()=>{
  if(!hiding||hiding.locked)return;
  if(hiding.won)return;
  r.peek=!r.peek;r.review=r.peek;delete r.miss;
  writeSave();paintHide();tone(r.peek?523:392,.2);
 });
 for(const el of root.querySelectorAll('.den'))el.onclick=()=>{
  findAnimal(+el.dataset.den);
 };
 paintHide();fit();resize.observe(Q('.grid-space'));
}
function exitHide(){
 if(!hiding||hiding.locked)return;
 const {r,back}=hiding;
 hiding=null;delete r.open;delete r.advance;writeSave();back();
}
function paintHide(){
 const {r,won}=hiding;
 const id=r.targets[r.step],target=Q('#wanted'),study=r.peek&&!r.review;
 Q('h1').textContent=won?'¡Muy bien!':study?'El escondite':'¿Dónde está?';
 target.innerHTML=won?icon('glowBug')+'¡Una luciérnaga!':study?
  icon('glowBug')+'Gana una luciérnaga':picture(id)+views[id]+
  (r.targets.length===1?'':`<small>${r.step+1} de ${r.targets.length}</small>`);
 for(const el of root.querySelectorAll('.den')){
  const i=+el.dataset.den,animal=r.cards[i],seen=r.targets.indexOf(animal);
  const found=seen>=0&&seen<r.step,open=won||r.peek||found||i===r.miss;
  el.classList.toggle('covered',!open);
  el.classList.toggle('tracked',found);
  el.setAttribute('aria-label','Carta '+(i+1)+(open?', '+views[animal]:', tapada')+
   (found?', encontrada':''));
  el.disabled=open;
 }
 const btn=Q('#cover');
 btn.textContent=r.peek?'Tapar las cartas':'Volver a mirar';
 btn.className=r.peek?'primary':'secondary';
 btn.style.visibility=won?'hidden':'';
 btn.setAttribute('aria-expanded',String(r.peek));
 const message=won?'¡Los has encontrado todos!':
  study?'Recuerda dónde está cada animal.':
  r.peek?'Fíjate en su sitio y tapa las cartas.':
  r.miss!=null?views[r.cards[r.miss]]+'. Sigue buscando.':'Toca la carta de este animal.';
 hint(message);
 if(!study&&!won)live('¿Dónde está? '+views[id]+'. '+message);
}
async function findAnimal(i){
 const h=hiding;
 if(!h||h.locked||h.won||h.r.peek)return;
 const {r}=h,el=Q('[data-den="'+i+'"]');
 if(!el||el.disabled)return;
 // El error permanece a la vista hasta que el jugador elige otra carta.
 if(r.cards[i]!==r.targets[r.step]){
  r.miss=i;writeSave();paintHide();tone(330,.22);return;
 }
 if(r.miss!=null){
  Q('[data-den="'+r.miss+'"]').classList.add('covered');
  delete r.miss;
 }
 h.locked=true;
 r.step++;
 const b=keepBook();
 h.won=r.step===r.targets.length;
 // La recompensa y el cierre se guardan juntos antes de la animación.
 if(h.won){b.spark=true;b.nextHide=routeWins()+4;delete b.hide}
 writeSave();
 el.classList.remove('covered');el.classList.add('tracked');
 hint(h.won?'¡Lo has conseguido!':'¡Muy bien!');chord([523,659,784]);
 await sleep(310);sparks(el,['#ffe3a2','#fff5dc','#87ffdd'],22);
 await sleep(h.won?900:690);
 paintHide();h.locked=false;
 if(h.won){
  chord([392,523,659,784,1047]);sparks(Q('#wanted'),['#ffed97','#a7fff5'],22);
  outcome({won:true,title:'¡Muy bien!',art:icon('glowBug'),
   text:'Ganas una luciérnaga. Te dará dos jugadas más cuando te hagan falta.',
   action:r.advance?'Seguir jugando':'Volver al álbum',go:()=>{hiding=null;h.next()}});
 }
}

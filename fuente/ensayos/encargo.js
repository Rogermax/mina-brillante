// Portadilla del ensayo. Nada de esto se guarda ni forma parte de la aventura.
let sight=null,hintTimer=0,large=false;
const lab=false,chapterPreview='encargo';
const discovered=()=>false,albumHome=()=>{},preferences=()=>{};
const resize={disconnect(){}};
const levelNames=['Fácil','Media','Difícil'];
const playable=ORDER.examples.map(e=>e.seq);
function tryouts(){
 show('logger',`${header('')}
 <div class="tale"><div class="land logger" aria-hidden="true"><div class="landscape"></div></div>
 <div class="page"><h1>El encargo de Tomás</h1>
  <p>«Te enseño qué herramientas necesito. Tú me las das en el mismo orden».</p>
  <div class="tryouts">${ORDER.examples.map((e,i)=>mainButton('try'+i,levelNames[i]+' · '+e.seq.length+' herramientas')).join('')}</div>
 </div></div>`);
 ORDER.examples.forEach((e,i)=>on('#try'+i,()=>tryOrder(i)));
}
function tryOrder(i){
 const {turns}=ORDER.examples[i],last=i===ORDER.examples.length-1,seq=playable[i];
 startOrder(i,seq,tryouts,()=>{
  // El ejemplo sale la primera vez. Después, un pedido nuevo del mismo tamaño.
  playable[i]=ORDER.random(seq.length,seq);
  return {message:'Ganarías +'+turns+' jugadas. Es un premio de ensayo.',
   label:last?'Otro pedido de 4':'Siguiente pedido',next:()=>tryOrder(last?i:i+1)};
 });
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&ordering){e.preventDefault();exitOrder()}});
tryouts();

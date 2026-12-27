// El encargo de Tomás. Enseña un pedido de herramientas, el jugador lo oculta
// cuando quiere y lo repite en orden. Sin reloj. Volver a mirar es gratis y
// conserva los aciertos. Un error vuelve a enseñar el pedido desde el
// principio, para que no se resuelva probando herramientas.
const orderPreviews=['encargo','encargo3','encargo4'];
const ORDER=(()=>{
 const tools=[
  {name:'Farol',the:'El farol',note:330},
  {name:'Hacha',the:'El hacha',note:440},
  {name:'Sierra',the:'La sierra',note:587}
 ];
 const create=seq=>({seq:seq.slice(),step:0,hidden:false,miss:null,won:false});
 function hide(r){
  if(r.hidden||r.won)return false;
  return r.hidden=true;
 }
 function look(r){
  if(!r.hidden||r.won)return false;
  if(r.miss!=null)r.step=0;
  r.hidden=false;r.miss=null;
  return true;
 }
 // El error se queda a la vista. Solo se sigue volviendo a mirar el pedido.
 function place(r,k){
  if(!r.hidden||r.won||r.miss!=null||!tools[k])return null;
  if(k!==r.seq[r.step]){r.miss=k;return 'miss'}
  r.miss=null;r.step++;
  if(r.step<r.seq.length)return 'ok';
  r.won=true;return 'win';
 }
 // Nunca pide la misma herramienta dos veces seguidas. Así un doble toque
 // sin querer se puede ignorar sin perder un toque válido.
 function random(n){
  const seq=[];
  while(seq.length<n){
   const k=Math.floor(Math.random()*tools.length);
   if(k!==seq[seq.length-1])seq.push(k);
  }
  return seq;
 }
 return {tools,create,hide,look,place,random};
})();
// Tres siluetas y colores distintos. El pico y el hacha juntos se confundían.
const orderArt=k=>k===1?tool(1,true):icon(k?'tooth':'lantern','sawTool');
// Tomás se presenta en el aserradero. Hasta su clase no reparte encargos.
const knowsTomas=()=>orderPreviews.includes(chapterPreview)||!!S.north?.tools.wood;
let ordering=null;
function startOrder(seq,back,reward,exit='Volver a los retos'){
 const row=ordering={r:ORDER.create(seq),back,reward,exit,last:null,shown:-Infinity,errors:0};
 resize.disconnect();
 show('order',`${header('Encargo de Tomás',exit)}
 <div class="errand">
  <section class="client"><span class="portrait" aria-hidden="true"></span><h1></h1></section>
  <div class="slots" role="group" aria-label="Pedido" style="--n:${seq.length}">${seq.map(()=>'<span class="slot" role="img"></span>').join('')}</div>
  <div id="hint"></div>
  <div class="kit" role="group" aria-label="Herramientas">${ORDER.tools.map((t,k)=>`<button data-tool="${k}">${orderArt(k)}<span>${t.name}</span></button>`).join('')}</div>
  ${mainButton('orderAction','')}
 </div>`);
 on('#back',exitOrder);
 on('#orderAction',()=>{
  if(ordering!==row)return;
  const r=row.r;
  if(r.won)return;
  // Quien iba a volver a mirar justo ahora no debe ocultarlo sin querer.
  if(performance.now()-row.shown<700)return;
  if(r.hidden)ORDER.look(r);else ORDER.hide(r);
  row.last=null;tone(r.hidden?392:523,.2);paintOrder();
 });
 for(const el of root.querySelectorAll('[data-tool]'))el.onclick=()=>giveTool(+el.dataset.tool);
 paintOrder();
}
function exitOrder(){
 if(!ordering)return;
 // El premio ya está guardado cuando se acierta la última herramienta.
 const {r,back,next}=ordering;ordering=null;(r.won?next:back)();
}
function paintOrder(){
 const {r}=ordering;
 Q('h1').textContent=r.won?'¡Pedido completo!':r.hidden?'¿Qué necesito ahora?':'Esto es lo que necesito';
 root.querySelectorAll('.slot').forEach((el,i)=>{
  const placed=i<r.step,wrong=r.hidden&&i===r.step&&r.miss!=null;
  const k=wrong?r.miss:placed||!r.hidden?r.seq[i]:null;
  el.className='slot'+(placed?' ok':wrong?' wrong':k==null?' closed':'')+(r.hidden&&!r.won&&i===r.step?' now':'');
  const art=k==null?'?':String(k);
  // Cambiar solo el hueco que toca evita que parpadeen los aciertos.
  if(el.dataset.art!==art){
   el.dataset.art=art;
   el.innerHTML=`<b>${i+1}</b>`+(k==null?'<span class="unknown">?</span>':orderArt(k))+'<i>✓</i>';
  }
  el.setAttribute('aria-label',(i+1)+', '+(k==null?'oculta':ORDER.tools[k].name+(placed?', correcta':wrong?', no va aquí':'')));
 });
 for(const el of root.querySelectorAll('[data-tool]'))el.setAttribute('aria-disabled',String(!r.hidden||r.won||r.miss!=null));
 const button=Q('#orderAction');
 button.textContent=r.hidden?'Volver a mirar':'Ocultar el pedido';
 button.className=r.hidden?'secondary':'primary';
 button.style.visibility=r.won?'hidden':'';
 hint(r.won?ORDER.tools[r.seq[r.step-1]].the+'. ¡Eso es todo!':
  !r.hidden?(r.step?'Llevas '+r.step+' de '+r.seq.length+'. Ocúltalo cuando quieras.':'Mira el orden y ocúltalo cuando quieras.'):
  r.miss!=null?ORDER.tools[r.miss].the+' no iba ahora.':
  r.step?'¡Bien! ¿Cuál va después?':'Toca las herramientas en el mismo orden.');
}
async function giveTool(k){
 const row=ordering;
 if(!row||row.r.won)return;
 const r=row.r;
 if(!r.hidden){
  tone(262,.14);hint('Primero oculta el pedido.');
  Q('#orderAction').animate?.([{scale:1},{scale:1.06},{scale:1}],{duration:motion()?360:1});
  return;
 }
 const now=performance.now();
 if(row.last?.k===k&&now-row.last.at<450)return;
 const result=ORDER.place(r,k);
 if(!result)return;
 row.last={k,at:now};
 paintOrder();
 if(result==='miss'){
  tone(206,.3,.055,0,'triangle',152);
  // Si ya ha vuelto a mirar, esta espera no debe avisar de un error antiguo.
  const error=++row.errors;
  await sleep(1000);
  if(ordering===row&&r.miss!=null&&row.errors===error)outcome({title:'Esa no era',
   text:ORDER.tools[k].the+' no iba ahora. Mira el pedido y empieza otra vez.',action:'Mirar el pedido',
   go:()=>{ORDER.look(r);row.last=null;row.shown=performance.now();paintOrder()},other:row.exit,alt:exitOrder});
  return;
 }
 const slot=root.querySelectorAll('.slot')[r.step-1];
 tone(ORDER.tools[k].note,.45,.09,0,'triangle');
 sparks(slot,['#ffdb85','#fff4af','#a7f3c5'],12,.7);
 if(result!=='win')return;
 Object.assign(row,row.reward());
 // El último acierto se queda a la vista antes de la ventana de victoria.
 await sleep(1000);
 if(ordering!==row)return;
 chord();sparks(slot,['#ffdb85','#fff9ec'],24,1.2);
 outcome({won:true,title:'¡Pedido completo!',text:row.message,art:row.art,action:row.action||'Volver a la mina',go:exitOrder});
}

// El planetario se paga una sola vez. Ensayar un dibujo o cambiarlo siempre es gratis.
let ink=[];
function starDrawing(seq,cls,full=false){
 const point=n=>[n%5*100+50,Math.floor(n/5)*100+50];
 const points=seq.map(n=>point(n).join(',')).join(' ');
 const stars=[...new Set(seq)].map(n=>{
  const [x,y]=point(n);
  const r=full?10:n===seq[0]?17:11;
  return `<g transform="translate(${x} ${y})">
    <circle r="${r*1.6}" fill="#91dfff" opacity=".28"/>
    <path d="M0 -${r*1.7} ${r*.38} -${r*.38} ${r*1.45} 0 ${r*.38} ${r*.38} 0 ${r*1.7} -${r*.38} ${r*.38} -${r*1.45} 0 -${r*.38} -${r*.38}Z" fill="#ffffda"/>
    <circle r="${r*.44}" fill="white"/>
    </g>`;
 }).join('');
 return `<svg class="${cls}" aria-hidden="true" viewBox="0 0 500 300" preserveAspectRatio="none">
   <polyline points="${points}" stroke="#88d7ff" stroke-width="${full?6:9}" stroke-linejoin="round" fill="none" opacity=".58"/>
   <polyline points="${points}" stroke="#f3fdfa" stroke-width="${full?2.8:4}" stroke-linejoin="round" fill="none"/>
   ${stars}</svg>`;
}
function planetariumEntry(){
 if(countRelics()<3)return action('mine',ic('s-pico')+'Buscar en la mina');
 if(!V.canProject(s))return `<p class="description">El astrolabio de la cámara puede proyectar las tres reliquias sobre tu valle.</p>`+
  (s.built.length<3?action('valley','Terminar las obras'):action('mine','Abrir la cámara','primary',3));
 const owned=s.stars.length>0,missing=V.planetarium-s.coins;
 if(!owned&&missing>0)return `<p class="description">Te faltan ${missing} materiales para encender el planetario. Quedan más bajo las rocas.</p>`+action('mine','Buscar monedas');
 return action('edit',ic('em-raiz')+(owned?'Cambiar mi constelación':'Dibujar mi constelación'))+action('valley','Ver mi valle','textButton');
}
function atelier(){
 const ok=V.validStars(ink),paid=s.stars.length>0;
 const dots=Array.from({length:15},(_,i)=>{
  const active=ink.includes(i),last=ink.at(-1)===i;
  const label=`Estrella ${i+1}, fila ${Math.floor(i/5)+1}, columna ${i%5+1}${last?', último punto':active?', ya visitada':''}`;
  return action('trace','<i></i>','dot'+(active?' line':'')+(last?' current':''),i,`aria-label="${label}" aria-pressed="${active}"`);
 }).join('');
 const scene=`<div class="scene planetarium" role="group" aria-label="Dibuja sobre las quince estrellas">
  <div class="starboard">${starDrawing(ink,'thread',true)}${dots}</div>
 </div>`;
 return frame(scene,`<p class="eyebrow">Colección · Planetario</p><h1>Tu constelación</h1>
   <p class="description">Toca al menos tres estrellas distintas para unirlas. Puedes dibujar una letra o una figura.</p>
   <div class="traceTools">
    ${action('backStar','Deshacer','quiet','',ink.length?'':'disabled')}
    ${action('clearStars','Borrar trazo','quiet','',ink.length?'':'disabled')}
   </div>
   <p class="inkStatus" role="status">${ink.length===24?'Trazo completo':ink.length?new Set(ink).size+' de 15 estrellas usadas':'Elige dónde empezar'}</p>
   ${action('project',paid?'Guardar en el cielo':'Iluminar por '+amount(V.planetarium),'primary','',ok?'':'disabled')}
   <p class="edits">${paid?'Puedes redibujarla gratis.':'Solo pagas la primera vez. Después, cada cambio es gratis.'}</p>
   ${action('book','Volver a la colección','textButton')}`);
}
function trace(n){
 if(page!=='estrellas'||n===ink.at(-1))return;
 if(ink.length>=24){note('Puedes deshacer para cambiar el dibujo.');return}
 ink.push(n);sound('tick');
 draw();
}
function project(){
 if(page!=='estrellas'||!V.project(s,ink))return;
 save();jump('valle',3,true);sound('build');
 spark('build',$('.signature'));
 note('Tu constelación brilla sobre el valle');
}

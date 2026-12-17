const motionPref=matchMedia('(prefers-reduced-motion: reduce)');
let RM=motionPref.matches;
function applyMotion(){
 RM=motionPref.matches||!!S.still;
 document.documentElement.classList.toggle('still',RM);
}
motionPref.addEventListener?.('change',()=>{if(S)applyMotion()});
function opts(){
 const control=(id,title,active,hint,disabled=false)=>`<button class="pref" id="${id}" aria-pressed="${active}" ${disabled?'disabled':''}>
  <span><b>${title}</b><small>${hint}</small></span><i>${active?'Sí':'No'}</i></button>`;
 const sizes=['Normal','Grande','Muy grande'];
 sheet(`<section class="settings">
  <div class="plhead"><h2>Ajustes</h2><button class="x" id="x">Cerrar</button></div>
  <h3>Tamaño de letra</h3>
  <div class="seg" id="sizes">${sizes.map((name,i)=>`<button data-s="${i+1}" aria-label="${name}" aria-pressed="${S.size===i+1}">${name}</button>`).join('')}</div>
  <p class="prefSample">Toca dos gemas iguales.</p>
  ${control('snd','Sonido',S.sound,'Notas al jugar y al ganar')}
  ${control('still','Reducir movimiento',RM,motionPref.matches?'Activado en tu dispositivo':'Acorta los efectos y la celebración',motionPref.matches)}
  ${control('hints','Pistas automáticas',S.hints!==false,'Señala un grupo si te detienes')}
  ${navigator.vibrate?control('vibration','Vibración',S.vibration!==false,'Al seleccionar una ayuda') : ''}
  <p class="sub">${sample?'Estás en una prueba. Los cambios se perderán al recargar la página.':'Tu progreso se guarda en este dispositivo.'}</p>
  ${sample?'':'<details class="startOver"><summary>Volver a empezar</summary><p>Se perderán los niveles, los talentos, el tren y las monedas y los récords de la campaña. El prólogo del valle se conserva.</p><button class="btn ghost" id="reset">Borrar mi progreso…</button></details>'}
 </section>`);
 $('#x').onclick=closeSheet;
 for(const b of document.querySelectorAll('#sizes button'))b.onclick=()=>{S.size=+b.dataset.s;applySize();save();opts()};
 for(const [id,key] of [['snd','sound'],['still','still'],['vibration','vibration'],['hints','hints']]){
  const el=$('#'+id);if(!el)continue;
  el.onclick=()=>{
   S[key]=el.getAttribute('aria-pressed')!=='true';
   if(key==='sound'){
    if(S.sound){if(mix)mix.gain.value=.78;chime(392)}
    else if(mix)mix.gain.value=0;
   }
   if(key==='vibration')buzz(15);
   if(key==='still')applyMotion();
   save();el.setAttribute('aria-pressed',String(S[key]));el.querySelector('i').textContent=S[key]?'Sí':'No';
  };
 }
 const reset=$('#reset');
 if(reset)reset.onclick=()=>{
  sheet(`<h2>¿Borrar todo tu progreso?</h2>
   <p>Estás en el nivel ${S.lvl}. Si empiezas de cero, perderás esta partida y sus recompensas. Esta acción es permanente.</p>
   <button class="btn green" id="keepSave">Conservar mi partida</button>
   <button class="btn ghost" id="confirmReset">Sí, borrar la partida</button>`);
  $('#keepSave').onclick=opts;
  $('#confirmReset').onclick=()=>{
   const {size,style,sound,still,vibration,hints}=S;
   load({...fresh(),seen:true,size,style,sound,still,vibration,hints});save();closeSheet();scrollCur();
  };
 };
}

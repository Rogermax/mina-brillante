const motionPref=matchMedia('(prefers-reduced-motion: reduce)');
let RM=motionPref.matches;
function applyMotion(){
 RM=motionPref.matches;
 document.documentElement.classList.toggle('still',RM);
}
motionPref.addEventListener?.('change',()=>{if(S)applyMotion()});
function opts(){
 const control=(id,title,active)=>`<button class="pref" id="${id}" aria-pressed="${active}">
  <b>${title}</b><i>${active?'Sí':'No'}</i></button>`;
 const sizes=['Normal','Grande','Muy grande'];
 sheet(`<section class="settings">
  <div class="plhead"><h2>Ajustes</h2><button class="x" id="x">Cerrar</button></div>
  <h3>Tamaño de letra</h3>
  <div class="seg" id="sizes">${sizes.map((name,i)=>`<button data-s="${i+1}" aria-label="${name}" aria-pressed="${S.size===i+1}">${name}</button>`).join('')}</div>
  <div class="switches">
   ${control('snd','Sonido',S.sound)}
   ${control('hints','Pistas automáticas',S.hints!==false)}
   ${navigator.vibrate?control('vibration','Vibración',S.vibration!==false):''}
  </div>
  <div class="settingsLinks">
   <button id="mStyle">Aspecto</button>
   <button id="mWhy">Cómo jugar</button>
   <button id="mFb">Opinión</button>
   <button id="mData">Partida</button>
  </div>
 </section>`);
 $('#x').onclick=closeSheet;
 for(const b of document.querySelectorAll('#sizes button'))b.onclick=()=>{S.size=+b.dataset.s;applySize();save();opts()};
 for(const [id,key] of [['snd','sound'],['vibration','vibration'],['hints','hints']]){
  const el=$('#'+id);if(!el)continue;
  el.onclick=()=>{
   S[key]=el.getAttribute('aria-pressed')!=='true';
   if(key==='sound'){
    if(S.sound){if(mix)mix.gain.value=.78;chime(392)}
    else if(mix)mix.gain.value=0;
   }
   if(key==='vibration')buzz(15);
   save();el.setAttribute('aria-pressed',String(S[key]));el.querySelector('i').textContent=S[key]?'Sí':'No';
  };
 }
 $('#mStyle').onclick=styleMenu;
 $('#mWhy').onclick=helpLevels;
 $('#mFb').onclick=()=>{closeSheet();setTimeout(feedback,250)};
 $('#mData').onclick=saveOptions;
}
function saveOptions(){
 sheet(`<section class="baseRoom">
  <div class="baseTop"><button id="x" class="homeBack">‹ Ajustes</button><h2>Partida</h2></div>
  <p>${sample||Journey.preview?'Esta prueba está separada de tu partida.':'Tu progreso se guarda en este dispositivo.'}</p>
  ${course().events||S.custom?'<button id="mWork" class="roadSecondary">Taller de niveles</button>':''}
  ${sample?'':'<button class="roadLink" id="reset">Borrar mi progreso…</button>'}
  <p class="roadNote">Mina Brillante · ${APPV}</p>
 </section>`);
 $('#x').onclick=opts;
 if($('#mWork'))$('#mWork').onclick=work;
 const reset=$('#reset');
 if(reset)reset.onclick=()=>{
  sheet(`<h2>¿Borrar todo tu progreso?</h2>
   <p>Perderás los niveles, el tren, las mejoras y los premios. Conservarás las obras del valle. No podrás deshacerlo.</p>
   <button class="btn green" id="keepSave">Conservar mi partida</button>
   <button class="btn ghost" id="confirmReset">Sí, borrar la partida</button>`);
  $('#keepSave').onclick=opts;
  $('#confirmReset').onclick=()=>{
   const {size,style,sound,vibration,hints}=S;
   load({...fresh(),seen:true,size,style,sound,vibration,hints});save();closeSheet();scrollCur();
  };
 };
}

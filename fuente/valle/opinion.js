// El jugador elige el destinatario. El texto se queda en la pestaña hasta que decide compartirlo.
let draft='';
function opinion(){
 const share=!!(window.Android?.share||navigator.share);
 modal(`<p class="eyebrow">El valle de las estrellas</p>
  <h2 id="modalName">Tu opinión</h2>
  <label for="thought">¿Qué te ha gustado? ¿Qué cambiarías?</label>
  <textarea id="thought" rows="4" maxlength="1600" placeholder="Escribe aquí tu comentario"></textarea>
  <p class="small" id="delivery" role="status">${share?'Al compartir, elige la aplicación y la persona que lo recibirá.':'Copia tu opinión y pégala en un mensaje.'}</p>
  ${share?action('sendThought','Compartir opinión'):''}
  ${action('copyThought','Copiar texto',share?'quiet':'primary')}
  ${action('close','Volver al juego','textButton')}`);
 const field=$('#thought');
 field.value=draft;
 field.oninput=()=>{draft=field.value};
}
async function shareThought(copy){
 const field=$('#thought'),status=$('#delivery');
 const text=field.value.trim();
 if(!text){status.textContent='Escribe tu opinión antes de continuar.';field.focus();return}
 const title='Mina Brillante · El valle de las estrellas';
 const message=title+'\n\n'+text;
 try{
  if(copy){
   await navigator.clipboard.writeText(message);
   status.textContent='Texto copiado. Ya puedes pegarlo en un mensaje.';
  }else if(window.Android?.share){
   window.Android.share(message,'');
  }else{
   await navigator.share({title,text:message});
  }
 }catch(err){
  if(err.name==='AbortError'){status.textContent='Has cancelado. Tu texto sigue aquí.';return}
  field.focus();field.select();
  status.textContent='El texto está seleccionado. Usa la opción Copiar para llevarlo a un mensaje.';
 }
}

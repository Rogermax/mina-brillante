// El taller usa las mismas ventanas y la misma partida que los niveles de gemas.
const railCount=(n,noun,plural=noun+'s')=>n+' '+(n===1?noun:plural);
function trainMap(){
 const go=$('#openTrain');
 if(!go)return;
 const t=Rail.status(S);
 const badge=t.workReady?'✓':t.win?Math.min(t.r.wins,t.q.wins)+'/'+t.q.wins:t.mind?'Mente':'Monedas';
 go.innerHTML=U('rail-icon')+'Mi tren<span>'+badge+'</span>';
 go.classList.toggle('available',t.workReady);
 go.setAttribute('aria-label','Mi tren. '+(t.workReady?'Listo para continuar. ':'')+railCount(t.r.wins,'victoria')+' y '+railCount(t.r.brain,'reto')+'.');
 go.onclick=()=>openRail();
}
function trainPrize(){
 const {r,q,workReady}=Rail.status(S);
 const line=workReady?(q.puzzle?'Trazar la vía':q.delivery?'Completar entrega':'Ir al taller'):'Ver mi tren';
 const progress=r.wins>q.wins?railCount(r.wins,'vía')+' en reserva':
  q.wins===1?'Victoria conseguida':r.wins+' de '+railCount(q.wins,'victoria');
 return `<button id="wonRail" class="railWin ${workReady?'available':''}">${U('rail-icon')}
  <span><b>+1 vía · ${q.label}</b><small>${progress} · ${line}</small></span><i>›</i></button>`;
}
function railAction(action,label,tone='primary',more=''){
 return `<button type="button" class="rwBtn ${tone}" data-rail="${action}" ${more}>${label}</button>`;
}
const railwayEarn=(k,n=1)=>{if(!sample)Rail.earn(S,k,n)};
function openRail(){
 if(sample||!$('#play').hidden)return;
 railwaySheet(railWorkshop());
}
function railwaySheet(view){
 sheet(`<section id="railScreen">${view}</section>`);
 const frame=$('#railScreen');
 frame.setAttribute('role','dialog');
 frame.setAttribute('aria-modal','true');
 frame.setAttribute('aria-label',frame.querySelector('.rwTop span').textContent);
 frame.tabIndex=-1;
 frame.focus({preventScroll:true});
 frame.addEventListener('keydown',e=>{
  if(e.key==='Escape'){e.preventDefault();frame.querySelector('[data-rail=close]').click()}
  else if(e.key==='Tab'){
   const buttons=frame.querySelectorAll('button:not(:disabled),a[href]'),first=buttons[0],last=buttons[buttons.length-1];
   if(e.shiftKey&&(e.target===first||e.target===frame)){e.preventDefault();last.focus()}
   else if(!e.shiftKey&&e.target===last){e.preventDefault();first.focus()}
  }
 });
 frame.addEventListener('click',e=>{
  const button=e.target.closest('button[data-rail]');
  if(!button||button.disabled||!frame.contains(button)||!frame.isConnected)return;
  const n=Number(button.dataset.i);
  switch(button.dataset.rail){
   case 'close':closeSheet();scrollCur();$('#openTrain')?.focus({preventScroll:true});return;
   case 'work':return openRail();
   case 'atlas':return railwaySheet(railAtlas());
   case 'place':return railwaySheet(railPostcard(n));
   case 'trip':return railwaySheet(railPostcard(n,true));
   case 'paint':return railwaySheet(railPaint(S.tren.paint));
   case 'preview':return railwaySheet(railPaint(n));
   case 'apply':{
    const ok=Rail.repaint(S,n);
    if(ok){save();hud();winS()}
    return railwaySheet(railPaint(S.tren.paint,ok));
   }
   case 'play':closeSheet();scrollCur();preLevel(S.lvl);return;
   case 'past':closeSheet();travel();return;
   case 'mind':closeSheet();training(undefined,true);return;
   case 'build':return assemble(n);
   case 'route':return openSwitchboard();
   case 'square':return switchboardAction('square',n);
   case 'undo':case 'restart':case 'hint':return switchboardAction(button.dataset.rail);
  }
 });
}
function railTop(title,back=false){
 return `<div class="rwTop">
  ${railAction('close','‹ Mina','back','id="x" aria-label="Volver a la mina"')}
  <span>${title}</span>
  ${back?railAction('work','Taller','back'):railAction('atlas','Ruta','back')}
 </div>`;
}
const railArt=(z,opts)=>trainPainting(S.tren,z,opts);
function railRow(icon,word,have,need){
 if(!need)return '';
 const ok=have>=need;
 return `<div class="rwRow ${ok?'has':''}">${U(icon)}<span>${word}</span>
  <em><i style="width:${Math.min(have,need)/need*100}%"></i></em>
  <b>${Math.min(have,need)} / ${need}${ok?' ✓':''}</b></div>`;
}
function railWorkshop(){
 const t=Rail.status(S),{q,r,win,mind,gold,workReady,id}=t,area=Rail.zones[q.z];
 const ready=workReady&&(!q.puzzle||Rail.solved(Rail.board(r),r.path));
 const stock=`<div class="rwWallet">${U('s-coin')}${fmt(S.coins)} <span>monedas de la campaña</span></div>`;
 let actions='',tip='';
 if(ready){
  actions=railAction('build',q.delivery?'Entregar el pedido':'Montar por '+q.price+' monedas','primary',`data-i="${id}"`);
  tip=q.delivery?'Recibirás '+q.reward+' monedas y '+BOO[q.power].n.toLowerCase()+'.':'Se usarán las victorias y los retos indicados. Guardas el resto.';
 }else if(workReady){
  actions=railAction('route',q.delivery?'Abrir el desvío':'Trazar la vía');
  tip='Une las estaciones para terminar este tramo.';
 }else{
  if(win||gold)actions=railAction('play','Jugar el nivel '+S.lvl);
  if(mind)actions+=railAction('mind','Ganar una señal · Mente',actions?'soft':'primary');
  if((win||gold)&&S.lvl>1)actions+=railAction('past','Repetir un nivel anterior','light');
  tip=win?'Cada victoria te da una vía. También cuentan los niveles repetidos.':gold?(gold===1?'Falta una moneda':'Faltan '+railCount(gold,'moneda'))+'. Sigue jugando para conseguirlas.':'Supera un juego de Mente. También sirven Acueductos y Astrolabio.';
 }
 const cargo=`<div class="rwStock">En reserva · ${railCount(r.wins,'vía')} y ${railCount(r.brain,'señal','señales')}</div>`;
 return `${railTop('Ferrocarril')}
  <div class="rwLayout">
   <div class="rwLeft">${railArt(q.z)}
    <div class="rwLocation">
      <span>${q.delivery?'Línea completa':'Estación '+(q.z+1)+' de 6'}</span>
      <h2>${area.name}</h2>
      ${q.delivery?'':`<div class="rwStages" aria-label="${q.part} de 4 piezas">
        ${area.pieces.map((piece,i)=>`<i class="${i<q.part?'made':i===q.part?'now':''}"></i>`).join('')}</div>`}
    </div>
   </div>
   <div class="rwRight">
    <div class="rwOver">${q.delivery?'Flete · '+area.cargo:area.cargo+' · Pieza '+(q.part+1)+' de 4'}</div>
    <h3>${q.label}</h3><p class="rwDesc">${q.desc}</p>
    <div class="rwNeeds">
     ${railRow('rail-icon','Victorias',r.wins,q.wins)}
     ${railRow('s-brain','Señales',r.brain,q.brain)}
     ${railRow('s-coin','Monedas',S.coins,q.price)}
    </div>
    ${actions}<p class="rwTip">${tip}</p>
    ${q.delivery?'':`<div class="rwReward">${U(area.icon)}<span><b>Al terminar esta estación</b>${area.gift}</span></div>`}
    ${stock}${cargo}
    ${r.built>=4?railAction('paint','Pintar mi tren','light'):''}
   </div>
  </div>`;
}
function railAtlas(){
 const {r,q}=Rail.status(S);
 return `${railTop('Las seis estaciones',true)}
  <div class="rwAtlas">
   <p class="rwBrief">${r.built} de ${Rail.total} obras${r.trips?' · '+railCount(r.trips,'servicio'):''} · ${railCount(r.wins,'vía')} en reserva</p>
   <div class="rwPlaces">
    ${Rail.zones.map((area,z)=>{
     const open=z<Rail.opened(r),complete=z<Rail.finished(r),next=q.z===z;
     const state=complete?'Ventaja activa':open?Math.max(0,r.built-z*4)+' de 4 piezas':'Tras la estación '+z;
     return `<button class="rwPlace rwZone${z} ${next?'current':''}" data-rail="place" data-i="${z}" ${open?'':'disabled'}>
       <span class="rwPhoto"><span class="rwPainting"></span>${!open?U('s-lock'):''}</span>
       <span><b>${area.name}</b><small>${state}</small></span>
     </button>`;
    }).join('')}
   </div>
   ${railAction('work','Continuar · '+q.label)}
   ${r.built?railAction('trip','Ver mi tren en el valle','soft',`data-i="${q.z}"`):''}
   <p class="rwTip">Monta las cuatro piezas de cada estación para abrir el siguiente paisaje. Tus mejoras se conservan al renacer.</p>
   <a class="rwText" href="index.html">Volver a mi valle</a>
  </div>`;
}
function railPostcard(z,full=false){
 if(!Number.isInteger(z)||z<0||z>=Rail.opened(S.tren))return openRail();
 const area=Rail.zones[z],finished=z<Rail.finished(S.tren);
 const r=S.tren,max=Rail.opened(r),action=full?'trip':'place';
 const step=(toward,label)=>railAction(action,label,'soft',`data-i="${toward}" ${toward<0||toward>=max?'disabled':''}`);
 const tour=max>1?`<div class="rwRide">${step(z-1,'‹ Anterior')}<b>${z+1} / ${max}</b>${step(z+1,'Siguiente ›')}</div>`:'';
 const toggle=r.built>4?railAction(full?'place':'trip',full?(z?'Ver el vagón':'Ver la locomotora'):'Ver el tren entero','light',`data-i="${z}"`):'';
 return `${railTop(full?'Mi tren':'Cuaderno de viaje',true)}
  <div class="rwLayout"><div class="rwLeft">${railArt(z,{arriving:full||finished,compact:full})}${tour}${toggle}</div>
   <div class="rwRight"><div class="rwOver">Estación ${z+1} de 6</div><h2>${area.name}</h2>
    <p class="rwDesc">${finished?area.after:area.tale}</p>
    <div class="rwReward">${U(area.icon)}<span><b>${finished?'Ventaja activa':'Al completar la estación'}</b>${area.gift}</span></div>
    ${railAction('work','Volver al taller')}
    ${full&&r.built>=4?railAction('paint','Pintar mi tren','soft'):''}
    ${railAction('atlas','Ver todas las estaciones','light')}
   </div>
  </div>`;
}
function railPaint(id,saved=false){
 const r=S.tren,finish=Rail.paints[id];
 if(!finish||r.built<4)return railWorkshop();
 const active=id===r.paint,owned=r.colors.includes(id),missing=finish.price-S.coins;
 const action=active?railAction('work','Volver al taller'):
  !owned&&missing>0?railAction('work','Volver al taller'):
  railAction('apply',owned?'Usar este acabado':'Comprar por '+fmt(finish.price)+' monedas','primary',`data-i="${id}"`);
 const note=active?'Este es el acabado de tu tren. Puedes probar otros sin gastar monedas.':
  owned?'Ya tienes esta pintura. Puedes volver a usarla cuando quieras.':missing>0?
   'Necesitas '+railCount(missing,'moneda')+' más de la campaña.':'Se pagará con las monedas de la campaña. Podrás alternar tus pinturas gratis.';
 return `${railTop('Pintura',true)}
  <div class="rwLayout">
   <div class="rwLeft">${trainPainting({...r,paint:id},0,{arriving:saved})}
    <div class="rwLocation"><span role="status">${saved?'Pintura aplicada':active?'En uso':'Vista previa'}</span><h2>${finish.name}</h2></div>
   </div>
   <div class="rwRight">
    <div class="rwOver">Pinturas de la locomotora</div>
    <div class="rwFinishes">${Rail.paints.map((paint,i)=>`<button type="button" data-rail="preview" data-i="${i}" aria-pressed="${i===id}">
     <i style="background:linear-gradient(155deg,#${paint.hull.split(' ')[0]},#${paint.hull.split(' ')[2]} 60%,#${paint.rim.split(' ')[1]} 61% 72%,#${paint.trim.split(' ')[2]} 73%)"></i>
     <b>${paint.name}</b><span>${i===r.paint?'En uso':r.colors.includes(i)?'Tuya':fmt(paint.price)+' '+U('s-coin')}</span></button>`).join('')}</div>
    <div class="rwWallet">${U('s-coin')}${fmt(S.coins)} <span>monedas de la campaña</span></div>
    <p class="rwTip">${note}</p>${action}
    ${active?railAction('trip','Ver mi tren en el valle','light',`data-i="${Rail.job(r).z}"`):''}
   </div>
  </div>`;
}
function assemble(id){
 const {q}=Rail.status(S);
 if(!Rail.complete(S,id))return openRail();
 save();hud();winS();
 const r=S.tren,area=Rail.zones[q.z],last=r.built===Rail.total;
 const next=Rail.job(r);
 const arrived=!q.delivery&&q.part===3;
 const headline=q.delivery?'Entrega completada':arrived?area.cargo+' en marcha':q.label;
 const text=q.delivery?'Has recibido '+q.reward+' monedas y '+BOO[q.power].n.toLowerCase()+'.':
   arrived?area.gift:'Has montado '+(q.part+1)+' de las cuatro piezas de esta estación.';
 railwaySheet(`${railTop('Ferrocarril',true)}
  <div class="rwLayout">
   <div class="rwLeft">${railArt(q.z,{arriving:true,compact:last&&!q.delivery})}</div>
   <div class="rwRight">
    <div class="rwOver">${arrived?'Estación completada':area.name}</div>
    <h2>${last&&!q.delivery?'¡Línea completa!':headline}</h2><p class="rwDesc" role="status">${text}</p>
    ${arrived?`<p class="rwNotice">${last?'Las seis estaciones están unidas. Ahora puedes aceptar pedidos de toda la línea.':'Próxima estación · '+Rail.zones[next.z].name}</p>`:''}
    ${railAction('work',arrived&&!last?'Viajar a la siguiente estación':last?'Ver el siguiente pedido':'Siguiente · '+next.label)}
    ${railAction('atlas','Ver mi ruta','light')}
   </div>
  </div>`);
}

function openSwitchboard(){
 const {r,q,workReady}=Rail.status(S);
 if(!workReady||!q.puzzle)return openRail();
 const b=Rail.railPath(r);
 railwaySheet(`${railTop('Trazado de vías',true)}
  <div class="rwLayout rwSwitch">
   <div class="rwLeft"><div id="switchGrid" style="--cells:${b.n}" role="group" aria-label="Vías de ${b.n} por ${b.n}"></div></div>
   <div class="rwRight">
    <div class="rwOver">${Rail.zones[q.z].name}</div>
    <h3>Une las estaciones</h3>
    <p class="rwDesc">Sal del 1 y llega al 2 pasando una vez por cada casilla libre. Puedes girar, pero no ir en diagonal.</p>
    <div class="rwMeter"><b id="trackMeter"></b><span id="trackNote" role="status"></span></div>
    <div id="trackComplete"></div>
    <div class="rwTools">${railAction('undo','Deshacer','soft')}${railAction('hint','Pista','soft')}</div>
    ${railAction('restart','Borrar trazado','light')}
   </div>
  </div>`);
 paintSwitchboard('');
}
function paintSwitchboard(message){
 const {r,q,id}=Rail.status(S),b=Rail.board(r),p=r.path,last=p[p.length-1],done=Rail.solved(b,p);
 const active=document.activeElement,focus=active?.matches(':focus-visible')?active.dataset.i:null;
 const endpoint=d=>d===1?'100 50':d===-1?'0 50':d===b.n?'50 100':'50 0';
 const squares=Array.from({length:b.n*b.n},(_,i)=>{
  const at=p.indexOf(i),isWall=!b.route.includes(i);
  if(isWall)return `<span class="rwRock" role="img" aria-label="Roca">${U('s-r3')}</span>`;
  const station=i===b.start?1:i===b.end?2:0;
  let d='';
  if(at>=0){
   const start=at>0?endpoint(p[at-1]-i):'50 50';
   const stop=at<p.length-1?endpoint(p[at+1]-i):'50 50';
   if(start!==stop)d='M'+start+(at&&at<p.length-1?'Q50 50 ':'L')+stop;
  }
  const adjacent=at===-1&&Math.abs(i%b.n-last%b.n)+Math.abs(Math.floor(i/b.n)-Math.floor(last/b.n))===1;
  const name=`Fila ${1+Math.floor(i/b.n)}, columna ${1+i%b.n}. ${station?'Estación '+station:i===last?'Tu posición':at!==-1?'Deshacer hasta aquí':adjacent?'Avanzar':'Libre'}`;
  return `<button data-rail="square" data-i="${i}" aria-label="${name}" class="rwSquare ${at<0?'':'laid'} ${adjacent&&!done?'adj':''} ${i===last?'rwHead':''}">
   ${d?`<svg viewBox="0 0 100 100" aria-hidden="true"><path class="rwSleeper" d="${d}"/><path class="rwSteel" d="${d}"/><path class="rwBed" d="${d}"/></svg>`:''}
   ${station?`<b class="terminus">${station}</b>`:i===last?'<b class="point"></b>':'<i></i>'}
  </button>`;
 });
 $('#switchGrid').innerHTML=squares.join('');
 if(focus!=null)$('#switchGrid [data-i="'+focus+'"]')?.focus({preventScroll:true});
 $('#trackMeter').textContent=`${p.length} de ${b.route.length} casillas`;
 $('#trackNote').textContent=done?'¡La vía está lista!':message||'Toca una casilla iluminada.';
 $('#trackComplete').innerHTML=done?railAction('build',q.delivery?'Entregar el pedido':'Terminar por '+q.price+' monedas','primary',`data-i="${id}"`):'';
 $('[data-rail=undo]').disabled=p.length===1;
 $('[data-rail=hint]').disabled=done;
}
function switchboardAction(a,n){
 const r=S.tren;
 let message='';
 if(a==='square'){
  const status=Rail.tap(r,n);
  if(status==='early')message='El 2 es el final. Aún hay casillas vacías.';
  if(status==='neighbor')message='Toca una casilla junto a la última, sin diagonales.';
  if(status==='move')tone(450,0.07);
 }else if(a==='undo'&&r.path.length>1)r.path.pop();
 else if(a==='restart')r.path=[Rail.board(r).start];
 else if(a==='hint'){
  const old=r.path.slice();
  if(Rail.hint(r))message=r.path.length>old.length?'He colocado un tramo de vía.':'He corregido el desvío y colocado un tramo.';
 }
 if(!message&&!Rail.solved(Rail.board(r),r.path)){
  const b=Rail.board(r),i=r.path[r.path.length-1];
  if(!b.route.some(j=>!r.path.includes(j)&&Rail.valid(b,[...r.path,j])))message='No hay salida. Deshaz un paso o pide una pista.';
 }
 save();paintSwitchboard(message);
}

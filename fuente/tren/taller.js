// El taller usa las mismas ventanas y la misma partida que los niveles de gemas.
function railAction(action,label,tone='primary',more=''){
 return `<button type="button" class="rwBtn ${tone}" data-rail="${action}" ${more}>${label}</button>`;
}
const railwayEarn=(k,n=1)=>{if(!sample)Rail.earn(S,k,n)};
function openRail(){
 if(sample||!$('#play').hidden)return;
 railwaySheet(railWorkshop());
}
function railwaySheet(view,stop=null){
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
   case 'close':if(stop)return stop.play();closeSheet();scrollCur();$('#playCurrent')?.focus({preventScroll:true});return;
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
   case 'play':closeSheet();scrollCur();launchCampaign();return;
   case 'past':closeSheet();travel();return;
   case 'mind':closeSheet();training(undefined,true);return;
   case 'build':return stop?stop.complete(n):assemble(n);
   case 'route':return openSwitchboard();
   case 'square':return switchboardAction('square',n);
   case 'undo':case 'restart':case 'hint':return switchboardAction(button.dataset.rail);
  }
 });
}
function railTop(title,back=false){
 return `<div class="rwTop">
  ${railAction('close','‹ Niveles','back','id="x" aria-label="Volver a los niveles"')}
  <span>${title}</span>
  ${back?railAction('work','Taller','back'):railAction('atlas','Ruta','back')}
 </div>`;
}
const railArt=(z,opts)=>trainPainting(S.tren,z,opts);
function railWorkshop(){
 const {q,r,win,mind,gold,workReady,id}=Rail.status(S),area=Rail.zones[q.z];
 const ready=workReady&&(!q.puzzle||Rail.solved(Rail.board(r),r.path));
 let action='',tip='';
 if(ready){
  action=railAction('build',q.delivery?'Entregar el pedido':'Montar por '+q.price+' monedas','primary',`data-i="${id}"`);
  tip=q.delivery?'Gana '+q.reward+' monedas y '+article(q.power)+'.':'Tienes '+fmt(S.coins)+' monedas.';
 }else if(workReady){
  action=railAction('route',q.delivery?'Abrir el desvío':'Trazar la vía');
  tip='Une las estaciones.';
 }else if(!mind){
  action=railAction('play','Jugar el nivel '+S.lvl);
  tip=win?(win===1?'Falta una victoria.':'Faltan '+win+' victorias.'):(gold===1?'Falta una moneda.':'Faltan '+fmt(gold)+' monedas.');
 }else{
  action=railAction('mind','Ganar una señal');
  tip=mind===1?'Falta un ejercicio.':'Faltan '+mind+' ejercicios.';
 }
 return `${railTop('Tren')}
  <div class="rwLayout rwSimple">
   <div class="rwLeft">${railArt(q.z)}
    <div class="rwProgress">${q.delivery?'Línea completa':area.cargo+' · '+(q.part+1)+' de 4'}</div>
   </div>
   <div class="rwRight">
    <h3>${q.label}</h3>
    ${q.delivery?'':`<div class="rwReward">${U(area.icon)}<span><b>Al completar la estación</b>${area.gift}</span></div>`}
    <p class="rwTip">${tip}</p>${action}
    <div class="railLinks">
     ${!mind&&(win||gold)&&S.lvl>1?railAction('past','Repetir nivel','light'):''}
     ${r.built>=4?railAction('paint','Pintar tren','light'):''}
    </div>
   </div>
  </div>`;
}
function railAtlas(){
 const {r,q}=Rail.status(S);
 return `${railTop('Ruta',true)}
  <div class="rwAtlas">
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
   ${r.built?railAction('trip','Ver mi tren en el valle','soft',`data-i="${q.z}"`):''}
  </div>`;
}
function railPostcard(z,full=false){
 if(!Number.isInteger(z)||z<0||z>=Rail.opened(S.tren))return openRail();
 const area=Rail.zones[z],finished=z<Rail.finished(S.tren);
 const r=S.tren,max=Rail.opened(r),action=full?'trip':'place';
 const step=(toward,label)=>railAction(action,label,'soft',`data-i="${toward}" ${toward<0||toward>=max?'disabled':''}`);
 const tour=max>1?`<div class="rwRide">${step(z-1,'‹ Anterior')}<b>${z+1} / ${max}</b>${step(z+1,'Siguiente ›')}</div>`:'';
 const toggle=r.built>4?railAction(full?'place':'trip',full?(z?'Ver el vagón':'Ver la locomotora'):'Ver el tren entero','light',`data-i="${z}"`):'';
 return `${railTop('Mi tren',true)}
  <div class="rwLayout rwCard"><div class="rwLeft">${railArt(z,{arriving:full||finished,compact:full})}${tour}${toggle}</div>
   <div class="rwRight"><div class="rwOver">Estación ${z+1} de 6</div><h2>${area.name}</h2>
    <div class="rwReward">${U(area.icon)}<span><b>${finished?'Ventaja activa':'Al completar la estación'}</b>${area.gift}</span></div>
    ${railAction('work','Volver al taller')}

   </div>
  </div>`;
}
function railPaint(id,saved=false){
 const r=S.tren,finish=Rail.paints[id];
 if(!finish||r.built<4)return railWorkshop();
 const active=id===r.paint,owned=r.colors.includes(id),missing=finish.price-S.coins;
 const action=active||(!owned&&missing>0)?'':
  railAction('apply',owned?'Usar este acabado':'Comprar por '+fmt(finish.price)+' monedas','primary',`data-i="${id}"`);
 const note=active||owned?'':missing>0?'Faltan '+fmt(missing)+' monedas.':'Tienes '+fmt(S.coins)+' monedas.';
 return `${railTop('Pintura',true)}
  <div class="rwLayout rwPaint">
   <div class="rwLeft">${trainPainting({...r,paint:id},0,{arriving:saved})}
    <div class="rwLocation"><span role="status">${saved?'Pintura aplicada':active?'En uso':'Vista previa'}</span><h2>${finish.name}</h2></div>
    ${note?`<p class="rwTip">${note}</p>`:''}
   </div>
   <div class="rwRight">
    <div class="rwFinishes">${Rail.paints.map((paint,i)=>`<button type="button" data-rail="preview" data-i="${i}" aria-pressed="${i===id}">
     <i style="background:linear-gradient(155deg,#${paint.hull.split(' ')[0]},#${paint.hull.split(' ')[2]} 60%,#${paint.rim.split(' ')[1]} 61% 72%,#${paint.trim.split(' ')[2]} 73%)"></i>
     <b>${paint.name}</b><span>${i===r.paint?'En uso':r.colors.includes(i)?'Tuya':fmt(paint.price)+' '+U('s-coin')}</span></button>`).join('')}</div>
    ${action}
   </div>
  </div>`;
}
function assemble(id){
 const {q}=Rail.status(S);
 if(!Rail.complete(S,id))return openRail();
 save();hud();winS();
 const r=S.tren,area=Rail.zones[q.z],last=r.built===Rail.total;
 const arrived=!q.delivery&&q.part===3;
 const headline=q.delivery?'Entrega completada':arrived?area.cargo+' en marcha':q.label;
 const text=q.delivery?'Has recibido '+q.reward+' monedas y '+article(q.power)+'.':
   arrived?area.gift:'Has montado '+(q.part+1)+' de las cuatro piezas de esta estación.';
 railwaySheet(`${railTop('Tren',true)}
  <div class="rwLayout rwBuilt">
   <div class="rwLeft">${railArt(q.z,{arriving:true,compact:last&&!q.delivery})}</div>
   <div class="rwRight">
    <h2>${last&&!q.delivery?'¡Línea completa!':headline}</h2>
    <p class="rwDesc" role="status">${text}</p>
    ${railAction('work',last?'Ver pedido':'Seguir con el tren')}
    ${railAction('play','Jugar el nivel '+S.lvl,'light')}
   </div>
  </div>`);
}

function openSwitchboard(stop=null){
 const {r,q,workReady}=Rail.status(S);
 if(!workReady||!q.puzzle)return stop?stop.play():openRail();
 const b=Rail.railPath(r);
 railwaySheet(`${stop?`<div class="rwTop quickTop"><span>El tren</span>${railAction('close','Saltar','back','id="x"')}</div>`:railTop('Vías',true)}
  <div class="rwLayout rwSwitch ${stop?'roadSwitch':''}">
   <div class="rwLeft"><div id="switchGrid" style="--cells:${b.n}" role="group" aria-label="Vías de ${b.n} por ${b.n}"></div></div>
   <div class="rwRight">
    <h3>Une el 1 con el 2</h3>
    <p class="rwDesc">Pasa una vez por cada casilla libre.</p>
    <div class="rwMeter"><b id="trackMeter"></b><span id="trackNote" role="status"></span></div>
    <div id="trackComplete"></div>
    <div class="rwTools">${railAction('undo','Deshacer','soft')}${railAction('hint','Pista','soft')}</div>
   </div>
  </div>`,stop);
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
 $('#trackNote').textContent=done?'¡Vía lista!':message;
 $('.rwSwitch').classList.toggle('finished',done);
 $('#trackComplete').innerHTML=done?railAction('build',q.delivery?'Entregar el pedido':'Terminar por '+q.price+' monedas','primary',`data-i="${id}"`):'';
 $('[data-rail=undo]').disabled=p.length===1;
 $('[data-rail=hint]').disabled=done;
 if(done){
  const build=$('#trackComplete button');
  verdict({won:true,title:'¡Vía lista!',text:'Has unido las dos estaciones.',buttons:[['trackBuild',build.textContent,()=>build.click()]]});
 }
}
function switchboardAction(a,n){
 const r=S.tren;
 let message='';
 if(a==='square'){
  const status=Rail.tap(r,n);
  if(status==='early')message='Deja el 2 para el final.';
  if(status==='neighbor')message='Toca una casilla vecina.';
  if(status==='move')tone(450,0.07);
 }else if(a==='undo'&&r.path.length>1)r.path.pop();
 else if(a==='restart')r.path=[Rail.board(r).start];
 else if(a==='hint'){
  const old=r.path.slice();
  if(Rail.hint(r))message=r.path.length>old.length?'¡Un tramo más!':'Desvío corregido.';
 }
 if(!message&&!Rail.solved(Rail.board(r),r.path)){
  const b=Rail.board(r),i=r.path[r.path.length-1];
  if(!b.route.some(j=>!r.path.includes(j)&&Rail.valid(b,[...r.path,j])))message='Sin salida. Pide una pista.';
 }
 save();paintSwitchboard(message);
}

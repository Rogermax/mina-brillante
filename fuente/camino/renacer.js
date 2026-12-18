const attemptsHere=k=>S.trouble?.d===DEP()&&S.trouble.k===k?S.trouble.n:0;
const soulText=n=>fmt(n)+(n===1?' alma':' almas');
const metres=d=>fmt(300*(d+1))+' m';
function altar(back=null){
 const D=Descent,deep=S.rb,older=DEP()<deep,ok=canRebirth();
 const won=S.lvl-1,next=D.marks.find(m=>m>won),gain=D.souls(won);
 const on=D.active(S),space=D.slots(S),used=D.total(on),reserve=D.count(S)-used;
 const headline=older?'Estás en una mina anterior':ok?'Baja a '+metres(deep+1):'Rumbo a '+metres(deep+1);
 const info=older?'Vuelve a '+metres(deep)+' para seguir bajando.':ok?
  'Ganas almas para todas las minas. Al volver a este nivel, tus golpes y gemas valdrán el doble.':
  'Supera el nivel '+D.need+' para renacer y conseguir tus primeras mejoras de esta profundidad.';
 const row=t=>{
  const {cost,can,rank,full,more}=D.offer(S,t);
  const a=on[t.id]||0,waiting=rank-a,swap=waiting&&a<deep&&used===space;
  const action=swap?`<button class="soulBuy" data-priority="${t.id}">Activar</button>`:
   !space?`<span class="soulPrice">${cost} ${U('s-alma')}</span>`:
   full||more?`<small class="soulState">${a?'Activa':waiting?'Reserva':'Próximo renacer'}</small>`:
   `<button class="soulBuy rbuy" data-r="${t.id}" aria-label="${t.name} por ${soulText(cost)}" ${can?'':'disabled'}>${cost} ${U('s-alma')}</button>`;
  return `<div class="soulRow ${a?'has':''}">
   ${U(t.icon)}<div><b>${t.name} <small>${a}/${t.price.length}</small></b>
    <p>${a?t.label(a):t.label(1)}</p>
    ${waiting?`<small>${waiting} en reserva</small>`:a&&!more&&!full?`<small>Siguiente · ${t.label(rank+1)}</small>`:''}
   </div>${action}</div>`;
 };
 sheet(`<section class="soulRoom">
  <div class="plhead"><h2>Renacer</h2><button class="x" id="x">Cerrar</button></div>
  <div class="soulHero">
   <div class="soulMeter">${U('s-alma')}${soulText(S.rp)}</div>
   <h3>${headline}</h3>
   <p>${info}</p>
   ${older?'':ok?`<button class="roadPlay" id="reb">Renacer · +${soulText(gain)}</button>
    <small>${next?'Si superas el '+next+', ganarás '+soulText(D.souls(next))+'.':'Has alcanzado el premio máximo.'}</small>`:
    `<div class="depthBar"><i style="width:${100*won/D.need}%"></i></div><b>${won} de ${D.need} niveles</b>`}
   ${deep?`<button class="roadLink" id="returnMine">${older?'Volver a '+metres(deep):'Volver a la mina de '+metres(deep-1)}</button>`:''}
  </div>
  <h3>Mejoras permanentes</h3>
  <p>${space?`<b>${used} de ${space} rangos activos.</b> ${space<18?'Cada renacer abre dos huecos y permite subir un rango por mejora.':''}`:
    'Al renacer podrás activar hasta dos mejoras distintas. Este es el precio de cada una.'}</p>
  ${reserve?`<p class="soulReserve">Conservas ${reserve} ${reserve===1?'rango en reserva':'rangos en reserva'}. Cambia los activos sin coste. Al renacer, se activarán más.</p>`:''}
  ${D.relics.map(row).join('')}
  ${used?`<button class="roadLink" id="refundSouls">Recuperar ${soulText(D.value(S))} y elegir de nuevo</button>`:''}
 </section>`);
 const redraw=()=>altar(back);
 const refresh=()=>{
  const pos=$('#ov').scrollTop;
  save();drawMap();redraw();$('#ov').scrollTop=pos;winS();
 };
 $('#x').onclick=back||closeSheet;
 if($('#returnMine'))$('#returnMine').onclick=()=>{closeSheet();goDepth(older?deep:deep-1)};
 for(const btn of document.querySelectorAll('.soulRoom .rbuy'))btn.onclick=()=>{if(D.buy(S,btn.dataset.r))refresh()};
 for(const btn of document.querySelectorAll('[data-priority]'))btn.onclick=()=>{if(D.prioritize(S,btn.dataset.priority))refresh()};
 if($('#refundSouls'))$('#refundSouls').onclick=()=>{
  sheet(`<section class="soulRoom confirmSoul">
   <h2>¿Volver a elegir?</h2>
   <p>Retiramos todas las mejoras de almas y recuperas lo que pagaste, ${soulText(D.value(S))}.</p>
   ${Object.keys(S.soulBook||{}).length?'<p class="soulReserve">Tus compras antiguas tenían precios más bajos. Perderás también la reserva. Para cambiar qué mejora está activa, puedes volver y pulsar Activar gratis.</p>':''}
   <button id="no" class="roadPlay">Conservar las mejoras</button>
   <button id="yes" class="roadLink">Devolver las mejoras y recuperar las almas</button>
  </section>`);
  $('#no').onclick=redraw;
  $('#yes').onclick=()=>{D.refund(S);save();drawMap();redraw()};
 };
 if(ok)$('#reb').onclick=()=>{
  sheet(`<section class="soulRoom confirmSoul">
   <div class="soulMeter">${U('s-alma')}+${soulText(gain)}</div>
   <h2>¿Renacer a ${metres(deep+1)}?</h2>
   <p>Empiezas en el nivel 1 con todas las vidas. Podrás volver al nivel ${S.lvl} de esta mina con el doble de fuerza.</p>
   <div class="soulReserve"><b>El árbol vuelve a empezar.</b>
    <p>Se borran tus mejoras del árbol y los PE, incluidos los que no has gastado.</p>
    <small>${fmt(Talents.invested(S.talents))} PE invertidos · ${fmt(S.pe)} PE sin gastar</small>
   </div>
   <p>Conservas las almas y sus mejoras, las monedas, los poderes, la mochila, los juegos de Mente, el valle y el tren.</p>
   <button id="yes" class="roadPlay">Sí, renacer y reiniciar el árbol</button>
   <button id="no" class="roadLink">Quedarme en esta mina</button>
  </section>`);
  $('#no').onclick=redraw;
  $('#yes').onclick=()=>{
   if(!D.reset(S))return;
   setMax();save();closeSheet();drawMap();scrollCur();altar();rebirthFx();
  };
 };
}

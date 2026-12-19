const attemptsHere=k=>S.trouble?.d===DEP()&&S.trouble.k===k?S.trouble.n:0;
const soulText=n=>fmt(n)+(n===1?' alma':' almas');
const metres=d=>fmt(300*(d+1))+' m';
function altar(back=null,page=-1){
 const D=Descent,deep=S.rb,older=DEP()<deep,ok=canRebirth();
 const won=S.lvl-1,next=D.marks.find(m=>m>won),gain=D.souls(won);
 const on=D.active(S),space=D.slots(S),used=D.total(on),reserve=D.count(S)-used;
 const headline=older?'Mina de '+metres(DEP()):'Baja a '+metres(deep+1);
 const info=older?'Vuelve a tu última mina para seguir bajando.':ok?
  'Reinicia el árbol, gana almas y vuelve al nivel '+S.lvl+' con el doble de fuerza.':
  'Supera el nivel '+D.need+' para volver a renacer.';
 const redraw=()=>altar(back,page);
 const refresh=()=>{save();drawMap();redraw();winS()};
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
 if(page>=0)return soulUpgrades(page);
 function soulUpgrades(p){
  const perPage=2;
  sheet(`<section class="soulRoom soulPicks">
   <div class="plhead"><h2>${soulText(S.rp)}</h2><button class="x" id="x">Volver</button></div>
   ${flipBar(p,Math.ceil(D.relics.length/perPage),used+' de '+space+' activos')}
   <div class="ownedSouls">${D.relics.slice(p*perPage,p*perPage+perPage).map(row).join('')}</div>
   ${reserve?`<p class="reserveNote">${reserve} en reserva. Cambiar es gratis.</p>`:''}
   ${used?`<button class="roadLink" id="refundSouls">Recuperar ${soulText(D.value(S))}</button>`:''}
  </section>`);
  $('#x').onclick=()=>altar(back);bindFlip(n=>altar(back,n));
  for(const btn of document.querySelectorAll('.soulRoom .rbuy'))btn.onclick=()=>{if(D.buy(S,btn.dataset.r))refresh()};
  for(const btn of document.querySelectorAll('[data-priority]'))btn.onclick=()=>{if(D.prioritize(S,btn.dataset.priority))refresh()};
 if($('#refundSouls'))$('#refundSouls').onclick=()=>{
  sheet(`<section class="soulRoom confirmSoul">
   <h2>¿Volver a elegir?</h2>
   <p>Se retiran tus mejoras de almas y recuperas ${soulText(D.value(S))}.</p>
   ${Object.keys(S.soulBook||{}).length?'<p class="soulReserve">Perderás la reserva y los precios antiguos. Puedes cambiar las activas sin devolverlas.</p>':''}
   <button id="no" class="roadPlay">Conservar las mejoras</button>
   <button id="yes" class="roadLink">Sí, recuperar las almas</button>
  </section>`);
  $('#no').onclick=redraw;
  $('#yes').onclick=()=>{D.refund(S);save();drawMap();redraw()};
 };
 }
 sheet(`<section class="soulRoom shortAltar">
  <div class="plhead"><h2>Renacer</h2><button class="x" id="x">${back?'Seguir':'Cerrar'}</button></div>
  <div class="altarBody">
   <div class="soulHero">
    <div class="soulMeter">${U('s-alma')}${soulText(S.rp)}</div>
    <h3>${headline}</h3>
    <p>${info}</p>
    ${!older&&!ok?`<div class="depthBar"><i style="width:${100*won/D.need}%"></i></div><b>${won} de ${D.need} niveles</b>`:''}
   </div>
   <div class="altarChoices">
    ${ok?`<button class="roadPlay" id="reb">Renacer · +${soulText(gain)}</button>
     ${next?`<small>Nivel ${next} · +${soulText(D.souls(next))}</small>`:''}`:''}
    ${space?`<button class="${ok||older?'roadSecondary':'roadPlay'}" id="spendSouls">Mejoras de almas</button>`:''}
    ${deep?`<button class="${older?'roadPlay':'roadLink'}" id="returnMine">Volver a ${metres(older?deep:deep-1)}</button>`:''}
    ${!deep&&ok?`<button class="roadLink" id="keepGoing">Seguir al nivel ${S.lvl}</button>`:''}
   </div>
  </div>
 </section>`);
 $('#x').onclick=back||closeSheet;
 if($('#spendSouls'))$('#spendSouls').onclick=()=>altar(back,0);
 if($('#returnMine'))$('#returnMine').onclick=()=>{closeSheet();goDepth(older?deep:deep-1)};
 if($('#keepGoing'))$('#keepGoing').onclick=back||(()=>launchCampaign());
 if(ok)$('#reb').onclick=()=>{
  sheet(`<section class="soulRoom confirmSoul">
   <h2>¿Renacer a ${metres(deep+1)}?</h2>
   <p>Vuelves al nivel 1 con todas las vidas y ${soulText(gain)} más.</p>
   <div class="soulReserve"><b>Se reinician el árbol y los PE.</b>
    <p>Pierdes las mejoras, ${fmt(Talents.invested(S.talents))} PE invertidos y ${fmt(S.pe)} PE sin gastar.</p></div>
   <p>Conservas todo lo demás. Puedes volver al nivel ${S.lvl} de esta mina.</p>
   <button id="yes" class="roadPlay">Sí, renacer y reiniciar el árbol</button>
   <button id="no" class="roadLink">Seguir en esta mina</button>
  </section>`);
  $('#no').onclick=redraw;
  $('#yes').onclick=()=>{
   if(!D.reset(S))return;
   setMax();save();closeSheet();drawMap();scrollCur();altar(null,0);rebirthFx();
  };
 };
}

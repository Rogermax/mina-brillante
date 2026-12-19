// Los contadores antiguos de intentos agrupan todas las profundidades.
// Los récords de jugadas se guardan por separado y se consultan en Viajar.
function stats(){
 const levels=Object.keys(S.stats).filter(k=>Number.isSafeInteger(+k)&&+k>0&&S.stats[k]?.a)
  .sort((a,b)=>b-a).map(k=>({k:+k,played:S.stats[k].a,won:S.stats[k].w||0}));
 const games=GKEYS.map(k=>({k,played:S.ex[k].plays,won:S.ex[k].ok,level:Challenges.status(k,S.ex[k]).ceiling}))
  .sort((a,b)=>b.played-a.played);
 const total=(list,field)=>list.reduce((sum,row)=>sum+row[field],0);
 const score=(n,unit)=>`<div><b>${fmt(n)}</b><small>${unit}</small></div>`;
 const header=t=>`<div class="plhead"><h2>${t}</h2><button class="x" id="x">Cerrar</button></div>`;
 const record=Math.max(0,...Object.values(S.best||{}).filter(Number.isFinite));
 sheet(`<section class="logbook shortBook">
  ${header('Tu progreso')}
  <div class="stats">${score(total(levels,'won'),'Victorias')}${score(total(games,'won'),'Ejercicios superados')}</div>
  <div class="bookLinks">
   ${Descent.report(S).list.length?`<button class="roadSecondary" id="viewPace">Últimos intentos · ${metres(DEP())}</button>`:''}
   <button class="roadSecondary" id="logTravel">Mapa y trofeos</button>
   ${levels.length?`<button class="roadSecondary" id="logLevels">Niveles y récords</button>`:''}
   <button class="roadSecondary" id="logGames">Juegos de Mente</button>
  </div>
  ${record?`<p class="center">Récord · ${fmt(record)} puntos</p>`:''}
 </section>`);
 $('#x').onclick=closeSheet;
 $('#logTravel').onclick=()=>travel();
 if($('#viewPace'))$('#viewPace').onclick=paceView;
 const gameRow=game=>`<li class="gameEntry"><span aria-hidden="true">${ICON[game.k]}</span>
   <span>${GAMES[game.k].n}<small>${game.played?'Nivel '+game.level:'Por probar'}</small></span>
   ${game.played?`<strong>${fmt(game.won)} de ${fmt(game.played)}</strong>`:''}</li>`;
 const levelRow=({k,won,played})=>`<li><span>Nivel ${k}${S.best?.[k]?`<small>${fmt(S.best[k])} puntos</small>`:''}</span>
  <strong>${fmt(won)} de ${fmt(played)}</strong></li>`;
 $('#logGames').onclick=()=>bookPages('Mente',games,gameRow,stats);
 if($('#logLevels'))$('#logLevels').onclick=()=>bookPages('Niveles',levels,levelRow,stats);
}
function bookPages(title,list,row,back){
 const count=4,last=Math.ceil(list.length/count);
 const draw=page=>{
  sheet(`<section class="baseRoom logbook bookPage">
   <div class="plhead"><h2>${title}</h2><button class="x" id="x">Volver</button></div>
   ${flipBar(page,last)}
   <ul>${list.slice(page*count,page*count+count).map(row).join('')}</ul>
  </section>`);
  $('#x').onclick=back;bindFlip(draw);
 };
 draw(0);
}

// El resumen solo se guarda en el dispositivo. Copiar requiere una pulsación.
function paceView(){
 const {list,total,wins,quit,rescued,games,hardest}=Descent.report(S);
 const level=list.length&&list[0].k!==list.at(-1).k?'Niveles '+list[0].k+' – '+list.at(-1).k:'Nivel '+(list[0]?.k||S.lvl);
 const label=r=>r.quit?'Salida':r.win?'Victoria':'Derrota';
 const report=[
  `Mina Brillante ${APPV} · ${metres(DEP())} · ${level}`,
  `${wins} victorias en ${total} intentos completos · ${quit} salidas`,
  `${rescued} rescates (${games} con ejercicio) · ${Talents.invested(S.talents)} PE invertidos · ${Descent.total(Descent.active(S))} rangos de almas`,
  ...list.map(r=>`N${r.k} · ${label(r)} · ${r.moves} jugadas${r.win?', '+r.left+' sobrantes':''} · ${r.pe} PE${r.aid?' · +'+r.aid+(r.bought?' con monedas':' con ejercicio'):''}${r.tools?' · mochila × '+r.tools:''}`)
 ].join('\n');
 sheet(`<section class="baseRoom logbook paceRoom">
   <div class="baseTop"><button id="x" class="homeBack">‹ Progreso</button><h2>Intentos</h2></div>
   <div class="paceInfo">
    <div class="baseBank">${metres(DEP())} · ${level}</div>
    <h3>${total?`Victorias · ${wins} de ${total}`:'Sin intentos completos'}</h3>
    <div class="paceMarks" aria-hidden="true">${list.map(r=>`<i class="${r.quit?'quit':r.win?'win':'loss'}">${r.quit?'–':r.win?'✓':'×'}</i>`).join('')}</div>
    <p>${games} rescates con ejercicios<br>${rescued-games} con monedas</p>
    ${hardest?`<p>Nivel más difícil · ${hardest[0]}</p>`:''}
   </div>
   <div class="paceOptions">
    <button id="logAttempts" class="roadSecondary">Ver cada intento</button>
    <button id="copyPace" class="roadLink">Copiar resumen</button>
    <p class="roadNote" id="copyStatus" role="status"></p>
   </div>
  </section>`);
 $('#x').onclick=stats;
 $('#logAttempts').onclick=()=>bookPages('Intentos',[...list].reverse(),r=>
  `<li><span>Nivel ${r.k}<small>${r.moves} jugadas · ${r.pe} PE</small></span><strong>${label(r)}${r.aid?`<small>+${r.aid} mov.</small>`:''}</strong></li>`,paceView);
 $('#copyPace').onclick=async()=>{
  const text=$('#copyStatus');
  try{await navigator.clipboard.writeText(report);text.textContent='Resumen copiado.'}
  catch{
   const box=document.createElement('textarea');
   box.value=report;box.readOnly=true;box.rows=5;box.style.width='100%';
   box.setAttribute('aria-label','Resumen de intentos');
   sheet('<section class="baseRoom"><h2>Resumen</h2><div id="copyText"></div><button id="x" class="roadLink">Volver</button></section>');
   $('#copyText').appendChild(box);box.select();$('#x').onclick=paceView;
  }
 };
}

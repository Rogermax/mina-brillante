// Los contadores antiguos de intentos agrupan todas las profundidades.
// Los récords de jugadas se guardan por separado y se consultan en Viajar.
function stats(){
 const levels=Object.keys(S.stats).filter(k=>Number.isSafeInteger(+k)&&+k>0&&S.stats[k]?.a)
  .sort((a,b)=>b-a).map(k=>({k:+k,played:S.stats[k].a,won:S.stats[k].w||0}));
 const games=GKEYS.map(k=>({k,played:S.ex[k].plays,won:S.ex[k].ok,level:Challenges.status(k,S.ex[k]).ceiling}))
  .sort((a,b)=>b.played-a.played);
 const total=(list,field)=>list.reduce((sum,row)=>sum+row[field],0);
 const score=(n,unit)=>`<div><b>${fmt(n)}</b><small>${unit}</small></div>`;
 const count=games.filter(g=>g.played).length;
 const winRatio=({won,played})=>`<strong>${fmt(won)} de ${fmt(played)}</strong>`;
 const levelRow=row=>`<li>
   <span>Nivel ${row.k}</span>${winRatio(row)}
   <div class="pageMeter" aria-hidden="true"><i style="width:${Math.min(100,100*row.won/row.played)}%"></i></div></li>`;
 const gameRow=game=>`<li class="gameEntry"><span aria-hidden="true">${ICON[game.k]}</span>
   <span>${GAMES[game.k].n}<small>${game.played?'Hasta el nivel '+game.level:'Por probar'}</small></span>
   ${game.played?winRatio(game):''}</li>`;
 sheet(`<section class="logbook">
  <div class="plhead"><h2>Tu progreso</h2><button class="x" id="x">Cerrar</button></div>
  <div class="stats">${score(total(levels,'won'),'Victorias en la mina')}${score(total(games,'won'),'Ejercicios superados')}</div>
  ${Descent.report(S).list.length?`<button class="roadSecondary" id="viewPace">Últimos intentos · ${metres(DEP())}</button>`:''}
  <h3>Juegos mentales</h3>
  <p>${count?'Has probado '+count+' de los '+games.length+' juegos.':'En Mente puedes ganar vidas y poderes jugando.'}</p>
  ${count?'<small>Ejercicios superados de los que has hecho</small>':''}
  <ul>${games.slice(0,3).map(gameRow).join('')}</ul>
  <details><summary>Ver los demás juegos (${games.length-3})</summary><ul>${games.slice(3).map(gameRow).join('')}</ul></details>
  <h3>La mina</h3>
  ${levels.length?`<p>Victorias por nivel en todas las profundidades.</p>
   <ul>${levels.slice(0,5).map(levelRow).join('')}</ul>
   ${levels.length>5?`<details><summary>Ver niveles anteriores (${levels.length-5})</summary>
   <ul>${levels.slice(5).map(levelRow).join('')}</ul></details>`:''}`:'<p>Al jugar el primer nivel verás aquí tus resultados.</p>'}
  <button class="btn ghost" id="logTravel">Ver mis récords en el mapa</button>
 </section>`);
 $('#x').onclick=closeSheet;
 $('#logTravel').onclick=()=>travel();
 if($('#viewPace'))$('#viewPace').onclick=paceView;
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
 sheet(`<section class="baseRoom logbook">
   <div class="baseTop"><button id="x" class="homeBack">‹ Progreso</button><h2>Intentos</h2></div>
   <div class="baseBank">${metres(DEP())} · ${level}</div>
   <h3>${total?`Victorias · ${wins} de ${total}`:'Aún no has terminado un intento'}</h3>
   <div class="paceMarks" aria-hidden="true">${list.map(r=>`<i class="${r.quit?'quit':r.win?'win':'loss'}">${r.quit?'–':r.win?'✓':'×'}</i>`).join('')}</div>
   <p>${rescued?`Rescates con ejercicios · ${games}<br>Rescates con monedas · ${rescued-games}`:'Sin rescates en estos intentos.'}</p>
   ${hardest?`<p>El nivel ${hardest[0]} fue el que más costó, con ${hardest[1]} ${hardest[1]===1?'derrota':'derrotas'}.</p>`:''}
   <small>Se muestran hasta 20 intentos. El recuento excluye las repeticiones y las salidas voluntarias.</small>
   <details><summary>Ver cada intento</summary><ul>${list.slice().reverse().map(r=>
    `<li><span>Nivel ${r.k}<small>${r.moves} jugadas · ${r.pe} PE</small></span><strong>${label(r)}${r.aid?`<small>+${r.aid} mov.</small>`:''}</strong></li>`).join('')}</ul></details>
   <button id="copyPace" class="roadSecondary">Copiar resumen</button>
   <p class="roadNote" id="copyStatus" role="status">Solo se guarda en este dispositivo.</p>
  </section>`);
 $('#x').onclick=stats;
 $('#copyPace').onclick=async()=>{
  const text=$('#copyStatus');
  try{await navigator.clipboard.writeText(report);text.textContent='Resumen copiado.'}
  catch{
   const box=document.createElement('textarea');
   box.value=report;box.readOnly=true;box.rows=5;box.style.width='100%';
   box.setAttribute('aria-label','Resumen de intentos');
   text.replaceChildren(box);box.select();
  }
 };
}

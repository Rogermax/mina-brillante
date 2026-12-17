// Los contadores antiguos de intentos agrupan todas las profundidades.
// Los récords de jugadas se guardan por separado y se consultan en Viajar.
function stats(){
 const levels=Object.keys(S.stats).filter(k=>Number.isSafeInteger(+k)&&+k>0&&S.stats[k]?.a)
  .sort((a,b)=>b-a).map(k=>({k:+k,played:S.stats[k].a,won:S.stats[k].w||0}));
 const games=GKEYS.map(k=>({k,played:S.ex[k].plays,won:S.ex[k].ok,level:Math.floor(S.ex[k].d)}))
  .sort((a,b)=>b.played-a.played);
 const total=(list,field)=>list.reduce((sum,row)=>sum+row[field],0);
 const score=(n,unit)=>`<div><b>${fmt(n)}</b><small>${unit}</small></div>`;
 const count=games.filter(g=>g.played).length;
 const winRatio=({won,played})=>`<strong>${fmt(won)} de ${fmt(played)}</strong>`;
 const levelRow=row=>`<li>
   <span>Nivel ${row.k}</span>${winRatio(row)}
   <div class="pageMeter" aria-hidden="true"><i style="width:${Math.min(100,100*row.won/row.played)}%"></i></div></li>`;
 const gameRow=game=>`<li class="gameEntry"><span aria-hidden="true">${ICON[game.k]}</span>
   <span>${GAMES[game.k].n}<small>${game.played?'Nivel '+game.level:'Por probar'}</small></span>
   ${game.played?winRatio(game):''}</li>`;
 sheet(`<section class="logbook">
  <div class="plhead"><h2>Tu progreso</h2><button class="x" id="x">Cerrar</button></div>
  <div class="stats">${score(total(levels,'won'),'Victorias en la mina')}${score(total(games,'won'),'Ejercicios superados')}</div>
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
}

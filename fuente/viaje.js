// Acceso directo a una galería, sus marcas y los trofeos que aún se pueden lograr.
function visitAltar(){
 if(S.lvl>ALTL||S.rb)return altar();
 lockedSheet('Renacer',ALTL,'Al superar el nivel 30 podrás bajar a una nueva profundidad. Ganarás almas y podrás volver con más fuerza. El árbol y los PE empiezan de cero.');
}
const medalsAt=k=>S.records[goldKey(k)]<=goldTarget(k,LV(k));
function travel(start=Math.floor((S.lvl-1)/10)){
 const mines=mineList().filter(m=>m.a<=S.lvl);
 let page=Math.max(0,Math.min(mines.length-1,start));
 const current=S.lvl;
 function draw(){
  const mine=mines[page],levels=Array.from({length:mine.b-mine.a+1},(_,i)=>mine.a+i);
  const gold=levels.filter(medalsAt).length;
  const stars=levels.reduce((n,k)=>n+(S.stars[k]||0),0);
  const guard=(page+DEP())%3;
  const target=levels.find(k=>k<current&&!medalsAt(k));
  const depth=d=>d?'Profundidad '+d:'Superficie';
  const record=target&&S.records[goldKey(target)];
  sheet(`<section class="travel">
   <div class="plhead"><h2>Mapa de niveles</h2><button class="x" id="x">Cerrar</button></div>
   <div class="travelNav">
    <button id="prevMine" aria-label="Mina anterior" ${page?'':'disabled'}>‹</button>
    <select id="jumpMine" aria-label="Elegir mina">${mines.map((m,i)=>`<option value="${i}" ${i===page?'selected':''}>${m.a}–${m.b} · ${m.n}</option>`).join('')}</select>
    <button id="nextMine" aria-label="Mina siguiente" ${page===mines.length-1?'disabled':''}>›</button>
   </div>
   <div class="guardCover guard${guard}"><small>Guardián · ${mine.b}</small><span>${GUARDS[guard].name}</span></div>
   <div class="travelRecord"><span>★ ${stars} / ${3*levels.length}</span><span>${U('s-trofeo')} ${gold} / ${levels.length}</span></div>
   <div class="travelGrid">
   ${levels.map(k=>{
    const won=medalsAt(k),locked=k>current,score=S.stars[k]||0;
    return `<button data-visit="${k}" ${locked?'disabled':''} ${current===k?'aria-current="step"':''} aria-label="Nivel ${k}, ${locked?'bloqueado':current===k?'actual':score+' estrellas'+(won?' y trofeo de oro':'')}">
     ${won?U('s-trofeo'):''}${k}<small>${locked?'':current===k?'Jugar':'★'.repeat(score)+'·'.repeat(3-score)}</small>
    </button>`;
   }).join('')}
   </div>
   ${target?`<button id="replayGold" data-visit="${target}">
    ${U('s-trofeo')}<span><b>Ve a por el oro del nivel ${target}</b>
    <small>${record!=null?'Tu marca es '+record+'. ':''}Gana en ${goldTarget(target,LV(target))} jugadas o menos para conseguir 2 PE.</small></span><i>›</i>
   </button>`:gold===levels.length?' <p class="bestMark">¡Todos los trofeos de esta mina!</p>':
    '<p class="center sub">Vuelve con tus mejoras para batir tus récords.</p>'}
   <button id="backFrontier" class="btn green">Continuar · Nivel ${current}</button>
   <div class="travelMore" ${S.rb||course().won>=20?'':'hidden'}>
    ${S.rb?`<select id="jumpDepth" aria-label="Cambiar profundidad">${Array.from({length:S.rb+1},(_,d)=>`<option value="${d}" ${d===DEP()?'selected':''}>${depth(d)}</option>`).join('')}</select>`:''}
    <button id="travelAltar" class="btn ghost" ${S.rb||course().won>=20?'':'hidden'}>Renacer ${canRebirth()?'· Disponible':S.rb?'':'· Nivel 30'}</button>
   </div>
  </section>`);
  $('#x').onclick=closeSheet;
  $('#prevMine').onclick=()=>{page--;draw()};
  $('#nextMine').onclick=()=>{page++;draw()};
  $('#jumpMine').onchange=e=>{page=+e.target.value;draw()};
  $('#travelAltar').onclick=visitAltar;
  const depths=$('#jumpDepth');
  if(depths)depths.onchange=()=>{goDepth(+depths.value);travel()};
  const go=k=>{
   closeSheet();
   document.querySelector(`.node[data-l="${k}"]`)?.scrollIntoView({block:'center'});
   preLevel(k);
  };
  $('#backFrontier').onclick=()=>go(current);
  for(const b of document.querySelectorAll('[data-visit]'))b.onclick=()=>go(+b.dataset.visit);
 }
 draw();
}

// La posición vertical recorta una de las tres ilustraciones del atlas.
const GUARDS=[
 {name:'Centinela de cobre',attack:'Caen rocas',action:'Rocas',tip:'Deja caer dos rocas. Rompe los grupos a su lado para abrir paso.'},
 {name:'Búho de hielo',attack:'Dos gemas heladas',action:'Hielo',tip:'Congela dos gemas. Derrite el hielo tocando grupos a su lado.'},
 {name:'León dorado',attack:'Dos gemas encadenadas',action:'Cadenas',tip:'Encadena dos gemas. Usa un poder justo en su turno para impedirlo.'}
];
function guardAdvice(n,cycle){
 if(n===0)return `Toca grupos junto al guardián. Con cinco gemas haces doble daño. Cada ${cycle} jugadas caen rocas.`;
 return `Ataca con grupos a su lado. Cada ${cycle} jugadas ${GUARDS[n].tip.charAt(0).toLowerCase()+GUARDS[n].tip.slice(1)}`;
}
function guardCover(n,hp){
 return `<div class="guardCover guard${n}"><span>${GUARDS[n].name}</span><small>${hp} de vida</small></div>`;
}
function guardChip(hp){
 const n=G.guardian,next=G.bossCycle-G.used%G.bossCycle;
 return `<div class="goal guardChip guard${n} ${hp<=0?'done':''}" data-g="b" aria-label="${GUARDS[n].name}, ${hp} de vida">
  <i class="guardBadge"></i><div><span>${hp<=0?'Derrotado':hp+' de vida'}</span><i class="hpTrack"><i style="width:${100*hp/cur.L.bossHp}%"></i></i></div>
  ${hp>0?`<small class="${next===1?'soon':''}">${GUARDS[n].action}<br>en ${next}</small>`:''}</div>`;
}
// El mismo cálculo alimenta el resumen y las ayudas iniciales reales.
function missionGifts(k,L,po){
 const items=[],boosters=[];
 const give=(source,id)=>{
  if(!powerOpen(id)||learningLevel(k)===5)return;
  boosters.push(id);items.push([source,BOO[id].n,BOO[id].s]);
 };
 if(S.streak>=(has('racha')?2:3))give('Racha','dyn');
 if(has('mecha'))give('Mecha corta','dyn');
 if(has('estrella')&&L.cls==='H')give('Estrella fugaz','star');
 const tools=toolsPerLevel(po.talents);
 for(const id in tools)if(tools[id])items.push(['Herramientas',tools[id]+' × '+TOOLS[id].n,TOOLS[id].ic]);
 if(S.pet==='dragon'&&(L.cls==='H'||L.cls==='M'))give('Dragón','bomb');
 if(S.pet==='topo')items.push(['Topo','Rompe hasta 2 obstáculos','s-topo']);
 if(S.pet==='buho'&&powerOpen('dyn'))items.push(['Lechuza','Cohete cada 6 jugadas','s-buho']);
 const fromValley=po.ini.length-(po.village?.star||0),normal=fromValley-(po.trainPowers?.length||0);
 const extra=po.extra-(po.trainMoves||0)-(po.village?.turn||0);
 po.ini.forEach((id,i)=>items.push([i>=fromValley?'Cúpula':i>=normal?'Tren':po.kit?'Reto':'De inicio',BOO[id].n,BOO[id].s]));
 if(po.village?.pick)items.push(['Puente','Pico gratis','s-pico']);
 if(po.village?.turn)items.push(['Molino','+1 mov.','s-boot']);
 if(extra)items.push([po.kit?'Reto':'Ya incluidos','+'+extra+' mov.','s-boot']);
 if(po.trainMoves)items.push(['Tren','+'+po.trainMoves+' mov.','rail-icon']);
 return {boosters,items};
}
function missionNumbers(k,L){
 const tt=starT(k),best=typeof k==='number'?(S.best||{})[k]||0:0;
 if(!tt)return '';
 return `<div class="milestones"><span>★ Completar</span><span>★★ ${fmt(tt[0])}</span><span>★★★ ${fmt(tt[1])}</span></div>${best?`<p class="bestScore">Récord de puntos · ${fmt(best)}</p>`:''}`;
}
function gainRow(items){
 if(!items.length)return '';
 const counts=new Map();
 for(const [,name,icon] of items)counts.set(icon,(counts.get(icon)||0)+1);
 return `<details class="gainRow"><summary><span>Incluido</span><span class="gainIcons">${[...counts].map(([icon,n])=>U(icon)+(n>1?'×'+n:'')).join('')}</span></summary>
  <div>${items.map(([src,item,icon])=>`<p><span>${src}</span><b>${U(icon)}${item}</b></p>`).join('')}</div></details>`;
}
function missionRecord(k,L){
 if(typeof k!=='number')return '';
 const n=goldTarget(k,L),best=S.records[goldKey(k)];
 return `<span class="missionPar">${U('s-trofeo')}${best<=n?'Oro · '+best+' jug.':'Oro en '+n+' o menos'}</span>`;
}
function preLevel(k,suggest=''){
 if(typeof k==='number'&&(!Number.isInteger(k)||k<1||k>S.lvl))return;
 regen();const L=LV(k);if(!L)return;
 if(S.lives<=0)return noLives(()=>preLevel(k));
 const powers=availablePowers();
 const sel=new Set(suggest&&powers.includes(suggest)&&S.bo[suggest]>0?[suggest]:[]);
 const draw=()=>{
  const po=passOpts(k),gifts=missionGifts(k,L,po),guard=po.guardian||0;
  const canBrowse=typeof k==='number'&&!duel&&S.lvl>1;
  const shield=shieldInfo(k,true),advice=!shield&&L.bossHp&&!duel&&course().tree;
  const offer=advice&&battleOffer(k),recommend=offer?.target||advice&&nextTalent(k);
  const nm=(L.bossHp?['boss']:L.mech||[]).find(m=>MTIP[m]&&!S.seenM[m]);
  const goal={g:{...L.goals.gems},r:L.map.join('').replace(/[^123]/g,'').length,n:L.goals.gold||0};
  const chips=goalChips(goal,L).filter(([,n,id])=>id!=='b');
  const tip=L.bossHp?guardAdvice(guard,po.talents?.guardia?4:3):nm?MTIP[nm]:TIPS[k]&&!S.rb?TIPS[k]:'';
  const desc=L.bossHp?'':goalText(L);
  const cta=id=>sel.has(id)?(id==='dyn'?'Elegido':'Elegida'):S.bo[id]?'Tienes '+S.bo[id]:'Ganar';
  sheet(`<section class="mission">
    <div class="plhead">
     ${canBrowse?`<button class="levelArrow" id="levelPrev" aria-label="Nivel anterior" ${k<=1?'disabled':''}>‹</button>`:''}
     <h2>${lvTitle(k)}</h2>
     ${canBrowse?`<button class="levelArrow" id="levelNext" aria-label="Nivel siguiente" ${k>=S.lvl?'disabled':''}>›</button>`:''}
     <span class="badge ${L.cls}">${CLS[L.cls]}</span><button class="x" id="x">Cerrar</button></div>
    ${duel&&k===trialLevel?`<div class="sampleTag">${samples[sample]} · ${sample==='regreso'?'63 PE invertidos':'Sin talentos'}</div>`:''}
    ${L.bossHp?guardCover(guard,L.bossHp):''}
    ${shield?shieldView(shield):`
    ${chips.length?`<div class="goalrow plgoals">${chips.map(([s,n])=>`<div class="goal">${U(s)}${n}</div>`).join('')}</div>`:''}
    ${desc?`<p class="missionText">${desc}</p>`:''}
    <div class="missionNumbers"><b>${L.moves+po.extra} movimientos</b>${missionRecord(k,L)}</div>
    ${tip?`<div class="tip pltip">${tip}</div>`:''}
    ${recommend?`<button id="beforeBoss" class="roadDiscovery">${attention()}<span><b>Tienes ${S.pe} ${S.pe===1?'punto':'puntos'} para mejorar</b><small>Ver ${recommend.name}${offer?' · '+offer.plan.cost+' PE':' antes del combate'}</small></span><i aria-hidden="true">›</i></button>`:''}
    ${gainRow(gifts.items)}
    ${powers.length?`<div class="gearLabel"><b>Mochila</b><span>Ayudas opcionales</span></div>
    <div class="boost plboost" style="--power-count:${powers.length}">${powers.map(id=>[id,BOO[id]]).map(([id,t])=>
     `<button class="bo ${sel.has(id)?'on':''}" data-b="${id}" aria-pressed="${sel.has(id)}">${U(t.s)}${t.n}<span class="n">${cta(id)}</span></button>`).join('')}</div>`:''}
    ${missionNumbers(k,L)}
    <div class="missionPlay"><button class="btn green" id="go">Jugar</button></div>`}
    ${k===trialLevel?sampleSwitch():''}</section>`);
  $('#x').onclick=closeSheet;
  if(recommend)$('#beforeBoss').onclick=()=>offer?planView(k,offer,draw):upgradeRoom(draw,k);
  if(canBrowse){
   $('#levelPrev').onclick=()=>preLevel(k-1);
   $('#levelNext').onclick=()=>preLevel(k+1);
  }
  if(shield){bindShield(k,shield,draw);return}
  document.querySelectorAll('.mission .bo').forEach(el=>el.onclick=()=>{
   const b=el.dataset.b;
   if(sel.has(b))sel.delete(b);
   else if(S.bo[b]>0){sel.add(b);buzz(15)}
   else return exercise(article(b),()=>{S.bo[b]++;sel.add(b);save()},draw);
   el.classList.toggle('on',sel.has(b));el.setAttribute('aria-pressed',String(sel.has(b)));el.querySelector('.n').textContent=cta(b);
  });
  $('#go').onclick=()=>{
   if(shieldInfo(k))return draw();
   if(nm)S.seenM[nm]=1;
   const paid=[...sel];
   for(const id of paid)S.bo[id]--;
   closeSheet();startLevel(k,[...paid,...gifts.boosters],sel.size>0,sel.size);
  };
 };
 draw();
}
function giftFx(){
 if(!G)return;
 const ids=G.bIds.filter(id=>PE.has(id)),extra=G.moves-cur.L.moves;
 if(RM||cur.k==='m')return;
 if(extra>0){
  $('#movesbox').animate([{boxShadow:'0 0 0 2px #f4cf90,0 0 20px #ecb25c'},{boxShadow:'0 0 0 transparent'}],{duration:1100});
 }
 ids.forEach((id,j)=>{
  const el=PE.get(id);
  el.classList.add('gift');
  setTimeout(()=>el.classList.remove('gift'),3000);
  el.querySelector('svg').animate([{opacity:0,transform:'scale(.7)'},{transform:'scale(1.13)',offset:.7,opacity:1},{transform:'scale(1)'}],
    {duration:420,delay:140+Math.min(j,4)*90,easing:'ease-out',fill:'backwards'});
 });
 if(ids.length)tone(659,.3,'sine',.04,.2);
}

// Se cobra el mismo bonus tanto si se ven las explosiones como si se recogen al instante.
async function celebrate(left){
 winS();
 const star=$('#sk1');
 star.classList.add('on');
 if(!RM)star.animate([{transform:'translate(-50%,-52%) scale(1.7)'},{transform:'translate(-50%,-52%) scale(1)'}],{duration:380});
 if(!left){if(!RM)await wait(300);return}
 let skip=RM||cur.lesson<=4&&cur.lesson>0;
 const button=document.createElement('button');
 button.id='collectRush';button.textContent='Recoger el bonus';
 const collect=()=>{skip=true};
 if(!skip){
  $('#play').appendChild(button);button.onclick=collect;
  document.addEventListener('pointerdown',collect);
  await wait(300);
 }
 let n=0;
 const start=performance.now();
 // Hasta tres pulsos. En cascadas largas el límite de tiempo evita iniciar otro pulso.
 while(G.moves>0){
  const show=!skip&&n<3&&performance.now()-start<1400;
  const fr=MINA.rushStep(G,true);
  if(show){
   $('#moves').textContent=G.moves;
   tone(554+n*85,.17,'sine',.055);
   const mb=$('#movesbox').getBoundingClientRect();
   ptsPop(mb.left+mb.width/2,mb.bottom,'+'+MINA.MOVEBONUS);
   await play(fr);n++;
  }
 }
 document.removeEventListener('pointerdown',collect);button.remove();
 $('#moves').textContent='0';shownSc=G.score;setScore(G.score);
}
function victory({k,stars,score,best,rec,evTxt,base,rush,back,newSt,firstGold,prev}){
 if(sample==='guia')return lessonWin();
 if(!sample)return homeVictory({k,stars,score,best,rec,evTxt,base,rush,back,newSt,firstGold,prev});
 const campaign=typeof k==='number',points=newSt+(firstGold?2:0);
 const extra=[G.extraGems?'+'+G.extraGems+' gemas':'',G.extraDamage?'+'+G.extraDamage+' de daño':'',G.savedMoves?'+'+G.savedMoves+' mov.':''].filter(Boolean);
 const comparison=campaign&&prev>G.used?`Tu marca mejora de ${prev} a ${G.used} ${G.used===1?'jugada':'jugadas'}.`:'';
 const first=!S.talents.length&&S.pe>=2;
 const par=campaign?goldTarget(k,cur.L):0,won=campaign&&S.records[goldKey(k)]<=par;
 const duelResult=duel&&k===trialLevel;
 const next=campaign&&!duelResult&&k<S.lvl;
 const title=campaign?'Nivel '+k+' superado':lvTitle(k)+' · Victoria';
 sheet(`<section class="victory">
   <div class="victoryHero ${cur.L.bossHp?'bossWin guard'+G.guardian:''}">
    <div class="victoryStars" aria-label="${stars} de 3 estrellas">${[1,2,3].map(i=>`<i class="${i<=stars?'earned':''}">${U('s-st')}</i>`).join('')}</div>
    <h2>${title}</h2><p>${fmt(score)} puntos${rec&&best?' · Nuevo récord':''}</p>
   </div>
   <div class="payout">
    <div><b>${G.used}</b>${G.used===1?'Jugada':'Jugadas'}</div>
    <div><b>+${fmt(base+rush)}</b>Monedas</div>
    ${points?`<div><b>+${points}</b>PE</div>`:`<div><b>${S.streak}</b>Racha</div>`}
   </div>
   ${!sample&&(campaign||EVK.includes(k))?trainPrize():''}
   ${comparison?`<div class="bestMark">${comparison}</div>`:''}
   ${campaign?`<div class="goldGoal">${U('s-trofeo')}${firstGold?'Nuevo trofeo de oro':won?'Oro conseguido':'Oro en '+par+' jugadas o menos'}${firstGold?' · +2 PE incluidos':!comparison&&!firstGold&&prev!=null?' · Mejor marca '+S.records[goldKey(k)]:''}</div>`:''}
   ${evTxt?`<div class="tip">${evTxt}</div>`:''}
   ${extra.length?`<p class="gainSummary">Tus mejoras aportaron ${extra.join(' · ')}</p>`:''}
   ${back?`<p class="gainSummary">${back} ${back===1?'ayuda vuelve':'ayudas vuelven'} a la mochila.</p>`:''}
   ${next?`<button class="btn green" id="nextLevel">Jugar el nivel ${k+1}</button>`:''}
   ${duelResult?sampleSwitch():''}
   ${first?'<button class="btn blue" id="firstTalent">Aprender mi primer talento</button>':''}
   <div class="winOptions">
    ${!first?`<button class="btn ghost" id="winTree">Árbol · ${S.pe} PE</button>`:''}
    <button class="btn blue" id="trainWin">Ganar un poder<small>Juego mental</small></button>
   </div>
   <button class="btn ${next?'ghost':'green'}" id="continueMap">Volver al mapa</button>
  </section>`);
 $('#continueMap').onclick=backToMap;
 if($('#wonRail'))$('#wonRail').onclick=()=>{backToMap();openRail()};
 if(next)$('#nextLevel').onclick=()=>{backToMap();preLevel(k+1)};
 $(first?'#firstTalent':'#winTree').onclick=()=>{backToMap();constellation()};
 $('#trainWin').onclick=()=>{backToMap();training('bomb')};
}

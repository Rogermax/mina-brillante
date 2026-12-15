// La posición vertical recorta una de las tres ilustraciones del atlas.
const GUARDS=[
 {name:'Centinela de cobre',attack:'Caen rocas',action:'Rocas',tip:'Deja caer dos rocas. Rompe los grupos a su lado para abrir paso.'},
 {name:'Búho de hielo',attack:'Dos gemas heladas',action:'Hielo',tip:'Congela dos gemas. Derrite el hielo tocando grupos a su lado.'},
 {name:'León dorado',attack:'Dos gemas encadenadas',action:'Cadenas',tip:'Encadena dos gemas. Usa un poder justo en su turno para impedirlo.'}
];
function guardAdvice(n,cycle){
 return `Golpea al guardián con grupos a su lado o con poderes. Cada ${cycle} jugadas ${GUARDS[n].tip.charAt(0).toLowerCase()+GUARDS[n].tip.slice(1)}`;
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
  boosters.push(id);items.push([source,BOO[id].n,BOO[id].s]);
 };
 if(S.streak>=(has('racha')?2:3))give('Racha','dyn');
 if(has('mecha'))give('Mecha corta','dyn');
 if(has('estrella')&&L.cls==='H')give('Estrella fugaz','star');
 const tools=toolsPerLevel(po.talents);
 for(const id in tools)if(tools[id])items.push(['Herramientas',tools[id]+' × '+TOOLS[id].n,TOOLS[id].ic]);
 if(S.pet==='dragon'&&(L.cls==='H'||L.cls==='M'))give('Dragón','bomb');
 if(S.pet==='topo')items.push(['Topo','Rompe hasta 2 obstáculos','s-topo']);
 if(S.pet==='buho')items.push(['Lechuza','Dinamita cada 6 jugadas','s-buho']);
 for(const id of po.ini)items.push([po.kit?'Reto':'De inicio',BOO[id].n,BOO[id].s]);
 if(po.extra)items.push([po.kit?'Reto':'Ya incluidos','+'+po.extra+' mov.','s-boot']);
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
function preLevel(k){
 regen();const L=LV(k);if(!L)return;
 if(S.lives<=0)return noLives(()=>preLevel(k));
 const sel=new Set();
 const draw=()=>{
  const po=passOpts(k),gifts=missionGifts(k,L,po),guard=po.guardian||0;
  const nm=(L.bossHp?['boss']:L.mech||[]).find(m=>MTIP[m]&&!S.seenM[m]);
  const goal={g:{...L.goals.gems},r:L.map.join('').replace(/[^123]/g,'').length,n:L.goals.gold||0};
  const chips=goalChips(goal,L).filter(([,n,id])=>id!=='b');
  const tip=L.bossHp?guardAdvice(guard,po.talents?.guardia?4:3):nm?MTIP[nm]:TIPS[k]&&!S.rb?TIPS[k]:'';
  const desc=L.bossHp?'':goalText(L);
  const cta=id=>sel.has(id)?'Elegida':S.bo[id]?'Tienes '+S.bo[id]:'Ganar';
  sheet(`<section class="mission">
    <div class="plhead"><h2>${lvTitle(k)}</h2><span class="badge ${L.cls}">${CLS[L.cls]}</span><button class="x" id="x">Cerrar</button></div>
    ${duel&&k===trialLevel?`<div class="sampleTag">${samples[sample]} · ${sample==='regreso'?'63 PE invertidos':'Sin talentos'}</div>`:''}
    ${L.bossHp?guardCover(guard,L.bossHp):''}
    ${chips.length?`<div class="goalrow plgoals">${chips.map(([s,n])=>`<div class="goal">${U(s)}${n}</div>`).join('')}</div>`:''}
    ${desc?`<p class="missionText">${desc}</p>`:''}
    <div class="missionNumbers"><b>${L.moves+po.extra} movimientos</b>${missionRecord(k,L)}</div>
    ${tip?`<div class="tip pltip">${tip}</div>`:''}
    ${gainRow(gifts.items)}
    <div class="gearLabel"><b>Mochila</b><span>Ayudas opcionales</span></div>
    <div class="boost plboost">${Object.entries(BOO).map(([id,t])=>
     `<button class="bo ${sel.has(id)?'on':''}" data-b="${id}" aria-pressed="${sel.has(id)}">${U(t.s)}${t.n}<span class="n">${cta(id)}</span></button>`).join('')}</div>
    ${missionNumbers(k,L)}
    <div class="missionPlay"><button class="btn green" id="go">Jugar</button></div>
    ${k===trialLevel?sampleSwitch():''}</section>`);
  $('#x').onclick=closeSheet;
  document.querySelectorAll('.mission .bo').forEach(el=>el.onclick=()=>{
   const b=el.dataset.b;
   if(sel.has(b))sel.delete(b);
   else if(S.bo[b]>0){sel.add(b);buzz(15)}
   else return exercise(`una ${BOO[b].n.toLowerCase()}`,()=>{S.bo[b]++;sel.add(b);save()},draw);
   el.classList.toggle('on',sel.has(b));el.setAttribute('aria-pressed',String(sel.has(b)));el.querySelector('.n').textContent=cta(b);
  });
  $('#go').onclick=()=>{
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

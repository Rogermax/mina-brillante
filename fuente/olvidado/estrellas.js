// Estrellas por galería. La marca es de Inés: juega el mismo tablero con las
// mismas herramientas siguiendo las pistas del juego. Igualarla da tres
// estrellas y mejorarla, una corona. Al depender de las pistas y no de una
// tabla, sigue siendo justa si cambian las jugadas o la regla de un tablero.
night('estrellas','Estrellas y la marca de Inés','Cada galería da hasta tres estrellas. Si juegas mejor que Inés, una corona. Quince estrellas dan una luciérnaga.',()=>{
 previewNorth();
 Object.assign(S,{medals:{1:{n:3,u:3},2:{n:2,u:6},3:{n:3,u:4,best:true},4:{n:1,u:9}}});
 return ()=>{home();gallery()};
});
const starStep=15;
const medalOf=i=>S.medals?.[i]||null;
const starTotal=()=>Object.values(S.medals||{}).reduce((n,m)=>n+m.n,0);
const canStar=L=>mejora('estrellas')&&!!L&&!L.first&&!L.eclipse&&!L.expedition;
// Pensar como Inés cuesta en los tableros de juntar fuerza. Se calcula un
// golpe cada vez mientras se juega, para no parar el móvil al ganar.
const parGames=new Map();
function parGame(i){
 const key=[i,S.tier,JSON.stringify(S.north?.tools||{})].join();
 if(!parGames.has(key))parGames.set(key,ORE.create(chapters[i],S.tier,S.north?.tools));
 return parGames.get(key);
}
const parStep=g=>{if(!g.over&&!ORE.tap(g,ORE.suggest(g)[0]))g.over=true};
function parOf(i){
 const g=parGame(i);
 while(!g.over)parStep(g);
 return g.win?g.used:chapters[i].moves;
}
function parSoon(i,ready,wanted){
 if(!canStar(chapters[i]))return;
 const g=parGame(i);
 const step=()=>{
  if(!wanted())return;
  if(g.over)return ready();
  if(!busy)parStep(g);
  setTimeout(step,120);
 };
 setTimeout(step,g.over?0:120);
}
const starRow=(n,best=false)=>`<div class="starRow ${best?'crowned':''}" role="img" aria-label="${one(n,'estrella')} de 3${best?' y corona':''}">
 ${[0,1,2].map(k=>`<svg viewBox="0 0 48 48" class="${k<n?'won':''}" aria-hidden="true"><path d="m24 3 6.4 13.4 14.7 2-10.7 10.2 2.7 14.6L24 36.1l-13.1 7.1 2.7-14.6L2.9 18.4l14.7-2Z"/></svg>`).join('')}
 ${best?'<svg viewBox="0 0 48 48" class="crown" aria-hidden="true"><path d="M5 13l10 9 9-15 9 15 10-9-4 24H9Z"/><path d="M9 40h30v4H9Z"/></svg>':''}</div>`;
// Apunta el resultado al ganar. Solo guarda si mejora lo que ya había.
function earnStars(i,used){
 if(!canStar(chapters[i]))return null;
 const par=parOf(i),n=used<=par?3:used<=par+2?2:1,best=used<par,old=medalOf(i),before=starTotal();
 const m=old||{n:0,u:used};
 S.medals??={};
 S.medals[i]={n:Math.max(m.n,n),u:Math.min(m.u,used),...(best||m.best?{best:true}:{})};
 const total=starTotal(),gift=Math.floor(total/starStep)>Math.floor(before/starStep);
 if(gift)keepBook().spent-=1;
 return {par,n,best,used,gift,total};
}
// Las filas entran en la ventana de victoria que ya abre cada capítulo.
function showStars(r){
 if(!r||!dialog.open)return;
 const text=r.best?'¡Has ganado a Inés! Ella necesita '+one(r.par,'golpe')+'.':
  r.n===3?'¡Tan bien como Inés! '+one(r.used,'golpe')+'.':
  'Tú, '+one(r.used,'golpe')+'. Inés lo hace en '+r.par+'.';
 Q('#modalName').insertAdjacentHTML('afterend',starRow(r.n,r.best)+`<p class="starText">${text}${r.gift?`<br>${icon('glowBug')} ${r.total} estrellas: ganas una luciérnaga.`:''}</p>`);
 if(!motion())return;
 [...dialog.querySelectorAll('.starRow .won,.starRow .crown')].forEach((el,k)=>{
  el.animate([{scale:0,rotate:'-70deg',opacity:0},{scale:1.35,rotate:'8deg',opacity:1,offset:.7},{scale:1,rotate:'0deg'}],{duration:340,delay:180+k*210,fill:'backwards',easing:'ease-out'});
  tone(523*2**(k*4/12),.4,.08,.3+k*.21);
 });
}
// En «Volver a jugar»: estrellas de la galería, marca y salto a la que falta.
function starShelf(i){
 if(!canStar(chapters[i]))return '';
 const m=medalOf(i),left=starStep-starTotal()%starStep;
 return `${starRow(m?.n||0,m?.best)}<p class="starText">${m?'Tu mejor marca: '+m.u+'. ':''}Inés: <span id="parText" data-i="${i}">…</span><small><br>${starTotal()} estrellas. ${left===1?'Falta 1':'Faltan '+left} para otra luciérnaga.</small></p>`;
}
function fillShelf(i){
 parSoon(i,()=>{const el=Q('#parText');if(el)el.textContent=one(parOf(i),'golpe')+'.'},()=>dialog.open&&Q('#parText')?.dataset.i===String(i));
}
const starMissing=i=>{
 for(let k=1;k<=S.done;k++){const j=(i+k)%S.done;if(j!==i&&canStar(chapters[j])&&(medalOf(j)?.n||0)<3)return j}
 return -1;
};

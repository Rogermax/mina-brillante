// Los objetivos son recomendaciones. Solo el jugador puede gastar PE.
const GUIDES=[
 ['Más movimientos','tiempo',['margen','aire','rescate','instante','tenacidad','eterno']],
 ['Más gemas por jugada','prisma',['espejo','pulso','racimo','pureza','arcoiris','reguero']],
 ['Vencer a los guardianes','cantera',['guardia','seismo','titan','acero','deshielo','dique']],
 ['Crear más poderes','forja',['rumbo','molde','taller','fusion','yunque','radio','cruz','cometa']],
 ['Mejores premios mentales','ingenio',['claridad','farol','viaje','biblioteca','balsamo','prodigio']],
 ['Monedas y herramientas','fortuna',['bolsa','troquel','canje','corona','lingote','magnetita']]
];
function chosenTalent(){
 const node=Talents.byId.get(S.aim);
 return node&&!S.talents.includes(node.id)?node:null;
}
function talentGuide(back=null){
 const route=Talents.paths(S.talents),target=chosenTalent();
 const choices=GUIDES.map(([title,branch,goals])=>{
  const id=goals.find(key=>!S.talents.includes(key));
  const gate=Talents.byId.get(branch),node=Talents.byId.get(id);
  if(!node)return `<p class="center">${title} · Ruta completada</p>`;
  const path=route(id),steps=path.list.length;
  return `<button data-aim="${id}" aria-pressed="${target?.id===id}">
   <i>${U(gate.icon)}</i>
   <span><b>${title}</b><small>${node.name} · ${path.cost} PE</small>${node.desc}
   ${steps>1?`<small>Primer paso · ${path.list[0].name} por ${path.list[0].cost} PE</small>`:''}</span>
  </button>`;
 }).join('');
 sheet(`<section class="guide">
   <div class="plhead"><h2>Rutas guiadas</h2><button class="x" id="x">Volver</button></div>
   <p>¿Qué te gustaría mejorar? Tienes <b>${S.pe} PE</b>. Elegir una ruta no gasta puntos.</p>
   ${target?`<button id="clearAim" class="btn ghost">Quitar objetivo · ${target.name}</button>`:''}
   <div class="guideGoals">${choices}</div>
  </section>`);
 $('#x').onclick=()=>constellation(undefined,back);
 if($('#clearAim'))$('#clearAim').onclick=()=>{delete S.aim;save();constellation('raiz',back)};
 for(const el of document.querySelectorAll('[data-aim]')){
  el.onclick=()=>{S.aim=el.dataset.aim;save();constellation(undefined,back)};
 }
}

// Vista del árbol. Las coordenadas de mundo pertenecen al grafo, no a la pantalla.
function constellation(startId=chosenTalent()?.id||'raiz',back=null){
 const T=Talents;
 const abort=new AbortController();
 const listen=(el,event,handler,opts={})=>el.addEventListener(event,handler,{...opts,signal:abort.signal});
 let focus=T.byId.get(startId)||T.core,mode='map',school=Math.max(0,focus.b),route,owned,plan;
 let cx=0,cy=0,scale=1,screenW=0,screenH=0,low=.1;
 let raf=0,confirmTo=null,toast='',resize;
 const dispose=()=>{abort.abort();resize?.disconnect();cancelAnimationFrame(raf)};
 const schoolOptions=T.schools.map((s,i)=>`<option value="${i}">${s.name}</option>`).join('');
 sheet(`<section class="atlas" aria-label="Árbol de talentos">
  <header class="atHeader">
   <h2>Árbol</h2><strong id="atPe"></strong>
   <button id="atSuggest"></button><button id="x">Cerrar</button>
  </header>
  <div class="atMain">
   <div class="atMap">
    <div class="atBar">
     <select id="atSchool" aria-label="Ir a una rama"><option value="-1">Seis ramas</option><option value="-2">Rutas guiadas</option>${schoolOptions}</select>
     <button id="atAll">Ver todo</button><button id="atView">Lista</button>
    </div>
    <div id="atWorld" tabindex="0" role="group" aria-label="Mapa de talentos. Usa las flechas para moverte o abre la lista para elegir por nombre.">
     <svg id="atSky" aria-hidden="true" width="100%" height="100%"></svg>
     <div class="atZoom">
      <button id="atPlus" aria-label="Acercar">+</button>
      <button id="atHome" aria-label="Volver al centro"><svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="10"/><path d="M16 1v10m0 10v10M1 16h10m10 0h10"/></svg></button>
      <button id="atMinus" aria-label="Alejar">−</button>
     </div>
    </div>
    <div id="atList" hidden></div>
   </div>
   <div class="atDetails">
    <div class="atEmblem" aria-hidden="true">${U('em-raiz')}</div>
    <nav id="atProgress" aria-label="Progreso por rama"></nav>
    <div id="atInfo" aria-live="polite"></div><div class="atFooter">
    <span id="atCount"></span><button id="atUndo">Deshacer</button><button id="atReset">Recuperar PE</button>
   </div></div>
  </div>
 </section>`,dispose);
 const world=$('#atWorld'),sky=$('#atSky'),list=$('#atList'),info=$('#atInfo'),picker=$('#atSchool');
 const at=id=>T.byId.get(id);
 const hue=b=>b<0?'#ffe5aa':T.schools[b].color;
 const icon=(id,r)=>`<use href="#${id}" x="${-r}" y="${-r}" width="${r*2}" height="${r*2}"/>`;
 const xy=(x,y)=>`translate(${x} ${y})`;
 const progress=$('#atProgress');
 const schoolNodes=T.schools.map((s,i)=>T.nodes.filter(n=>n.b===i));
 progress.innerHTML=schoolNodes.map((nodes,i)=>{
  const gate=T.gates[i];
  return `<button data-branch="${i}" style="--ore:${hue(i)}">
   ${U(gate.icon)}
   <span><b>${gate.name}</b><small></small></span><i></i>
  </button>`;
 }).join('');
 const branches=[...progress.querySelectorAll('button')];
 progress.onclick=e=>{
  const button=e.target.closest('button');
  if(button){
   picker.value=button.dataset.branch;
   chooseBranch();
  }
 };
 function updateCounts(){
  for(const [i,nodes] of schoolNodes.entries()){
   const button=branches[i],total=nodes.length,n=nodes.filter(t=>owned.has(t.id)).length;
   const name=T.schools[i].name;
   button.querySelector('small').textContent=n+' / '+total;
   button.classList.toggle('hasPoint',nodes.some(q=>!owned.has(q.id)&&q.cost<=S.pe&&q.near.some(x=>owned.has(x))));
   button.setAttribute('aria-label',name+', '+n+' de '+total+' talentos');
   button.style.setProperty('--mastery',(100*n/total)+'%');
   picker.querySelector('[value="'+i+'"]').textContent=name+' · '+n+'/'+total;
  }
 }
 function showRoad(){
  const extra=S.pe-plan.cost;
  const items=plan.list.map(n=>`<li>${U(n.icon)}<span>${n.name}</span><b>${n.cost} PE</b></li>`).join('');
  return `<details class="atBill">
   <summary>Ver los ${plan.list.length} pasos</summary>
   <ol>${items}</ol>
   <div><span>${extra<0?'Te faltan':'Te quedarán'}</span><b>${Math.abs(extra)} PE</b></div></details>`;
 }
 const circle=(r,cls)=>`<circle class="${cls}" r="${r}"/>`;
 function art(){
  // Un trazo por tamaño de estrella evita instanciar miles de círculos al hacer zoom.
  let seed=496,flashes='';
  const dust=['',''];
  const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
  for(let i=0;i<1000;i++){
   const x=Math.round(rnd()*2800)-1400,y=Math.round(rnd()*2800)-1400;
   if(i%17===0)flashes+=`M${x} ${y-4}q0 4 4 4q-4 0 -4 4q0 -4 -4 -4q4 0 4 -4Z`;
   else dust[i%5===0?0:1]+=`M${x} ${y}h.01`;
  }
  const skyMarks=`<path d="${flashes}"/><g stroke="#fff6ce" stroke-linecap="round">
   <path d="${dust[0]}" stroke-width="3"/><path d="${dust[1]}" stroke-width="1.7"/></g>`;
  let rings='',filigree='';
  for(const [i,group] of T.groups.entries()){
   const tint=hue(i);
   filigree+=`<g transform="rotate(${i*60})" style="color:${tint}">
    <path d="M0 -46 Q-348 -495 -419 -1245 Q-397 -1314 0 -1340 Q397 -1314 419 -1245 Q348 -495 0 -46Z" class="sector"/>
    <path d="M0 -205Q-191 -449 -416 -1157M0 -205Q191 -449 416 -1157M0 -488V-1320" fill="none"/>
    <path d="M0 -1245 22 -1300 0 -1344 -22 -1300Z M0 -1200 9 -1220 0 -1240 -9 -1220Z" fill="currentColor"/>
   </g>`;
   for(const {crown:c} of group){
    filigree+=`<g transform="${xy(c.x,c.y)}" style="color:${tint}">
     <circle r="135" fill="url(#atPool)" stroke="currentColor"/>
     <circle r="126" stroke="currentColor" stroke-dasharray="2 8"/>
     <circle r="87" stroke="currentColor" stroke-width="2.4"/>
    </g>`;
   }
  }
  for(const r of [62,110,155,182,320,463,485,612,735,754,895,1054,1190,1325,1348]){
   rings+=circle(r,'orbit');
  }
  let ticks='';
  const tick=(angle,a,b)=>{
   const x=Math.cos(angle),y=Math.sin(angle);
   return `M${(a*x).toFixed(1)} ${(a*y).toFixed(1)}L${(b*x).toFixed(1)} ${(b*y).toFixed(1)}`;
  };
  for(const r of [163,470,740,1336]){
   const count=r<200?60:r<500?180:360;
   for(let j=0;j<count;j++)ticks+=tick(j*2*Math.PI/count,r,r+(j%5===0?8:3));
  }
  for(let j=0;j<12;j++)ticks+=tick(j*Math.PI/6,50,1348);
  rings+=`<path d="${ticks}"/>`;
  for(const g of T.groups)for(const {crown:c} of g){
   rings+=`<g transform="${xy(c.x,c.y)}" style="color:${hue(c.b)}">${circle(133,'orbit')}${circle(80,'orbit')}${circle(54,'orbit')}<path d="M0 -76 66 38 -66 38ZM0 76 66 -38 -66 -38Z"/></g>`;
  }
  const lines=['base','next','active','road'].map(state=>`<path class="${state}"/>`).join('');
  const marks=T.nodes.map(n=>{
   const gate=n.kind==='gate',center=n===T.core,major=n.kind==='crown';
   const r=center?38:gate?30:major?34:n.kind==='skill'?25:20;
   return `<g class="atNode ${n.kind==='root'?'origin':n.kind}" style="color:${hue(n.b)}" data-skill="${n.id}" transform="${xy(n.x,n.y)}">
    ${circle(Math.max(32,r+7),'hot')}${circle(r+5,'aura')}
    ${major||center?`<rect class="bezel" x="-${r*.78}" y="-${r*.78}" width="${r*1.56}" height="${r*1.56}" transform="rotate(45)"/>`:''}
    ${circle(r,'rim')}${circle(r-4,'face')}${icon(n.icon,r*(center ? .94 : gate ? .81 : .7))}
    ${n.kind==='small'?'<path d="M0 -12 10 0 0 12 -10 0Z" class="atInset"/>':''}
    ${gate?`<g transform="translate(0 41)"><rect x="-45" y="-11" width="90" height="23" rx="8" class="tag"/><text y="6">${n.name}</text></g>`:''}
    ${major?`<text class="atMajor" y="58">${n.name}</text>`:''}
    <path d="M-5 0 -1 4 6 -4" transform="translate(${r*.72} ${-r*.72})" class="tick"/>
   </g>`;
  }).join('');
  sky.innerHTML=`<defs>
   <radialGradient id="atPool"><stop offset="0" stop-color="#29385f"/><stop offset=".73" stop-color="#111327"/><stop offset="1" stop-color="#030612"/></radialGradient>
   <radialGradient id="gemHalo"><stop offset="0" stop-color="#ffebae" stop-opacity=".45"/><stop offset="1" stop-color="#eaa95b" stop-opacity="0"/></radialGradient>
   <radialGradient id="atStone" cx=".35" cy=".2" r=".85"><stop stop-color="#365365"/><stop offset="1" stop-color="#07111d"/></radialGradient>
   </defs>
   <g class="atFiligree">${filigree}</g>
   <g class="atDust">${skyMarks}</g>
   <g class="atRings">${rings}</g>
   <g class="atEdges">${lines}</g>
   <g id="atNodes">${marks}</g>`;
 }
 const clamp=(a,b,x)=>Math.max(a,Math.min(b,x));
 function position(){
  const w=screenW/scale,h=screenH/scale;
  const maxX=Math.max(0,1390-w*.36),maxY=Math.max(0,1390-h*.36);
  cx=clamp(-maxX,maxX,cx);cy=clamp(-maxY,maxY,cy);
  sky.setAttribute('viewBox',`${cx-w/2} ${cy-h/2} ${w} ${h}`);
  world.classList.toggle('distant',scale<.62);
  $('#atMinus').disabled=scale<=low+.001;
  $('#atPlus').disabled=scale>=1.8;
  $('#atAll').textContent=scale<=low+.001?'Centro':'Ver todo';
 }
 function measure(){
  screenW=world.clientWidth;screenH=world.clientHeight;
  low=Math.min(screenW,screenH)/2770;
 }
 function homeZoom(){return clamp(.69,1.3,Math.min(screenW/353,screenH/338))}
 function frame(x,y,z,instant=false){
  cancelAnimationFrame(raf);
  z=clamp(low,1.8,z);
  if(instant||RM){cx=x;cy=y;scale=z;position();return}
  const sx=cx,sy=cy,sz=scale,t0=performance.now();
  function step(now){
   const f=1-(1-Math.min(1,(now-t0)/300))**3;
   cx=sx+(x-sx)*f;cy=sy+(y-sy)*f;scale=sz+(z-sz)*f;
   position();if(f<1)raf=requestAnimationFrame(step);
  }
  raf=requestAnimationFrame(step);
 }
 function zoom(z,x=0,y=0){
  cancelAnimationFrame(raf);
  z=clamp(low,1.8,z);
  cx+=x*(1/scale-1/z);cy+=y*(1/scale-1/z);scale=z;position();
 }
 function refresh(){
  owned=new Set(['raiz',...S.talents]);route=T.paths(owned);
  updateCounts();
  const tip=nextTalent(),suggest=$('#atSuggest');
  suggest.innerHTML=tip?attention()+'Mejorar':'Rutas';
  suggest.setAttribute('aria-label',tip?'Ver mejora disponible. '+tip.name:'Rutas guiadas');
  suggest.onclick=()=>{
   if(!tip){dispose();talentGuide(back);return}
   if(mode==='list')setMode('map');
   select(tip);
  };
  $('#atPe').textContent=S.pe+' PE';
  $('#atCount').textContent=S.talents.length+' / '+(T.nodes.length-1);
  $('#atReset').disabled=$('#atUndo').disabled=!S.talents.length;
 }
 function highlight(){
  for(const [i,el] of branches.entries())el.setAttribute('aria-pressed',String(i===focus.b));
  const path=new Set(plan.list.map(n=>n.id));
  for(const el of sky.querySelectorAll('[data-skill]')){
   const n=at(el.dataset.skill);
   const active=owned.has(n.id);
   el.classList.toggle('acquired',active);
   el.classList.toggle('nearby',!active&&n.near.some(id=>owned.has(id)));
   el.classList.toggle('chosen',n===focus);
   el.classList.toggle('affordable',!active&&n.cost<=S.pe&&n.near.some(id=>owned.has(id)));
   el.classList.toggle('itinerary',path.has(n.id));
  }
  // Todos los enlaces con el mismo estado se dibujan en una sola capa.
  const strokes={base:'',next:'',active:'',road:''};
  for(const [a,b] of T.edges){
   const p=owned.has(a.id),q=owned.has(b.id);
   const state=p&&q?'active':(path.has(a.id)||p)&&(path.has(b.id)||q)?'road':p||q?'next':'base';
   strokes[state]+=`M${a.x} ${a.y}L${b.x} ${b.y}`;
  }
  for(const el of sky.querySelector('.atEdges').children)el.setAttribute('d',strokes[el.getAttribute('class')]);
 }
 function renderList(){
  const s=T.schools[school];
  const row=n=>`<button data-list="${n.id}" aria-pressed="${focus===n}">${U(n.icon)}
   <span><b>${n.name}</b><small>${n.desc}</small></span>
   <strong class="${!owned.has(n.id)&&route(n.id).cost<=S.pe?'readyCost':''}">${owned.has(n.id)?'✓':route(n.id).cost+' PE'}</strong></button>`;
  list.innerHTML=`<b class="atListTitle">${s.name}</b>${row(T.gates[school])}
   ${T.extras[school].map(row).join('')}
   ${T.groups[school].map(g=>row(g.crown)).join('')}
   <details><summary>Talentos menores</summary>${T.groups[school].map(g=>`<h3>${g.crown.name}</h3>${g.band.map(row).join('')}`).join('')}</details>`;
 }
 function setMode(next){
  mode=next;
  list.hidden=mode!=='list';world.hidden=!list.hidden;
  $('#atView').textContent=mode==='map'?'Lista':'Mapa';
  $('#atAll').hidden=mode==='list';
  if(mode==='list'){if(focus===T.core)select(T.gates[school],false);else renderList();picker.value=school;list.scrollTop=0}
  else {measure();frame(focus.x,focus.y,focus===T.core?homeZoom():1,true)}
 }
 function describe(){
  const n=focus,learned=owned.has(n.id);
  if(n===T.core){
   info.innerHTML=`<h3>Elige tu camino</h3>
    <p>Toca un símbolo o abre la lista. Consigue puntos de esfuerzo (PE) con estrellas, trofeos y juegos mentales.</p>
    <div class="atGuideRow"><button class="atPrimary" id="atGuide">Rutas guiadas</button>
    ${chosenTalent()||S.talents.length?'<button id="atLatest">'+(chosenTalent()?'Mi objetivo':'Última mejora')+'</button>':''}</div>`;
   $('#atGuide').onclick=()=>{dispose();talentGuide(back)};
   if($('#atLatest'))$('#atLatest').onclick=()=>select(chosenTalent()||at(S.talents.at(-1)));
   return;
  }
  const num=plan.list.length,afford=plan.cost<=S.pe;
  const cost=num>1?num+' pasos · '+plan.cost+' PE':n.cost+' PE';
  const next=plan.list[0];
  const label=confirmTo===n.id?'Confirmar · '+plan.cost+' PE':num>1?'Aprender ruta · '+plan.cost+' PE':'Aprender · '+n.cost+' PE';
  const rank=n.kind==='small'?talents()[n.effect]||0:0;
  const aim=chosenTalent();
  let actions='';
  let target;
  if(learned&&aim&&route(aim.id).list.some(step=>step.b===n.b)){
   target=aim;actions='<button id="atNext" class="atPrimary">Seguir hacia '+aim.name+'</button>';
  }else if(learned){
   const branch=n.kind==='skill'?T.extras[n.b].find(t=>!owned.has(t.id))||n:n.kind==='gate'?T.groups[n.b][0].crown:n.kind==='small'?T.groups[n.b][n.ring].crown:n;
   target=!owned.has(branch.id)?branch:T.groups[n.b].find(g=>!owned.has(g.crown.id))?.crown;
   actions=target?`<button id="atNext" class="atPrimary">Ver ${target.name}</button>`:'<button class="atPrimary" id="atNext">Volver al centro</button>';
  }else if(afford){
   actions=`<button class="atPrimary" id="atBuy">${label}</button>`;
  }else if(num>1)actions=`<button class="atPrimary" id="atStep">Primer paso · ${next.name}</button>`;
  else actions='<button class="atPrimary" id="atEarn">Ganar puntos en Mente</button>';
  info.innerHTML=`<div class="atName" style="--school:${hue(n.b)}">${U(n.icon)}<h3>${n.name}</h3>
   <small>${learned?'✓ Aprendido':cost}</small></div>
   <p>${aim===n?'<b>Tu objetivo · </b>':''}${n.desc}${rank>0?' · '+rank+' de 10':''}</p>
   ${toast?`<p class="atNote">${toast}</p>`:!learned&&!afford&&num===1?`<p class="atNote">Te faltan ${plan.cost-S.pe} PE.</p>`:''}
   ${num>1?showRoad():''}
   ${actions}`;
  if($('#atNext'))$('#atNext').onclick=()=>select(target||T.core);
  if($('#atStep'))$('#atStep').onclick=()=>select(next);
  if($('#atEarn'))$('#atEarn').onclick=()=>{dispose();training()};
  if($('#atBuy'))$('#atBuy').onclick=()=>{
   if(num>1&&confirmTo!==n.id){
    confirmTo=n.id;toast='Se aprenderán los '+num+' talentos iluminados.';describe();return;
   }
   if(!T.learn(S,n.id))return;
   const reached=S.aim&&S.talents.includes(S.aim);
   if(reached)delete S.aim;
   setMax();regen();save();hud();winS();refresh();select(n,false,reached?'¡Objetivo conseguido!':num>1?'Has aprendido la ruta completa.':'Talento aprendido.');
   if(!RM)$('#atPe').animate([{transform:'scale(1.16)'},{transform:'scale(1)'}],{duration:380});
  };
 }
 function select(n,center=true,message=''){
  focus=n;confirmTo=null;toast=message;
  if(n.b>=0)school=n.b;
  picker.value=n===T.core&&mode==='map'?-1:school;
  plan=route(n.id);highlight();describe();
  const panel=$('.atDetails');
  if(panel.scrollHeight>panel.clientHeight)panel.scrollTop=progress.offsetHeight?Math.max(0,info.getBoundingClientRect().top-panel.getBoundingClientRect().top+panel.scrollTop-10):0;
  if(mode==='list'){
   const sc=list.scrollTop,open=list.querySelector('details')?.open;
   renderList();list.querySelector('details').open=!!open;list.scrollTop=sc;
  }else if(center){
   measure();
   const z=n===T.core?homeZoom():Math.max(.94,Math.min(1.35,scale));
   frame(n.x,n.y,z);
  }
 }
 function overview(){
  if(scale<=low+.001){select(T.core);return}
  frame(0,0,low);
 }
 function recover(all){
  const n=all?S.talents.length:1;
  if(n===0)return;
  const last=at(S.talents.at(-1));
  if(all){
   const cost=S.talents.reduce((sum,id)=>sum+at(id).cost,0);
   info.innerHTML=`<h3>¿Recuperar ${cost} PE?</h3><p>Se quitarán tus ${n} talentos. Mantienes tus niveles y tu mochila. La capacidad de vidas vuelve a cinco.</p>
    <div class="atConfirm"><button id="atCancel">Cancelar</button><button id="atYes" class="atPrimary">Recuperar</button></div>`;
   $('#atCancel').onclick=()=>select(focus,false);$('#atYes').onclick=apply;
  }else apply();
  function apply(){
   const amount=T.refund(S,n);
   setMax();regen();save();hud();refresh();select(all?T.core:last,true,'Recuperas '+amount+' PE.');
  }
 }
 function chooseBranch(){
  if(picker.value==='-2'){dispose();talentGuide(back);return}
  if(picker.value==='-1'){setMode('map');select(T.core);return}
  const idx=+picker.value;
  select(T.gates[idx]);
  if(mode==='list')list.scrollTop=0;
 }
 $('#x').onclick=()=>{dispose();if(back)back();else closeSheet()};
 $('#atUndo').onclick=()=>recover(false);
 $('#atReset').onclick=()=>recover(true);
 $('#atView').onclick=()=>setMode(mode==='map'?'list':'map');
 $('#atAll').onclick=overview;picker.onchange=chooseBranch;
 $('#atHome').onclick=()=>select(T.core);
 $('#atPlus').onclick=()=>zoom(scale*1.5);
 $('#atMinus').onclick=()=>zoom(scale/1.5);
 list.onclick=e=>{const el=e.target.closest('[data-list]');if(el)select(at(el.dataset.list))};
 // Gestos propios del mapa. Un arrastre jamás compra un talento.
 const fingers=new Map();
 let anchor=null,dragged=false,span=0;
 const distance=()=>{const [p,q]=fingers.values();return Math.hypot(p.x-q.x,p.y-q.y)};
 listen(sky,'pointerdown',e=>{
  if(e.button!==0)return;
  cancelAnimationFrame(raf);sky.setPointerCapture(e.pointerId);
  const p={x:e.clientX,y:e.clientY};
  fingers.set(e.pointerId,p);
  if(fingers.size===1){dragged=false;anchor={...p,id:e.target.closest('[data-skill]')?.dataset.skill}}
  else {dragged=true;span=distance()}
 });
 listen(sky,'pointermove',e=>{
  const p=fingers.get(e.pointerId);if(!p)return;
  const dx=e.clientX-p.x,dy=e.clientY-p.y;
  p.x=e.clientX;p.y=e.clientY;
  if(fingers.size>=2){
   const [u,v]=fingers.values(),d=distance(),rect=world.getBoundingClientRect();
   if(span>1)zoom(scale*d/span,(u.x+v.x)/2-rect.x-screenW/2,(u.y+v.y)/2-rect.y-screenH/2);
   span=d;
  }else{
   if(Math.hypot(p.x-anchor.x,p.y-anchor.y)>6)dragged=true;
   if(dragged){cx-=dx/scale;cy-=dy/scale;position()}
  }
 });
 listen(sky,'pointerup',e=>{
  if(!fingers.delete(e.pointerId)||dragged||fingers.size)return;
  if(scale<.62){
   const rect=world.getBoundingClientRect();
   frame(cx+(e.clientX-rect.x-screenW/2)/scale,cy+(e.clientY-rect.y-screenH/2)/scale,1.05);
  }else if(anchor.id)select(at(anchor.id));
 });
 listen(sky,'pointercancel',e=>{dragged=true;fingers.delete(e.pointerId)});
 listen(sky,'wheel',e=>{
  e.preventDefault();
  const box=world.getBoundingClientRect();zoom(scale*Math.exp(-e.deltaY*.002),e.clientX-box.x-screenW/2,e.clientY-box.y-screenH/2);
 },{passive:false});
 listen(world,'keydown',e=>{
  const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
  if(delta){e.preventDefault();cx+=delta[0]*80/scale;cy+=delta[1]*80/scale;position()}
  if(e.key==='Home')select(T.core);
  if(e.key==='+'||e.key==='-')zoom(scale*(e.key==='+'?1.5:1/1.5));
 });
 art();refresh();select(focus,false);measure();
 frame(focus.x,focus.y,focus===T.core?homeZoom():1.05,true);
 resize=new ResizeObserver(()=>{if(mode==='map'){const wasAll=scale<=low+.001;measure();scale=wasAll?low:Math.max(low,scale);position()}});
 resize.observe(world);
}

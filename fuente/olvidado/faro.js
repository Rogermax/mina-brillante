// El cuarto baño de luz abre la escuela del faro. Se empieza al terminar
// una expedición, respetando los cortes y los dibujos de una partida anterior.
const lightPreviews=['faro','cohete'];
function beaconPreview(n){
 n.built=works.length+firstBeacon;
 if(chapterPreview==='cohete')n.light={count:1,gift:true};
}
function beaconDue(n){
 return n.step===0&&lakeRank()>=firstBeacon&&(!n.light?.count||n.light.gift);
}
function beamsView(){
 return '<div class="sweep"><i></i><i></i><b></b></div>';
}
function beaconHome(more){
 const l=S.lake.light;
 if(l?.gift)return story({kind:'lighthouse',kicker:'Escuela del faro',title:'¡Ya puedes apuntar!',
  words:'Toca un cohete y elige si barre su fila o su columna.',
  action:'Probar el cohete',start:rocketLesson});
 story({...more,kind:'keeper',kicker:'Marina · Farera',title:'La luz del lago',
  words:'«Ayúdame a encender el faro y te enseñaré a dirigir los cohetes».',
  action:l?'Seguir con los espejos':'Girar el primer espejo',start:studyLight});
}
function studyLight(){
 const n=S.lake;
 if(busy||optics||!beaconDue(n)||n.light?.gift)return;
 const l=n.light??={count:0,step:0,mask:firstLights[0].mask};
 const a=firstLights[l.step];
 writeSave();anticipate('faro');
 glassBoard(a,l,l.step,firstLights.length,()=>{
  l.step++;
  if(firstLights[l.step]){l.mask=firstLights[l.step].mask;return studyLight}
  n.light={count:1,gift:true};
  return home;
 });
}
function rocketLesson(){
 if(busy||!S.lake.light.gift)return;
 const plan={seed:752,colors:4,moves:1,aimLesson:true,title:'Apunta el cohete',
  map:['..1..','..1..','.....','..1..','..1..'],tip:'Toca el cohete del centro.'};
 game=ORE.create(plan,4,{...lakeKit,carriage:false});game.index=-2;
 game.cells[12]={k:'p',id:game.cells[12].id,p:'dynH'};
 loadBoard();tile(12).classList.add('cue');
}
async function lessonShot(){
 if(!game.win){
  busy=true;hint('Las rocas están en la columna.');
  await sleep(900);busy=false;
  outcome({title:'¡Casi!',text:'Las rocas están en la columna. Elige «Columna».',action:'Probar otra vez',go:rocketLesson});return;
 }
 S.lake.light.gift=false;clearTurn();
 sheet('¡Buen tiro!',`<div class="prize rocketPrize">${icon('beamRocket')}</div>
  <p>Ya puedes apuntar los cohetes en tus viajes.</p>
  ${mainButton('continue','Seguir el viaje')}`,home);
 on('#continue',home);
}
// No se toca el motor al seleccionar, cancelar o girar la pantalla.
// Las parejas de poderes ya tienen una explosión conjunta sin dirección.
let sight=null;
function canAim(g,i){
 if(!S?.lake?.light?.count||!g.cells[i]?.p?.startsWith('dyn'))return false;
 return !g.cells.some((c,j)=>c?.k==='p'&&ORE.distance(g,i,j)===1);
}
function cancelAim(focus=false){
 if(!sight)return;
 const {g,i}=sight;sight=null;
 if(game!==g||!Q('#direction'))return;
 Q('#direction').remove();Q('.under').classList.remove('aiming');
 grid(null,focus?i:-1);hint(guide());cue(!!g.L.aimLesson);
}
function selectRocket(i,keyboard){
 const g=game,row=Math.floor(i/g.W),col=i%g.W;
 const buttons=`<div id="direction" role="group" aria-label="Elige la dirección">
  <button type="button" class="secondary horizontal" id="rowShot"><span aria-hidden="true">↔</span> Fila</button>
  <button type="button" class="secondary vertical" id="colShot"><span aria-hidden="true">↕</span> Columna</button>
 </div>`;
 clearTimeout(hintTimer);sight={g,i};
 const ctr=Q('.under');ctr.classList.add('aiming');ctr.insertAdjacentHTML('beforeend',buttons);
 for(const btn of root.querySelectorAll('[data-tile]')){
  const j=+btn.dataset.tile;
  const line=i===j?'launcher':row===Math.floor(j/g.W)?'rowRay':col===j%g.W?'colRay':'offRay';
  btn.classList.remove('cue');btn.classList.add(line);
  btn.setAttribute('aria-label',({launcher:'Cancelar',rowRay:'Disparar en fila',colRay:'Disparar en columna',offRay:'Cancelar'})[line]);
 }
 on('#rowShot',e=>shoot('dynH',!e.detail));on('#colShot',e=>shoot('dynV',!e.detail));
 if(keyboard)Q('#rowShot').focus({preventScroll:true});
 tone(523,.16,.045);live('Elige fila o columna. Toca otra vez el cohete para cancelar.');
 const tip=()=>{if(sight?.g===g&&sight.i===i)Q(g.L.aimLesson||g.cells[i].p==='dynV'?'#colShot':'#rowShot')?.classList.add('beamHint')};
 if(g.L.aimLesson)tip();else hintTimer=setTimeout(tip,6400);
}
function aimCell(j,keyboard){
 const {g,i}=sight;
 if(i!==j&&Math.floor(i/g.W)===Math.floor(j/g.W))return shoot('dynH',keyboard);
 if(i!==j&&i%g.W===j%g.W)return shoot('dynV',keyboard);
 cancelAim(keyboard);
}
function shoot(axis,keyboard){
 if(!sight||busy||dialog.open)return;
 const {g,i}=sight;
 if(game!==g||!canAim(g,i))return cancelAim();
 g.cells[i].p=axis;
 cancelAim();hit(i,keyboard,true);
}

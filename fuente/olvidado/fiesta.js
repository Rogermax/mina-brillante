// Cada jugada que sobra sale del marcador como un cohete y revienta gemas.
// Es solo dibujo: la galería ya está ganada y guardada. Un toque la salta.
night('fiesta','Fin de fiesta','Al ganar, cada jugada que te sobra sale disparada como un cohete.',()=>previewParty());
function previewParty(){
 const g=ORE.create(chapters[3],1);
 Object.assign(S,{done:3,stone:6,coins:8,tier:1});g.index=3;
 S.active=MINA.snapshot(g);
}
async function party(g){
 const from=Q('#turns');
 if(!mejora('fiesta')||!from||g.moves<1||g.L.lab||g.L.daily)return;
 const spare=g.moves,shots=Math.min(8,spare);
 hint(spare===1?'¡Te ha sobrado una jugada!':'¡Te han sobrado '+spare+' jugadas!');
 if(!motion()){await sleep(900);return}
 let skip=false;
 const stop=()=>{skip=true};
 document.addEventListener('pointerdown',stop,{once:true});
 const alive=()=>[...document.querySelectorAll('#board .gem,#board .loaded')].filter(el=>el.style.visibility!=='hidden'&&!el.dataset.gone);
 const landings=[];
 for(let k=0;k<shots&&!skip;k++){
  const targets=alive(),target=targets[Math.floor(Math.random()*targets.length)];
  if(!target)break;
  target.dataset.gone=1;
  from.textContent=Math.max(0,spare-Math.ceil((k+1)*spare/shots));
  tone(420+k*70,.24,.075,0,'triangle',900+k*110);
  landings.push(flyRocket(from,target.parentElement).then(()=>burstGem(target,k)));
  await sleep(shots>5?120:170);
 }
 await Promise.all(landings);
 document.removeEventListener('pointerdown',stop);
 if(!skip)await sleep(320);
}
async function flyRocket(from,to){
 const a=from.getBoundingClientRect(),b=to.getBoundingClientRect(),size=b.width*.8;
 const x=a.left+a.width/2-size/2,y=a.top+a.height/2-size/2,dx=b.left+b.width*.1-x,dy=b.top+b.height*.1-y;
 const el=document.createElement('span');el.className='flight';el.innerHTML=icon('beamRocket');
 Object.assign(el.style,{left:x+'px',top:y+'px',width:size+'px',height:size+'px',rotate:(Math.atan2(dy,dx)*180/Math.PI+90)+'deg'});
 Object.assign(el.firstElementChild.style,{width:'100%',height:'100%'});
 document.body.append(el);
 await el.animate([{translate:'0px 0px',scale:.5},{translate:dx+'px '+dy+'px',scale:1}],{duration:330,easing:'cubic-bezier(.5,0,.9,.6)'}).finished.catch(()=>{});
 el.remove();
}
function burstGem(gem,k){
 const cell=gem.parentElement,color=shine[k%shine.length];
 flare(cell,color,1.7);sparks(cell,[color,'#fff6db','#ffd479'],20,1.35);
 tone(660+k*82,.3,.07);tone(150,.16,.07,0,'triangle',60);
 gem.animate([{transform:'scale(1)',filter:'brightness(2)'},{transform:'scale(1.3)',filter:'brightness(2.4)',offset:.3},{transform:'scale(.1)',opacity:0}],{duration:230,fill:'forwards'});
}

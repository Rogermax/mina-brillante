// Cada postal se descubre por el avance real del valle. Una partida que
// ya pasó por esos lugares puede abrir el álbum sin repetir la campaña.
const mailStops=[3,8,11,18,25,52];
const habitats=['La roca del río','La arboleda','El observatorio','El aserradero',
 'El viaducto','El cráter lunar','El embarcadero','La Aurora'];
const albumPreviews=['hallazgo','luz'];
function book(){
 if(S.album)return S.album;
 // Antes del álbum, las postales de rescate salían por orden.
 const old=Math.min(views.length,S.prints||0);
 return {pages:Array.from({length:old},(_,i)=>i),spent:0,drafts:{}};
}
const keepBook=()=>S.album??=book();
function lightsLeft(){
 const b=book();
 return b.pages.length-b.spent+(b.spark?1:0);
}
function discovered(id){
 if(id<0||id>=views.length)return false;
 if(book().pages.includes(id))return true;
 if(id<mailStops.length)return S.done>=mailStops[id];
 const n=S.lake;
 return !!n&&n.built*4+n.step>=(id===6?4:48);
}
function availablePhotos(){
 return views.map((_,i)=>i).filter(discovered);
}
function collectPhoto(id){
 const b=keepBook();
 delete b.drafts[id];
 if(b.pages.includes(id))return false;
 b.pages.push(id);return true;
}
function bookButton(){
 const fresh=canHide()||availablePhotos().some(i=>!book().pages.includes(i));
 return `<button type="button" class="journal ${fresh?'fresh':''}" id="journal" aria-label="Mi álbum${fresh?', hay un reto disponible':''}">
  ${icon('fieldBook')} Álbum</button>`;
}
function offerPhoto(id){
 if(!discovered(id)||book().pages.includes(id))return inviteHide();
 const next=Q('#continue').onclick;
 Q('#valley')?.remove();
 Q('#continue').insertAdjacentHTML('afterend',`<button class="found" id="found">
   ${picture(id)}
   <span><b>Montar postal</b><span>+2 jugadas de reserva</span></span>
   ${icon('glowBug')}
  </button>`);
 on('#found',()=>startPage(id,next));
}
function albumHome(){
 const b=book(),n=b.pages.length,count=lightsLeft();
 const prints=views.map((title,id)=>{
  const open=discovered(id),done=b.pages.includes(id);
  const label=id<6?'Galería '+mailStops[id]:id===6?'El muelle':'La Aurora';
  return `<button class="pageStamp ${done?'stamped':''}" data-postal="${id}"
   ${open?'':'disabled'} aria-label="${open?title+(done?', ver postal':', montar postal'):'Se abre en '+label}">
    ${open?picture(id):icon('albumLock')}
    ${done?'<i aria-hidden="true">✓</i>':''}
    <span class="caption">${open?title:label}</span>
   </button>`;
 }).join('');
 const left=(b.nextHide||0)-routeWins();
 const text=!b.spark&&left>0?'El escondite vuelve en '+one(left,'victoria')+'.':
  availablePhotos().length>n?'Monta una postal y gana 2 jugadas de reserva.':
  n===views.length?'¡Colección completa! Toca una postal para verla.':'Sigue jugando para encontrar más postales.';
 resize.disconnect();
 show('album',`${header('Mi álbum','Volver al valle')}
  <section class="collection">
   <h1>Postales del valle</h1>
   <div class="summary"><span>${n} de ${views.length}</span><span>${icon('glowBug')}${one(count,'luciérnaga')}</span></div>
   <div class="pages">${prints}</div>
   ${canHide()?mainButton('hideGame',icon('glowBug')+(b.hide?'Seguir el escondite':'Ganar una luciérnaga')):`<p>${text}</p>`}
  </section>`);
 on('#back',home);on('#hideGame',()=>startHide());
 for(const el of root.querySelectorAll('[data-postal]'))el.onclick=()=>{
  const id=+el.dataset.postal;
  if(b.pages.includes(id))displayPhoto(id);
  else startPage(id);
 };
 live('Mi álbum. '+n+' postales completas. '+(canHide()?'Puedes ganar una luciérnaga.':text));
}
function startPage(id,next){
 if(!discovered(id)||busy||mosaic||game)return;
 const b=keepBook();
 if(b.open===id&&b.advance&&!next)next=home;
 if(next)b.advance=true;else delete b.advance;
 const draft=b.drafts[id]??=newPostcard(id,id<2?0:id<6?1:2);
 b.open=id;writeSave();
 mountPhoto(draft,{
  heading:next?'Nueva postal':'Mi álbum',backLabel:next?'Volver al valle':'Volver al álbum',
  back:()=>{delete b.open;delete b.advance;writeSave();if(next)home();else albumHome()},
  change:won=>{
   if(!won){writeSave();return}
   delete b.open;delete b.advance;
   const fresh=collectPhoto(id);
   writeSave();
   if(!fresh)return {message:'Has vuelto a montarla.',action:'Volver al álbum',next:albumHome,
    other:'Montar otra vez',alt:()=>startPage(id)};
   return {message:'Ganas una luciérnaga. Si te quedas sin jugadas en un nivel nuevo, te dará dos más.',
    action:next?'Seguir jugando':'Ver el álbum',next:next||albumHome};
  }
 });
}
function displayPhoto(id){
 const info='Puedes volver a montarla sin gastar tu reserva.';
 resize.disconnect();
 show('postcard',`${header('Mi álbum','Volver al álbum')}
 <div class="play level jigsaw framed">
  <section class="info"><h1>${views[id]}</h1>
   <div class="held">${habitats[id]}</div></section>
  <div class="grid-space"><div class="tray">
   ${picture(id,'whole')}
  </div></div>
  <section class="under">
   <p>${info}</p>
   ${mainButton('continue','Montar otra vez')}
  </section>
 </div>`);
 on('#back',albumHome);
 on('#continue',()=>startPage(id));
 fit();resize.observe(Q('.grid-space'));live(info);
}
function previewPage(){
 const bug=chapterPreview==='luz',index=bug?5:2;
 for(let i=0;i<index;i++){
  const [stone,coins]=chapters[i].loot;
  S.stone+=stone;S.coins+=coins;
 }
 S.done=index;
 if(bug)collectPhoto(0);
 const trial=ORE.create(chapters[index],0);
 trial.index=index;
 if(bug){
  // Con dos rocas por romper, la última jugada enciende la luciérnaga.
  while(trial.goal.r>2)ORE.tap(trial,ORE.suggest(trial)[0]);
  trial.moves=1;
 }else playUntilLast(trial);
 S.active=MINA.snapshot(trial);
}
// La reserva se activa como máximo una vez antes de la ayuda habitual.
// Funciona en la galería o el encargo actual, nunca en una repetición.
function bugReady(g){
 if(lab||!lightsLeft()||g.savedByLight||g.helped||g.L.aimLesson)return false;
 return g.L.expedition?g.L.serial===lakeIndex()&&S.lake.step<4:g.index===S.done;
}
function spendLight(g){
 if(g.demo||!g.over||g.win||g.moves!==0||!bugReady(g))return false;
 const b=keepBook();
 if(b.spark)delete b.spark;else b.spent++;
 g.savedByLight=true;MINA.addMoves(g,2);
 return true;
}
async function flyLight(){
 const light=Q('.waitingBug'),target=Q('#turns');
 refreshMeter();target.textContent='0';
 hint('¡Una luciérnaga! Dos jugadas más.');
 chord([392,494,659,784,1047],.115);
 if(light&&motion()){
  const a=light.getBoundingClientRect(),b=target.getBoundingClientRect();
  const dx=b.left-a.left+(b.width-a.width)/2,dy=b.top-a.top;
  light.animate([{transform:'scale(1)',opacity:1},{opacity:1,transform:`translate(${-a.left*.32}px,45px) scale(2.2) rotate(-17deg)`,offset:.49},
   {transform:`translate(${dx}px,${dy}px) scale(.8)`,opacity:0}],{duration:1060,easing:'ease-in-out',fill:'forwards'});
  await sleep(1010);
 }
 light?.remove();Q('#reserve')?.remove();sparks(target,['#ffce57','#ffffc8','#8bf5d7'],24,1.3);
 refreshMeter();await sleep(motion()?810:1400);
}

// Cada pieza se retira hacia su flecha si tiene vía libre hasta la orilla.
// El primer claro enseña la regla con una rama y un tronco.
const groves=[
 {name:'El primer tronco',size:4,logs:[[0,2,3,'E'],[3,1,2,'N']]},
 {name:'La orilla',size:4,logs:[[0,2,2,'W'],[2,1,3,'N'],[0,0,3,'E'],[3,0,3,'S']]},
 {name:'El remanso',size:5,logs:[[0,3,2,'N'],[0,2,2,'E'],[2,2,2,'E'],[4,1,3,'S'],[1,0,2,'W'],[2,4,3,'E']]},
 {name:'El cuello del río',size:5,logs:[[1,0,2,'W'],[0,0,3,'S'],[3,2,2,'N'],[0,4,2,'E'],[2,4,2,'E'],[4,2,3,'N'],[1,1,2,'E'],[3,1,2,'E']]},
 {name:'Los rápidos',size:6,logs:[[2,3,3,'W'],[0,3,3,'N'],[0,1,3,'E'],[3,1,2,'N'],[3,0,2,'E'],[5,0,2,'S'],[2,5,2,'E'],[0,0,3,'W'],[5,3,2,'S']]},
 {name:'La presa',size:6,logs:[[4,4,2,'W'],[3,4,2,'N'],[3,1,3,'W'],[1,0,3,'S'],[1,3,2,'E'],[1,4,2,'W'],[2,2,2,'E'],[3,3,2,'E'],[0,4,2,'N'],[0,2,2,'N'],[0,0,2,'N']]}
];
const bearing={E:[1,0,'derecha'],W:[-1,0,'izquierda'],S:[0,1,'abajo'],N:[0,-1,'arriba']};
let forest=null;
function blocker(b,i){
 const [x,y,n,d]=b.logs[i], [dx,dy]=bearing[d];
 let a=x+(dx>0?n:dx),c=y+(dy>0?n:dy);
 while(a>=0&&a<b.size&&c>=0&&c<b.size){
  const other=b.logs.findIndex((l,j)=>{
   if(b.taken.includes(j))return false;
   const [u,v,len,dir]=l;
   return bearing[dir][0]?v===c&&u<=a&&a<u+len:u===a&&v<=c&&c<v+len;
  });
  if(other!==-1)return other;
  a+=dx;c+=dy;
 }
 return -1;
}
function bark(n,rev){
 const w=100*n,end=w-22,mid=w/2;
 return `<svg aria-hidden="true" viewBox="0 0 ${w} 100" preserveAspectRatio="none">
 <g ${rev?'transform="translate('+w+' 0) scale(-1 1)"':''}>
 <path d="M22 9 H${end} V91 H22 Q4 85 4 50Q4 14 22 9" fill="url(#corteza)" stroke="#351c16" stroke-width="4"/>
 <path d="M23 18 H${end} M21 77 H${end}" stroke="#ffcb70" stroke-width="4" opacity=".65"/>
 <g fill="none" stroke="#572817" stroke-linecap="round" opacity=".76">
 <path d="M17 33q25 -9 63 0T${end} 30M10 62q34 -1 61 -6t${end-75} 9M24 70q32 1 43-4t${end-65} 6" stroke-width="3"/>
 <ellipse cx="46" cy="48" rx="18" ry="7" stroke-width="3"/><ellipse cx="46" cy="48" rx="9" ry="3" stroke-width="3"/>
 </g>
 <ellipse cx="${end}" cy="50" rx="18" ry="41" fill="#edb967" stroke="#552812" stroke-width="5"/>
 <ellipse cx="${end+1}" cy="50" rx="10" ry="30" fill="#ffd289" stroke="#b1743a" stroke-width="3"/>
 <ellipse cx="${end+3}" cy="50" rx="4" ry="15" fill="#b87936"/>
 <g transform="translate(${mid} 50)">
 <path d="M-31 -10H-4V-29L33 0-4 29V10H-31Z" stroke-linejoin="round" stroke="#351c13" stroke-width="12" fill="#371e14"/>
 <path d="M-31 -10H-4V-29L33 0-4 29V10H-31Z" stroke-linejoin="round" stroke="#fff1bc" stroke-width="3" fill="url(#brass)"/>
 </g></g></svg>`;
}
const timber=i=>Q('[data-log="'+i+'"]');
function logHTML([x,y,n,d],i){
 const vert=!bearing[d][0];
 return `<button type="button" class="log ${vert?'vert':''}" data-log="${i}" aria-label="Tronco ${i+1}, hacia ${bearing[d][2]}"
 style="--n:${n};grid-column:${x+1}/span ${vert?1:n};grid-row:${y+1}/span ${vert?n:1}">
 ${bark(n,d==='N'||d==='W')}</button>`;
}
function exitWood(){
 if(!forest||busy)return;
 forest=null;home();
}
function forestGuide(b){
 if(!b.index)return b.taken.length?'Ahora corta el tronco largo.':'Toca la rama que apunta arriba.';
 return 'Busca una flecha con el camino libre.';
}
function nextCut(b){
 return b.logs.findIndex((l,i)=>!b.taken.includes(i)&&blocker(b,i)===-1);
}
function woodCue(b){
 clearTimeout(hintTimer);
 const mark=()=>{if(b===forest&&!busy)timber(nextCut(b))?.classList.add('cue')};
 if(!b.index)mark();else hintTimer=setTimeout(mark,11500);
}
function enterWood(index=S.grove){
 if(!S.axe||!groves[index]||index>S.grove)return;
 const taken=index===S.grove?S.cut.slice():[];
 const b=forest={...groves[index],index,taken};
 resize.disconnect();
 show('forest',`${header('Arboleda · '+(index+1),true)}
 <div class="play level">
  <section class="info"><h1>${b.name}</h1>
   <div class="held">${tool(1,true)}<span>Hacha de Inés</span></div>
  </section>
  <div class="grid-space"><div class="tray"><div class="wood" role="group" aria-label="Troncos" style="--w:${b.size}">
   ${b.logs.map((l,i)=>taken.includes(i)?'':logHTML(l,i)).join('')}
  </div></div></div>
  <section class="under"><div id="hint"></div></section>
 </div>`);
 on('#back',exitWood);fit();resize.observe(Q('.grid-space'));
 Q('.wood').onclick=e=>{
  const btn=e.target.closest('button');
  if(btn&&!busy&&forest===b)chop(b,+btn.dataset.log);
 };
 hint(forestGuide(b));woodCue(b);
}
async function chop(b,i){
 const el=timber(i),obstacle=blocker(b,i);
 const [dx,dy]=bearing[b.logs[i][3]];
 if(obstacle!==-1){
  const other=timber(obstacle);
  tone(155,.2,.08,0,'triangle',72);hint('Otro tronco tapa el paso.');
  if(motion()){
   el.animate([{translate:'0px'},{translate:dx*10+'px '+dy*10+'px'},{translate:'0px'}],{duration:270});
   other.animate([{filter:'brightness(1.72)'},{filter:'brightness(1)'}],{duration:700});
  }
  return;
 }
 busy=true;clearTimeout(hintTimer);el.classList.remove('cue');
 b.taken.push(i);
 const last=b.taken.length===b.logs.length,fresh=b.index===S.grove;
 if(fresh){
  if(last){S.grove++;S.wood++;S.cut=[]}else S.cut=b.taken.slice();
  writeSave();
 }
 const axe=document.createElement('span');axe.className='swing';axe.innerHTML=tool(1,true);
 if(motion()){
  el.append(axe);axe.animate([{transform:'translate(13%,-65%) rotate(-85deg)',opacity:0},{transform:'translate(0,-25%) rotate(-22deg)',opacity:1,offset:.6},{opacity:0}],{duration:360,fill:'forwards'});
  await sleep(166);
 }
 sparks(el,['#ffc863','#774528','#ffeaaa','#ce8533'],27,1.2);
 thud(0);tone(235,.17,.08,.08,'triangle',125);
 if(motion()){
  const w=Q('.wood').clientWidth;
  el.animate([{translate:'0 0'},{translate:dx*w+'px '+dy*w+'px'}],{duration:398,easing:'cubic-bezier(.44,.07,.63,1)',fill:'forwards'});
 }
 await sleep(motion()?410:180);el.remove();
 if(!last){busy=false;hint(forestGuide(b));woodCue(b);return}
 chord();hint(fresh?'¡Una viga para el puente!':'¡Claro despejado!');
 await sleep(1230);busy=false;forest=null;endWood(fresh);
}
function beams(){
 return `<div class="stack" aria-label="${S.wood} vigas de ${groves.length}">
 ${groves.map((g,i)=>`<svg aria-hidden="true" class="${i<S.wood?'ready':''}"><use href="#beam"/></svg>`).join('')}</div>
 <p class="count">Puente · ${S.wood} de ${groves.length} vigas</p>`;
}
function endWood(fresh){
 const enough=S.grove===groves.length;
 const title=!fresh?'¡Buen corte!':enough?'¡Ya tienes las vigas!':S.grove===1?'¡Tu primera viga!':'¡Una viga más!';
 const next=fresh&&!enough;
 sheet(title,`${fresh?beams():'<p>Has vuelto a despejar el claro.</p>'}
 ${mainButton('continue',next?'Seguir cortando':fresh?'Ir al puente':'Volver al valle')}
 ${next?mainButton('valley','Volver al valle','quiet'):''}`,home);
 on('#continue',()=>next?enterWood():home());on('#valley',home);
}
async function cross(){
 if(S.bridge||S.wood<groves.length)return;
 S.wood-=groves.length;S.bridge=true;writeSave();busy=true;
 await reveal('.span','crossed','¡El puente está en pie!');
 busy=false;home();
}

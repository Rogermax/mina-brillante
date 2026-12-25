// Cada espejo tiene dos diagonales. El rayo avanza en el sentido de las
// agujas del reloj a partir de la derecha. Un giro cambia un solo bit.
const firstLights=[
 {size:4,from:4,dir:0,to:14,glass:[6],mask:1},
 {size:4,from:12,dir:0,to:7,glass:[13,5],mask:0},
 {size:5,from:20,dir:0,to:23,glass:[21,6,8,2,19],mask:20}
];
const rayStep=[[1,0],[0,1],[-1,0],[0,-1]];
const pointAt=(a,i)=>[i%a.size+.5,Math.floor(i/a.size)+.5];
function lightPath(a,mask){
 const {size,from,glass,to}=a;
 let i=from,d=a.dir;
 const points=[pointAt(a,i)],active=[],seen=new Set();
 for(;;){
  const [dx,dy]=rayStep[d],[x,y]=pointAt(a,i);
  if(x+dx<0||x+dx>size||y+dy<0||y+dy>size){
   points.push([x+dx*.5,y+dy*.5]);break;
  }
  i+=dy*size+dx;
  if(i===to||i===from){points.push(pointAt(a,i));break}
  const j=glass.indexOf(i);
  if(j<0)continue;
  const key=i*4+d;
  points.push(pointAt(a,i));
  if(seen.has(key))break;
  seen.add(key);active.push(j);
  d^=(mask>>j)&1?3:1;
 }
 return {points,active,lit:i===to};
}
function lightSolutions(a){
 const masks=[];
 for(let m=0;m<2**a.glass.length;m++)if(lightPath(a,m).lit)masks.push(m);
 return masks;
}
function turnsToLight(m,target){
 let n=0;
 for(let diff=m^target;diff;diff&=diff-1)n++;
 return n;
}
// Elegir la solución más cercana al estado actual. La primera diferencia
// en el rayo ya visible siempre reduce la distancia en un giro.
function bestMirror(plan,mask,solutions){
 let best=Infinity,goal;
 for(const target of solutions){
  const n=turnsToLight(mask,target);
  if(n<best){best=n;goal=target}
 }
 return lightPath(plan,mask).active.find(j=>((mask^goal)>>j)&1);
}
let optics=null;
const lightMark=i=>Q('[data-glass="'+i+'"]');
const lineCoords=points=>points.map(([x,y])=>[x*100,y*100].join(',')).join(' ');
function lightHint(){
 if(!optics||busy)return;
 const {plan,task,solutions}=optics;
 const i=bestMirror(plan,task.mask,solutions);
 if(i==null)return;
 lightMark(i).classList.add('pointHere');hint('Gira el espejo que brilla.');
}
function closeGlass(){
 if(!optics||busy)return;
 optics=null;home();
}
function drawRay(p){
 const {plan:a,task}=p,ray=lightPath(a,task.mask);
 for(const line of Q('.ray').children)line.setAttribute('points',lineCoords(ray.points));
 for(const [j,i] of a.glass.entries()){
  const m=lightMark(j),up=(task.mask>>j)&1;
  m.classList.remove('pointHere');
  m.classList.toggle('reflected',ray.active.includes(j));
  m.classList.toggle('upSlope',!!up);
  m.setAttribute('aria-label','Espejo, fila '+(1+Math.floor(i/a.size))+', columna '+(1+i%a.size)+'. Diagonal '+(up?'ascendente':'descendente')+(ray.active.includes(j)?'. Recibe luz.':'.'));
 }
 Q('.lamps').classList.toggle('litTower',ray.lit);
 clearTimeout(hintTimer);
 if(!ray.lit)hintTimer=setTimeout(lightHint,14500);
 return ray.lit;
}
function glassBoard(plan,task,step,total,win){
 const p=optics={plan,task,win,step,total,solutions:lightSolutions(plan)};
 const {from,to,size,glass}=plan;
 const cells=Array.from({length:size*size},(_,i)=>{
  const j=glass.indexOf(i);
  if(i===from)return `<div class="source" aria-label="Sol">${icon('lampSource')}</div>`;
  if(i===to)return `<div class="receiver" aria-label="Faro">${icon('lampTower')}</div>`;
  if(j<0)return '<i class="pin"></i>';
  return `<button type="button" class="optic ${(task.mask>>j)&1?'upSlope':''}" data-glass="${j}">${icon('optic')}</button>`;
 }).join('');
 const extent=size*100;
 resize.disconnect();
 show('reflect',`${header('Marina · Farera',true)}
  <div class="play level mirrorGame">
  <section class="info"><h1>Enciende el faro</h1>
   <div class="held">${total>1?'Rayo '+(step+1)+' de '+total:'Luz del lago'}</div>
  </section>
  <div class="grid-space"><div class="tray">
   <div class="lamps" role="group" aria-label="Lleva la luz del sol al faro" style="--cells:${size}">
    <svg aria-hidden="true" class="ray" viewBox="0 0 ${extent} ${extent}">
     <polyline stroke="#f88b16" stroke-width="23" opacity=".29"/>
     <polyline stroke="#ffce53" stroke-width="10"/>
     <polyline stroke="#fffde1" stroke-width="5.6"/>
    </svg>
    ${cells}
   </div>
  </div></div>
  <section class="under">
   <div id="hint"></div>${mainButton('lightHint','Pista','secondary')}
  </section></div>`);
 fit();resize.observe(Q('.grid-space'));on('#back',closeGlass);on('#lightHint',lightHint);
 for(const btn of root.querySelectorAll('[data-glass]'))btn.onclick=()=>turnGlass(p,+btn.dataset.glass);
 drawRay(p);
 if(glass.length===1){lightMark(0).classList.add('pointHere');hint('Toca el espejo para girarlo.')}
 else hint('Gira los espejos para llevar la luz al faro.');
}
async function turnGlass(p,i){
 if(optics!==p||busy)return;
 const {task,win}=p;
 task.mask^=1<<i;
 const done=drawRay(p);
 tone(493+i*36,.28,.053,0,'sine',620+i*37);
 if(!done){writeSave();hint('Sigue el rayo hasta el faro.');return}
 busy=true;
 // Guardar el avance antes de animar. Al recargar nunca se repite el pago.
 const next=win();writeSave();
 Q('#lightHint').disabled=true;
 await sleep(220);
 const el=Q('.receiver');sparks(el,['#ffe0a6','#f5ffff','#ffd474'],36,1.2);
 chord([392,493,587,784,987],.13);hint('¡Faro encendido!');
 await sleep(1000);busy=false;
 const more=p.step+1<p.total;
 outcome({won:true,title:'¡Faro encendido!',art:icon('lampTower'),
  text:more?'Llevas '+(p.step+1)+' de '+p.total+' rayos.':'La luz ha llegado hasta el faro.',
  action:more?'Siguiente rayo':'Seguir el viaje',go:()=>{optics=null;next()}});
}

// Señales de la goleta. Primero se traza una ruta desde un borde libre.
// Después se añaden espejos fuera del haz. Solo se ofrecen señales que
// aun con los atajos requieren al menos tres giros desde la salida.
function signalChart(serial){
 const rand=routeDice(serial+7817),size=5;
 const pathLength=3+rand(Math.min(4,1+Math.floor((serial-42)/12)));
 for(let pass=0;pass<72;pass++){
  let dir=rand(4);
  const x=rand(size),from=[5*x,x,5*x+4,20+x][dir];
  const a={size,from,dir,glass:[],to:-1,mask:0};
  const touched=new Set([from]);
  let start=from,flips=0;
  for(let turn=0;turn<=pathLength;turn++){
   const [dx,dy]=rayStep[dir],line=[];
   let [u,v]=pointAt(a,start);
   while(u+dx>=0&&u+dx<size&&v+dy>=0&&v+dy<size){
    u+=dx;v+=dy;
    const i=Math.floor(v)*size+Math.floor(u);
    if(touched.has(i))break;
    line.push(i);
   }
   if(!line.length)break;
   if(turn===pathLength){
    a.to=line.at(-1);line.forEach(i=>touched.add(i));break;
   }
   const k=rand(line.length);
   line.slice(0,k+1).forEach(i=>touched.add(i));
   start=line[k];a.glass.push(start);
   const options=[1,3].filter(mask=>{
    const [x,y]=pointAt(a,start),[mx,my]=rayStep[dir^mask];
    return x+mx>0&&x+mx<size&&y+my>0&&y+my<size&&!touched.has(start+mx+my*size);
   });
   if(!options.length)break;
   const rotate=options[rand(options.length)];
   if(rotate===3)flips|=1<<turn;
   dir^=rotate;
  }
  if(a.to<0)continue;
  const pool=Array.from({length:25},(_,j)=>j).filter(j=>!touched.has(j));
  const other=Math.min(8-pathLength,1+rand(3));
  for(let i=0;i<other&&pool.length;i++)a.glass.push(pool.splice(rand(pool.length),1)[0]);
  a.mask=(flips^((1<<pathLength)-1))|(rand(1<<other)<<pathLength);
  const solutions=lightSolutions(a);
  if(solutions.length&&solutions.every(m=>turnsToLight(m,a.mask)>=3))return a;
 }
 return {...firstLights.at(-1)};
}
function sailSignal(serial){
 const n=S.lake;
 if(!n.signal){
  const plan=signalChart(serial);
  n.signal={plan,mask:plan.mask};writeSave();
 }
 glassBoard(n.signal.plan,n.signal,0,1,()=>{
  delete n.signal;n.step++;return home;
 });
}

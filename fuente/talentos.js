// Motor de progresión. No depende del DOM. Los identificadores son parte de la partida.
const Talents=(()=>{
 const schools=[
  {id:'prisma',name:'Prisma',color:'#6ceac7',icon:'em-prisma',focus:'Recoge más gemas',start:'Cada ocho gemas de objetivo, una cuenta doble.',
   small:[
    ['rubies','Rubí','s-g0','Por cada 25 rubíes de objetivo, suma uno más.'],
    ['azules','Zafiro','s-g1','Por cada 25 zafiros de objetivo, suma uno más.'],
    ['verdes','Esmeralda','s-g2','Por cada 25 esmeraldas de objetivo, suma una más.'],
    ['ambar','Topacio','s-g3','Por cada 25 topacios de objetivo, suma uno más.'],
    ['violeta','Amatista','s-g4','Por cada 25 amatistas de objetivo, suma una más.'],
    ['caida','Veta rica','s-cry','Aumenta en un punto porcentual la probabilidad de que caiga un color de objetivo.']
   ],
   crowns:[
    ['espejo','Espejo del lago','s-g1','Las gemas del primer grupo de la partida cuentan doble.'],
    ['racimo','Racimo','s-g0','Los grupos de seis o más suman una gema adicional de su color.'],
    ['arcoiris','Iris','s-g4','Las estrellas recogen un 50 % más de gemas de objetivo.'],
    ['reguero','Reguero','s-g2','Una de cada tres gemas recogidas por herramientas cuenta doble.'],
    ['pulso','Pulso de luz','s-g3','Los grupos de dos o tres suman una gema más si es un color de objetivo.'],
    ['pureza','Pureza','s-star','Cada cuatro gemas de objetivo, suma una más. Se acumula con Prisma.']
   ]},
  {id:'cantera',name:'Cantera',color:'#ff9c79',icon:'em-cantera',focus:'Rompe roca y hielo',start:'Cada grupo de cuatro o más hace un punto de daño adicional a la roca común.',
   small:[
    ['jefe','Cincel','s-boss','Acumula un 5 % de daño adicional contra jefes.'],
    ['piedra','Pedernal','s-r2','Acumula un 7 % de daño adicional contra rocas.'],
    ['hielo','Escarcha','s-ice','Acumula un 8 % de daño adicional contra hielo.'],
    ['golpe','Impacto','s-pico','Los grupos acumulan un 4 % de daño adicional contra rocas y jefes.'],
    ['fosil','Fósil','s-r3','Gana 8 puntos de marcador por cada golpe de daño a una roca o jefe.'],
    ['obsidiana','Obsidiana','s-lava','Gana 15 puntos de marcador por cada casilla de lava, hielo o cadena eliminada.']
   ],
   crowns:[
    ['acero','Acero templado','s-pico','El pico quita dos puntos de resistencia más en su golpe central.'],
    ['deshielo','Deshielo','s-ice','El hielo pierde un punto más por golpe.'],
    ['guardia','Guardia','s-boss','Los guardianes atacan cada cuatro jugadas en vez de tres.'],
    ['dique','Dique','s-lava','La lava solo puede extenderse en las jugadas pares.'],
    ['seismo','Fractura','s-r3','Los grupos de cinco o más quitan un punto más a las rocas y los jefes.'],
    ['titan','Titán','s-boss','Tus golpes contra jefes hacen un 50 % más de daño.']
   ]},
  {id:'forja',name:'Forja',color:'#f9c36b',icon:'em-forja',focus:'Combina poderes',start:'Cada poder activado contra un jefe le quita un punto más.',
   small:[
    ['chispa','Chispa','s-dynH','Gana 15 puntos de marcador al crear un poder.'],
    ['mechas','Mecha','s-dynV','El cohete acumula un 8 % de daño adicional contra rocas y jefes.'],
    ['honda','Onda','s-bomb','Las bombas acumulan un 8 % de daño adicional contra rocas y jefes.'],
    ['destello','Destello','s-star','Las estrellas acumulan un 7 % de daño adicional contra rocas y jefes.'],
    ['dupla','Dúo','s-sello','Gana 30 puntos de marcador por poder vecino que se combine.'],
    ['residuo','Ceniza','s-cry','Los poderes acumulan un 3 % de gemas extra en los objetivos.']
   ],
   crowns:[
    ['taller','Taller','s-dynH','Empieza los niveles de la mina con un cohete adicional.'],
    ['radio','Gran onda','s-bomb','Las bombas alcanzan también las casillas a tres pasos del centro.'],
    ['cruz','Cruce','s-dynV','El cohete también alcanza las dos casillas contiguas del otro eje.'],
    ['cometa','Cometa','s-star','Al combinar dos poderes, recoge un 50 % más de gemas de objetivo.'],
    ['yunque','Yunque','s-bomb','Bombas con 6 gemas y estrellas con 8. Si ya tienes ambas ventajas de almas, ganas un movimiento.'],
    ['fusion','Fusión','s-star','Cohetes con 4 gemas y una bomba al empezar niveles difíciles. Si ya creas cohetes con 4, recibes uno al empezar.']
   ]},
  {id:'tiempo',name:'Tiempo',color:'#83ceff',icon:'em-tiempo',focus:'Gana jugadas',start:'Empiezas cada nivel con un movimiento más.',
   small:[
    ['pausa','Respiro','s-boot','Recarga un 1 % de movimiento por jugada.'],
    ['ritmo','Ritmo','s-cart','Recarga un 4 % de movimiento al tocar un grupo de cinco o más.'],
    ['soplo','Soplo','s-dynH','Recarga un 3 % de movimiento al tocar un poder.'],
    ['relevo','Relevo','s-bomb','Recarga un 6 % de movimiento al combinar poderes.'],
    ['ahorro','Ahorro','s-trofeo','Gana 10 puntos de marcador por movimiento que te sobre al ganar.'],
    ['pasos','Último tramo','s-boot','Recarga un 3 % de movimiento cuando te queden tres o menos al jugar.']
   ],
   crowns:[
    ['margen','Margen','s-boot','Empiezas con un movimiento más en niveles normales.'],
    ['aire','Aire','s-lamp','La primera vez que agotes tus movimientos, recuperas uno.'],
    ['rescate','Rescate','s-brain','Al ganar movimientos con un ejercicio, consigues dos más en la mina.'],
    ['instante','Instante','s-star','La primera combinación de poderes te devuelve la jugada.'],
    ['tenacidad','Tenacidad','s-boss','Dos movimientos extra contra los jefes.'],
    ['eterno','Reloj de arena','s-cal','Recupera un movimiento cada ocho jugadas.']
   ]},
  {id:'fortuna',name:'Fortuna',color:'#ffda7c',icon:'em-fortuna',focus:'Consigue tesoros',start:'Gana un 20 % más de monedas de nivel en la mina.',
   small:[
    ['veta','Veta','s-coin','Aumenta un 3 % las monedas de nivel.'],
    ['sobrante','Reserva','s-cart','Aumenta un 5 % las monedas por movimientos sobrantes.'],
    ['pleno','Pleno','s-st','Dos monedas más por ganar con tres estrellas.'],
    ['botin','Botín','s-boss','Cinco monedas más por derrotar a un jefe.'],
    ['retorno','Retorno','s-chest','Dos monedas extra al repetir con éxito un nivel ya superado.'],
    ['brillo','Brillo','s-trofeo','Aumenta un 2 % la puntuación final en la mina.']
   ],
   crowns:[
    ['lingote','Lingote','s-n','Gana 15 monedas adicionales si has bajado pepitas en el nivel.'],
    ['canje','Trueque','s-coin','Un 20 % de descuento al comprar movimientos en la mina.'],
    ['bolsa','Alforja','s-guante','Un guante gratis por nivel de la mina.'],
    ['troquel','Troquel','s-pico','Un pico gratis por nivel de la mina.'],
    ['corona','Corona','s-trofeo','Cada nuevo trofeo de oro da también 40 monedas.'],
    ['magnetita','Magnetita','s-iman','Un imán gratis por nivel de la mina.']
   ]},
  {id:'ingenio',name:'Ingenio',color:'#d9a8ff',icon:'em-ingenio',focus:'Mejora los premios mentales',start:'Gana cinco monedas cada vez que superas un juego mental.',
   small:[
    ['memoria','Memoria','s-g2','Dos monedas más por superar Parejas o Semillero.'],
    ['calculo','Cálculo','s-coin','Dos monedas más por superar Suma exacta o El mercado.'],
    ['mapas','Orientación','s-cart','Dos monedas más por superar La vagoneta o Series.'],
    ['vista','Atención','s-lamp','Dos monedas más por superar Vistazo o Tinta.'],
    ['mente','Deducción','s-brain','Dos monedas más por superar Lógica o Balanza.'],
    ['letras','Cultura','s-cal','Dos monedas más por superar Palabras o Reloj y rebajas.']
   ],
   crowns:[
    ['claridad','Claridad','s-brain','Un punto de esfuerzo adicional si aciertas todas las rondas.'],
    ['viaje','Viaje','s-cart','Gana también una bomba por cada expedición de tres juegos distintos.'],
    ['balsamo','Alivio','s-heart','Cuando ganas una vida con un ejercicio, recuperas dos si te faltan.'],
    ['farol','Luz del farol','s-lamp','Gana 15 monedas extra cada vez que enciendes un farol.'],
    ['prodigio','Prodigio','s-star','Al completar una expedición ganas también una estrella.'],
    ['biblioteca','Biblioteca','s-chest','Un punto de esfuerzo adicional por juego mental superado.']
   ]}
 ];
 const nodes=[],byId=new Map(),edges=[];
 function node(id,b,x,y,kind,cost,data,ring=-1){
  const [effect,name,icon,desc]=data;
  const n={id,b,kind,effect,name,icon,desc,ring,cost,x:Math.round(x),y:Math.round(y),near:[]};
  nodes.push(n);byId.set(id,n);return n;
 }
 function link(a,b){
  if(a.near.includes(b.id))return;
  a.near.push(b.id);b.near.push(a.id);edges.push([a,b]);
 }
 const core=node('raiz',-1,0,0,'root',0,['raiz','Mina Brillante','em-raiz','Elige una de las seis ramas. Siempre puedes volver al centro.']);
 const groups=[];
 const flowers=[[320,0],[612,0],[880,-170],[880,170],[1170,-240],[1170,240]];
 const gates=[];
 for(const [b,s] of schools.entries()){
  const a=b*Math.PI/3-Math.PI/2;
  const point=(r,y=0)=>[Math.cos(a)*r-Math.sin(a)*y,Math.sin(a)*r+Math.cos(a)*y];
  const gate=node(s.id,b,...point(110),'gate',2,[s.id,s.name,s.icon,s.start]);
  link(core,gate);gates.push(gate);
  const garden=[];
  for(const [ring,[radius,side]] of flowers.entries()){
   const [x,y]=point(radius,side),keys=s.crowns[ring];
   const crown=node(keys[0],b,x,y,'crown',ring<2?4:6,keys,ring);
   const band=[];
   for(let j=0;j<10;j++){
    const t=a+Math.PI+j*Math.PI/5;
    const stat=s.small[(ring+j)%6];
    const n=node(s.id+'-'+ring+'-'+j,b,x+112*Math.cos(t),y+112*Math.sin(t),'small',ring<2?1:ring<4?2:3,stat,ring);
    if(j)link(n,band[j-1]);
    if(j===3||j===7)link(n,crown);
    band.push(n);
   }
   link(band[0],band[9]);garden.push({crown,band});
  }
  link(gate,garden[0].band[0]);
  const join=(r,j,r2,k)=>link(garden[r].band[j],garden[r2].band[k]);
  join(0,5,1,0);join(1,4,2,9);join(1,6,3,1);
  join(2,5,4,0);join(3,5,5,0);
  join(2,7,3,3);join(4,7,5,3);
  groups.push(garden);
 }
 for(let b=0;b<6;b++){
  const right=groups[b],left=groups[(b+1)%6];
  link(right[0].band[7],left[0].band[3]);
  link(right[1].band[7],left[1].band[3]);
  link(right[3].band[7],left[2].band[3]);
  link(right[5].band[7],left[4].band[3]);
 }
 // Los antiguos rangos son estrellas del mismo mapa. Cada nivel conserva
 // el precio que se pagó y puede recuperarse como cualquier otro talento.
 const lanes=[
  [
   ['guante','Guante','s-guante',[2,6,10],'Añade un guante gratis por nivel para intercambiar dos piezas vecinas.'],
   ['iman','Imán','s-iman',[8,14],'Añade un imán por nivel para teñir las gemas de alrededor.']
  ],[
   ['pico','Pico','s-pico',[4,7,11],'Añade un pico gratis por nivel. Rompe una pieza o golpea una roca.'],
   ['cinturon','Cinturón','s-belt',[18],'Al terminar el nivel guardas una herramienta sobrante de cada tipo.']
  ],[
   ['rumbo','Puntería','s-dynV',[3],'Con Ajustar poderes puedes orientar los cohetes en fila o columna, incluso los que ya tienes.'],
   ['molde','Elección','s-bomb',[5],'Con Ajustar poderes puedes crear un cohete en lugar de una bomba, o elegir un poder menor.'],
   ['mecha','Mecha corta','s-dynH',[8],'Empiezas cada nivel con un cohete adicional.'],
   ['racha','Racha','s-st',[10],'Recibes un cohete a partir de dos victorias seguidas.'],
   ['estrella','Estrella fugaz','s-star',[16],'Empiezas los niveles difíciles con una estrella cuando la hayas desbloqueado.']
  ],[
   ['botas','Botas','s-boot',[2,9],'Añade un movimiento al principio de cada nivel.'],
   ['vida','Corazón','s-heart',[2,8],'Aumenta en una vida tu capacidad máxima.']
  ],[
   ['oro','Bolsa de oro','s-coin',[3,7],'Suma un 25 % a las monedas por nivel.'],
   ['cofre','Cofre grande','s-chest',[7],'Duplica las ayudas y monedas del cofre diario.']
  ],[
   ['sabio','Mente sabia','s-brain',[6,10],'Cada ejercicio superado te da un punto de esfuerzo más.']
  ]
 ];
 const extras=[],legacy=new Map();
 lanes.forEach((lane,b)=>{
  const angle=(b-1)*Math.PI/3,branch=[];
  let prev=gates[b];
  for(const [effect,name,icon,costs,desc] of lane)costs.forEach((price,j)=>{
   const key=effect+(j+1),radius=[172,256,354,444,534][branch.length];
   const id=['rumbo','molde'].includes(effect)?effect:'mina-'+key;
   const title=name+(costs.length>1?' '+(j+1):'');
   const step=node(id,b,radius*Math.cos(angle),radius*Math.sin(angle),'skill',price,[effect,title,icon,desc]);
   if(id!==effect){legacy.set(key,id);if(!j)legacy.set(effect,id)}
   link(prev,step);prev=step;branch.push(step);
  });
  extras.push(branch);
 });
 function migrate(s){
  const ids=new Set((Array.isArray(s.talents)?s.talents:[]).filter(id=>id!=='raiz'&&byId.has(id)));
  if(Array.isArray(s.tree))for(const old of s.tree)if(legacy.has(old))ids.add(legacy.get(old));
  s.talents=[...ids];
  delete s.tree;
 }
 // Un punto ya aprendido sirve de origen. Se minimiza el coste, no la distancia gráfica.
 function paths(owned){
  const dist=new Map(),prev=new Map(),q=[];
  for(const id of ['raiz',...owned])if(byId.has(id)){dist.set(id,0);q.push(id)}
  while(q.length){
   const id=q.shift();
   for(const to of byId.get(id).near){
    const d=dist.get(id)+byId.get(to).cost;
    if(d<(dist.get(to)??Infinity)){dist.set(to,d);prev.set(to,id);q.push(to)}
   }
  }
  return target=>{
   const list=[];
   for(let id=target;prev.has(id);id=prev.get(id))list.unshift(byId.get(id));
   return {list,cost:dist.get(target)};
  };
 }
 const invested=ids=>[...new Set(ids)].reduce((sum,id)=>sum+(byId.get(id)?.cost||0),0);
 function levels(ids){
  const out={};
  for(const id of new Set(ids)){
   const n=byId.get(id);
   if(n&&n!==core)out[n.effect]=(out[n.effect]||0)+1;
  }
  return out;
 }
 function learn(s,to){
  if(!byId.has(to)||to==='raiz')return false;
  const {cost,list}=paths(s.talents)(to);
  if(!list.length||cost>s.pe)return false;
  s.pe-=cost;
  s.talents.push(...list.map(n=>n.id));
  return true;
 }
 // Buscar en una copia para que abrir, cancelar o volver a la propuesta
 // nunca consuma PE. Cada paso ha de conectar con un talento ya aprendido.
 const battleRoute=['forja','tiempo','mina-botas1','cantera','prisma','taller','titan','tenacidad','fusion','yunque','seismo','eterno','instante','rescate','pureza','magnetita','margen','mina-botas2','rumbo','molde','espejo','cruz'];
 function propose(s,goal){
  const owned=new Set(s.talents),steps=[];
  const need=goal-invested(s.talents);
  let cost=0;
  while(cost<need&&cost<s.pe){
   const route=paths(owned);
   const usable=n=>n&&n!==core&&!owned.has(n.id)&&n.cost<=s.pe-cost;
   const node=battleRoute.map(id=>route(id).list[0]).find(usable)||
    nodes.find(n=>usable(n)&&n.near.some(id=>id==='raiz'||owned.has(id)));
   if(!node)break;
   cost+=node.cost;steps.push(node);owned.add(node.id);
  }
  return {steps,cost};
 }
 function applyPlan(s,plan){
  if(!plan.steps.length||plan.cost>s.pe)return false;
  const copy={pe:s.pe,talents:[...s.talents]};
  for(const node of plan.steps)if(!learn(copy,node.id))return false;
  if(s.pe-copy.pe!==plan.cost)return false;
  s.pe=copy.pe;s.talents=copy.talents;
  if(s.aim&&s.talents.includes(s.aim))delete s.aim;
  return true;
 }
 function refund(s,n){
  const removed=s.talents.splice(Math.max(0,s.talents.length-n));
  const recovered=removed.reduce((sum,id)=>sum+byId.get(id).cost,0);
  s.pe+=recovered;
  return recovered;
 }
 // La ventaja crece con la distancia recorrida y la inversión permanente.
 // Al volver de otra profundidad, la ventaja también ayuda a abrir camino.
 function echo(s,k,depth){
  if(typeof k!=='number'||k>s.lvl)return 1;
  if(k===s.lvl&&depth<s.rb&&s.returnAt?.[depth]===k)return 2;
  if(k===s.lvl)return Math.min(1.9,1+.35*Math.max(0,(s.rb||0)-depth));
  const gap=s.lvl-k-1+Math.max(0,(s.rb||0)-depth)*30;
  const age=Math.min(40,gap)*(1+Math.min(1,Math.sqrt((s.peTotal||0)/220)));
  return Math.min(3.6,Math.pow(1.026,age));
 }
 function campaign(s,k,depth,L,base){
  const a=levels(s.talents),e=echo(s,k,depth);
  const ini=base.ini.slice();
  if(a.taller)ini.push('dyn');
  if(a.fusion&&['H','M'].includes(L.cls))ini.push('bomb');
  if(e>=1.75)ini.push('bomb');
  if(e>=2.6)ini.push('star');
  if(a.fusion&&base.pow[0]===4)ini.push('dyn');
  const extra=base.extra+(a.yunque&&base.pow[2]===8?1:0)+(a.tiempo||0)+(a.margen&&L.cls==='N'?1:0)+(a.tenacidad&&L.bossHp?2:0)+Math.floor((e-1)*1.6);
  const pow=[a.fusion?4:base.pow[0],a.yunque?6:base.pow[1],a.yunque?8:base.pow[2]];
  const guardian=L.bossHp?(Math.max(0,Math.floor(k/10)-1)+depth)%3:0;
  return {...base,guardian,extra,pow,ini,bias:base.bias+.01*(a.caida||0),talents:a,echo:e};
 }
 function mental(a,id,perfect,trip,lit){
  const pair={mem:'memoria',parejas:'memoria',cambio:'calculo',calc:'calculo',ruta:'mapas',serie:'mapas',vel:'vista',tinta:'vista',logica:'mente',balanza:'mente',pal:'letras',reloj:'letras'};
  return {coins:5*(a.ingenio||0)+2*(a[pair[id]]||0)+(lit&&a.farol?15:0),
   pe:(perfect&&a.claridad?1:0)+(a.biblioteca||0),bomb:!!(trip&&a.viaje),star:!!(trip&&a.prodigio)};
 }
 function earnings(a,base,rush,L,stars,replay,firstGold){
  const fixed=(stars===3?2*(a.pleno||0):0)+(L.bossHp?5*(a.botin||0):0)+(replay?2*(a.retorno||0):0)
    +(L.goals.gold&&a.lingote?15:0)+(firstGold&&a.corona?40:0);
  return {base:Math.round(base*(1+.2*(a.fortuna||0)+.03*(a.veta||0)))+fixed,
   rush:Math.round(rush*(1+.05*(a.sobrante||0)))};
 }
 return {schools,nodes,edges,byId,groups,gates,extras,migrate,core,paths,levels,invested,learn,propose,applyPlan,refund,echo,campaign,mental,earnings};
})();
if(typeof module!=='undefined')module.exports=Talents;

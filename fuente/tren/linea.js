// El saldo, las cargas del tren y la partida pertenecen al mismo guardado de campaña.
const Rail=(()=>{
 const zones=[
  {name:'Taller del valle',small:'Taller',cargo:'La locomotora',gift:'Un movimiento más en cada nivel de la campaña.',icon:'s-boot',
   tale:'La vieja locomotora lleva años parada. Al colocar el farol, el tren volverá a cruzar el río.',
   after:'El eco de la caldera vuelve a oírse en el valle. Al caer la tarde, el farol se refleja en el río bajo el puente.',
   pieces:[
    ['Las ruedas','Un juego de ruedas de acero para sacar la máquina del taller.',1,0,30],
    ['La caldera','La cámara de cobre convierte el agua del molino en vapor.',1,0,40],
    ['La cabina','Una palanca junto a la ventana permite invertir la marcha.',2,1,65],
    ['El farol','La lente de la cúpula iluminará el primer viaje nocturno.',2,1,80]
   ]},
  {name:'Cañón de Cobre',small:'Cañón',cargo:'La vagoneta',gift:'Diez monedas más por cada victoria de la campaña.',icon:'s-coin',
   tale:'El puente de piedra sigue en pie. En la otra orilla, la fundición espera su primera carga de mineral.',
   after:'El primer cargamento ha llegado a la otra orilla. Con el cobre del cañón han forjado una campana para el taller.',
   pieces:[
    ['Ejes reforzados','Soportan el peso del mineral en las curvas del cañón.',2,0,75],
    ['Tolva de hierro','Una caja de planchas remachadas para el cobre de la cantera.',3,1,100],
    ['Freno de montaña','Las zapatas de madera permiten bajar la pendiente sin embalarse.',3,1,115],
    ['Carga de cobre','Lleva las primeras piedras de cobre a la fundición.',4,1,145]
   ]},
  {name:'Lago de Cristal',small:'Lago',cargo:'La cisterna',gift:'Un punto de esfuerzo adicional por cada ejercicio de Mente superado.',icon:'s-brain',
   tale:'La corriente del lago mueve una vieja estación de bombeo. Sus cristales iluminan las galerías más profundas.',
   after:'Los cristales iluminan la estación de bombeo. La cisterna lleva agua del lago a las terrazas de la montaña.',
   pieces:[
    ['El bastidor','Una plataforma de hierro para transportar el agua del lago.',4,1,135],
    ['Depósito de cristal','Monta el gran depósito con sus aros de bronce.',4,1,145],
    ['Bomba de agua','Un sistema de válvulas aprovecha la corriente subterránea.',4,1,155],
    ['Agua luminosa','Llena el depósito para regar los jardines de la montaña.',5,1,180]
   ]},
  {name:'Jardines del Alba',small:'Jardines',cargo:'El invernadero',gift:'Una bomba al empezar los niveles que vuelvas a jugar.',icon:'s-bomb',
   tale:'Los canales de mármol aún funcionan. Una jardinera ha reservado las últimas semillas de la flor del alba.',
   after:'Han florecido los últimos semilleros. Las flores viajan bajo los arcos de vidrio hasta el puerto.',
   pieces:[
    ['Banco de cultivo','Recupera las mesas de roble que sostenían los semilleros.',5,1,165],
    ['Arcos del jardín','Los arcos de bronce aguantarán el viaje por la cordillera.',5,1,185],
    ['Techo de vidrio','Los paneles dejan pasar la luz y guardan el calor.',6,1,205],
    ['Flores del alba','Lleva un jardín entero hasta el puerto.',6,1,225]
   ]},
  {name:'Puerto del Farol',small:'Puerto',cargo:'El correo',gift:'Un cohete al empezar cada combate contra un guardián de la campaña.',icon:'s-dynH',
   tale:'El farero guarda sacos de cartas de los pueblos de la costa. Hace un invierno que no llega correo a la cumbre.',
   after:'Una familia del faro acaba de recibir su primera carta de la cumbre. El correo vuelve a cruzar la cordillera.',
   pieces:[
    ['Muelles del coche','Los paquetes frágiles necesitan una buena suspensión.',6,1,215],
    ['Furgón de correo','Un vagón de roble pintado del mismo rojo que el faro.',7,1,235],
    ['Buzones de latón','Cada casillero lleva el sello de una aldea de la sierra.',7,1,260],
    ['Las cartas del norte','Recoge los últimos sobres antes de subir al puerto de montaña.',8,2,290]
   ]},
  {name:'Cumbre Boreal',small:'Cumbre',cargo:'El observatorio',gift:'Dos movimientos más en la campaña. Se suman al que ganaste en el taller.',icon:'em-raiz',
   tale:'Las cartas traen el dibujo de un cielo antiguo. Hay que alinear un telescopio móvil antes de la próxima aurora.',
   after:'Desde el telescopio del tren se ve una estrella justo encima del taller. El camino de vuelta ya está iluminado.',
   pieces:[
    ['La plataforma','Una base de hierro mantiene el instrumento a nivel.',8,1,285],
    ['Cúpula de plata','Las dos mitades se abren a la luz de la aurora.',8,1,310],
    ['Telescopio polar','Une los anillos del telescopio y calibra su movimiento.',9,2,335],
    ['La estrella del norte','Orienta el último vagón y abre la línea de las seis estaciones.',10,2,380]
   ]}
 ];
 const projects=zones.flatMap((area,z)=>area.pieces.map(([label,desc,wins,brain,price],part)=>
  ({z,part,label,desc,wins,brain,price,puzzle:part===3})));
 const total=projects.length;
 const sum=k=>projects.reduce((n,q)=>n+q[k],0);
 const integer=(n,max=1000000000)=>Number.isSafeInteger(n)&&n>=0?Math.min(n,max):0;
 const paints=[
  {name:'Verde de taller',price:0,hull:'41686a 1f5961 123646 102438 0b1528 30494f',rim:'fff2b6 cb9143 75451f f2cc7f 985923 552e22',trim:'ca5a43 97382c 63202c 41192a 6e3031'},
  {name:'Rojo imperial',price:260,hull:'ed8c5a ae2330 871a2b 661027 390f1f 9c3e36',rim:'fff4bd e59f45 863d21 ffd380 ae6226 612a1c',trim:'68777b 243540 102332 09152a 4f5562'},
  {name:'Azul de luna',price:680,hull:'7caff8 335ab0 233a84 182359 101834 384b82',rim:'f8fffb b8d5fa 4f6689 fff8d8 7ca3ce 354b62',trim:'79e5eb 379aaf 245b80 1b3754 305574'},
  {name:'Marfil y oro',price:1250,hull:'fffdf2 fce6b8 eec693 b78368 79545a e3b78a',rim:'ffffe1 e9b543 9f542a fdeca2 dc9430 824322',trim:'409192 1b665f 134848 102237 256261'}
 ];
 function load(data){
  const colors=paints.map((_,i)=>i).filter(i=>!i||Array.isArray(data?.colors)&&data.colors.includes(i));
  const paint=colors.includes(data?.paint)?data.paint:0;
  return {paint,colors,built:integer(data?.built,total),wins:integer(data?.wins),brain:integer(data?.brain),
   trips:integer(data?.trips),path:Array.isArray(data?.path)?data.path.slice(0,25):[]};
 }
 const init=S=>S.tren||(S.tren=load());
 function repaint(S,id){
  const r=init(S);
  if(r.built<4||!Number.isInteger(id)||!paints[id]||id===r.paint)return false;
  if(!r.colors.includes(id)){
   const price=paints[id].price;
   if(!Number.isSafeInteger(S.coins)||S.coins<price)return false;
   S.coins-=price;r.colors.push(id);
  }
  r.paint=id;
  return true;
 }
 function earn(S,kind,n=1){
  if(!['wins','brain'].includes(kind))return;
  const r=init(S);r[kind]=integer(r[kind]+integer(n));
 }
 // Cuando la línea ya está terminada, cada entrega recorre un trayecto diferente.
 function job(r){
  if(r.built<total)return projects[r.built];
  const z=(1+r.trips*5+Math.floor(r.trips/6)*2)%6;
  return {z,part:3,delivery:true,label:'Servicio '+(r.trips+1),desc:[
   'Trae herramientas de vuelta al taller.','Lleva otra carga a la fundición.',
   'La bomba del lago vuelve a tener agua para el valle.','Entrega las flores que han brotado en el invernadero.',
   'Un velero acaba de traer correo.','El observatorio necesita placas para fotografiar el cielo.'
  ][z],wins:3+(r.trips*3)%5,brain:1+(r.trips%3===2?1:0),price:0,puzzle:r.trips%3===2,
  reward:60+10*z,power:['dyn','bomb','star'][r.trips%3]};
 }
 const opened=r=>Math.min(zones.length,1+Math.floor(r.built/4));
 const finished=r=>Math.floor((r?.built||0)/4);
 function status(S){
  const r=S.tren||load(),q=job(r);
  if(q.delivery){
   const journey=typeof Journey!=='undefined'?Journey:require('../camino/avance');
   q.power=journey.reward(S,q.power);
  }
  const win=Math.max(0,q.wins-r.wins),mind=Math.max(0,q.brain-r.brain),gold=Math.max(0,q.price-S.coins);
  const workReady=win+mind+gold===0;
  return {r,q,win,mind,gold,workReady,id:r.built+r.trips};
 }
 function complete(S,id){
  const {q,r,workReady,id:current}=status(S);
  if(current!==id||!workReady||q.puzzle&&!solved(board(r),r.path))return false;
  S.coins-=q.price;
  r.wins-=q.wins;r.brain-=q.brain;r.path=[];
  if(q.delivery){
   r.trips++;S.coins+=q.reward;
   const bag=q.power==='pico'?(S.inv??={}):S.bo;
   bag[q.power]=(bag[q.power]||0)+1;
  }else r.built++;
  return true;
 }
 function gear(S,k,L,opts){
  if(typeof k!=='number')return opts;
  const n=finished(S.tren);
  if(!n)return opts;
  opts.trainMoves=n===6?3:1;
  opts.extra+=opts.trainMoves;
  opts.trainPowers=[];
  if(n>=4&&k<S.lvl)opts.trainPowers.push('bomb');
  if(n>=5&&L.bossHp)opts.trainPowers.push('dyn');
  opts.ini.push(...opts.trainPowers);
  return opts;
 }
 // Los trazados corresponden a problemas de camino sin cruces. Se admite cualquier solución.
 const plans=[
  [3,[6,3,0,1,4,5,2]],
  [4,[12,8,4,0,1,5,9,10,6,7,3]],
  [4,[0,4,8,12,13,9,10,14,15,11,7,3,2,6]],
  [5,[15,20,21,22,17,16,11,10,5,0,1,2,7,8,3,4,9,14,13,18,19]],
  [5,[22,21,20,15,10,5,0,1,6,11,12,7,2,3,4,9,14,19,24,23,18,13]],
  [5,[16,15,20,21,22,23,24,19,14,9,4,3,8,13,18,17,12,11,10,5,0,1,2,7,6]]
 ];
 function board(r){
  const plan=r.built<total?job(r).z:2+Math.floor(r.trips/3)%4;
  const [n,original]=plans[plan];
  let route=original.slice();
  if(r.built===total){
   const series=Math.floor(r.trips/12);
   if(series%2)route.reverse();
   for(let i=0;i<1+series%4;i++)route=route.map(p=>(p%n)*n+(n-1-Math.floor(p/n)));
  }
  return {n,route,start:route[0],end:route[route.length-1]};
 }
 const neighbor=(n,a,b)=>Math.abs(a%n-b%n)+Math.abs(Math.floor(a/n)-Math.floor(b/n))===1;
 function valid(b,path){
  return Array.isArray(path)&&path[0]===b.start&&new Set(path).size===path.length&&
   path.every((v,i)=>b.route.includes(v)&&(!i||neighbor(b.n,path[i-1],v))&&(v!==b.end||i===b.route.length-1));
 }
 const solved=(b,path)=>path?.length===b.route.length&&valid(b,path);
 function railPath(r){
  const b=board(r);
  if(!valid(b,r.path))r.path=[b.start];
  return b;
 }
 function tap(r,i){
  const b=railPath(r),p=r.path;
  if(p.includes(i)){r.path=p.slice(0,p.indexOf(i)+1);return 'undo'}
  if(!b.route.includes(i)||!neighbor(b.n,p[p.length-1],i))return 'neighbor';
  if(i===b.end&&p.length+1!==b.route.length)return 'early';
  p.push(i);return 'move';
 }
 function hint(r){
  const b=railPath(r),p=r.path;
  if(solved(b,p))return false;
  // Una pista respeta cualquier solución. Si ya hay un callejón sin salida,
  // conserva hasta la última casilla desde la que todavía se pueda llegar al 2.
  let route=b.route,keep=1;
  while(keep<p.length&&p[keep]===route[keep])keep++;
  if(keep<p.length){
   const links=new Map(b.route.map(i=>[i,b.route.filter(j=>neighbor(b.n,i,j))]));
   const path=[b.start],used=new Set(path);
   function search(last,same){
    if(last===b.end){
     if(path.length===b.route.length&&same>keep){keep=same;route=path.slice()}
     return;
    }
    const i=path.length;
    for(const next of links.get(last)){
     if(used.has(next)||next===b.end&&i+1!==b.route.length)continue;
     const prefix=i===same&&p[i]===next?same+1:same;
     if(prefix<=keep&&i+1>prefix)continue;
     used.add(next);path.push(next);search(next,prefix);
     path.pop();used.delete(next);
     if(keep===p.length)return;
    }
   }
   search(b.start,1);
  }
  r.path=route.slice(0,keep+1);
  return true;
 }
 return {zones,projects,total,sum,paints,repaint,load,earn,job,finished,opened,status,complete,gear,board,solved,valid,railPath,tap,hint};
})();
if(typeof module!=='undefined')module.exports=Rail;

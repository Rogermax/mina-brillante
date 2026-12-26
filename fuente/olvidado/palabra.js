// La palabra del minero: una pista y unas letras revueltas. Es el quinto reto
// para ganar jugadas. Sin reloj. Al fallar se quedan las letras bien puestas.
night('palabra','La palabra del minero','Un reto de palabras para ganar jugadas: lee la pista y ordena las letras. Tres dificultades y más de cien palabras.',()=>{
 Object.assign(S,{done:5,stone:12,coins:16,practice:2,helpLevel:0,helpMode:'word'});
 const g=ORE.create(chapters[5],0);g.index=5;
 for(let k=0;k<4;k++)ORE.tap(g,ORE.suggest(g)[0]);
 g.moves=0;g.over=true;S.active=MINA.snapshot(g);
});
// Cinco letras, seis o siete, y ocho o nueve. Las fichas van sin tilde y la
// palabra completa la recupera cuando la lleva.
const wordList=[
 `LLAVE|Abre la puerta;RELOJ|Da la hora;QUESO|Se hace con leche;PLAYA|Tiene arena y olas;LIBRO|Se lee por páginas;NIEVE|Cubre la montaña en invierno;
 FUEGO|Quema y da calor;PLATA|Metal de color gris brillante;CARTA|La trae el cartero;BARCO|Navega por el mar;ABEJA|Hace la miel;TIGRE|Felino grande con rayas;
 HUEVO|Lo pone la gallina;SILLA|Sirve para sentarse;CAMPO|Allí crece el trigo;NOCHE|Cuando salen las estrellas;VERDE|Color de la hierba;PIANO|Tiene teclas blancas y negras;
 DULCE|Como el azúcar;JUEGO|Diversión con reglas;LECHE|La da la vaca;PERLA|Joya que nace en una ostra;PLUMA|La pierde el pájaro;TARTA|Lleva velas en el cumpleaños;
 VIAJE|Se hace con maleta;ZORRO|Animal astuto de cola larga;MUSEO|Guarda cuadros famosos;NARIZ|Sirve para oler;HIELO|Agua muy fría y dura;FLACO|Lo contrario de gordo;
 ABRIL|Mes de las aguas mil;BOTON|Cierra la camisa|botón;LIMON|Fruta amarilla y ácida|limón;CABRA|Trepa por el monte y da leche;BRUJA|Vuela en escoba;TECHO|Está encima de tu cabeza en casa;MANTA|Abriga en la cama;RUEDA|Redonda, la lleva el carro;ARAÑA|Teje su tela;PASTA|Espaguetis y macarrones`,
 `MINERO|Trabaja bajo tierra;TESORO|Lo esconden los piratas;PUENTE|Cruza el río;ESPEJO|Te ves en él;CABALLO|Se monta con silla;VENTANA|Por ella entra la luz;
 NARANJA|Fruta que da nombre a un color;PALOMA|Ave que llevaba mensajes;ESCOBA|Sirve para barrer;PLANETA|La Tierra es uno;ZAPATO|Protege el pie;
 ABUELO|El padre de tu padre;JARDIN|Está lleno de flores|jardín;VERANO|Estación del calor;CAMELLO|Tiene dos jorobas;CUCHARA|Con ella se come la sopa;
 TOMATE|Rojo, va en el gazpacho;MEDICO|Cura a los enfermos|médico;MUSICA|Se oye y se baila|música;TORTUGA|Lleva la casa a cuestas;PELOTA|Bota y rueda;CEREZA|Fruta roja que va en parejas;
 BOSQUE|Lugar con muchos árboles;CORONA|La lleva el rey;HORMIGA|Pequeña y trabajadora;LAMPARA|Da luz en la mesa|lámpara;GALLINA|Pone huevos;MALETA|Se llena antes de viajar;COCINA|Allí se guisa;
 PATATA|Va en la tortilla española;SEMILLA|De ella nace la planta;CAMPANA|Suena en la torre;ESPADA|Arma del caballero;ANILLO|Joya para el dedo;VOLCAN|Montaña que echa lava|volcán;
 DOMINGO|Día de descanso;CUADRO|Cuelga en la pared del museo;SANDIA|Fruta verde por fuera y roja por dentro|sandía;TAMBOR|Se toca con palillos;ESTUFA|Calienta la casa;VECINO|Vive al lado`,
 `DIAMANTE|La piedra más dura;ESMERALDA|Gema verde;CASTILLO|Tiene torres y foso;GUITARRA|Tiene seis cuerdas;PARAGUAS|Se abre cuando llueve;INVIERNO|Estación del frío;
 MARTILLO|Clava clavos;ELEFANTE|Tiene trompa y buena memoria;MARIPOSA|Antes fue oruga;ESCALERA|Se sube peldaño a peldaño;PANADERO|Madruga para hacer el pan;CHOCOLATE|Sale del cacao;
 BICICLETA|Tiene dos ruedas y pedales;CARRETERA|Por ella van los coches;PRIMAVERA|Estación de las flores;COCODRILO|Reptil con muchos dientes;TELEFONO|Suena y se contesta|teléfono;PESCADOR|Espera con la caña;
 MONTAÑAS|Los Pirineos lo son;CAMPESINO|Trabaja la tierra;AMARILLO|Color del limón;SOMBRERO|Se pone en la cabeza;ESTRELLA|Brilla de noche en el cielo;ZANAHORIA|La hortaliza del conejo;
 SERPIENTE|Se arrastra y muda la piel;HERRADURA|La lleva el caballo en el casco;FAROLERO|Encendía las luces de la calle;
 LINTERNA|Da luz y va a pilas;TORTILLA|Se hace con huevos;CAMARERO|Sirve las mesas;COLUMPIO|Va y viene en el parque;AVENTURA|Viaje lleno de sorpresas;
 LAVADORA|Deja la ropa limpia;MERIENDA|Comida de media tarde;PELUQUERO|Corta el pelo;TORMENTA|Trae rayos y truenos;ORQUESTA|Muchos músicos y un director;CARAMELO|Dulce que se chupa`
].map(text=>text.split(';').map(w=>w.trim().split('|')).map(([word,clue,real])=>({word,clue,real:real||word.toLowerCase()})));
const knowsWord=()=>mejora('palabra')&&(S.done>=7||S.helpMode==='word');
function newWord(level){
 const seen=S.words||[],free=wordList[level].filter(w=>!seen.includes(w.word)),pool=free.length?free:wordList[level];
 const {word}=pool[Math.floor(Math.random()*pool.length)],n=word.length;
 let order=[...word].map((_,i)=>i);
 do for(let i=n;i--;){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]]}
 while(order.map(i=>word[i]).join('')===word);
 // tiles: letras revueltas. put: qué ficha hay en cada hueco. fixed: aciertos.
 return {level,word,tiles:order.map(i=>word[i]),put:Array(n).fill(null),fixed:Array(n).fill(false)};
}
let spelling=null;
function startWord(task,back,reward,change,heading='Jugadas extra'){
 const row=spelling={task,back,reward,change,won:false},{clue}=wordList[task.level].find(w=>w.word===task.word);
 resize.disconnect();
 show('forge',`${header(heading,'Volver a los retos')}
 <div class="play lesson spell">
  <section class="info"><h1>La palabra del minero</h1></section>
  <div class="grid-space spellMid"><p class="clue">${clue}</p>
   <div class="slotsRow" style="--n:${task.word.length}" role="group" aria-label="Tu palabra">${task.put.map((_,i)=>`<button type="button" data-slot="${i}"></button>`).join('')}</div>
   <div class="letters" role="group" aria-label="Letras">${task.tiles.map((c,k)=>`<button type="button" data-letter="${k}">${c}</button>`).join('')}</div></div>
  <section class="under"><div id="hint"></div>${mainButton('wordHint','Pista','quiet')}</section>
 </div>`);
 on('#back',exitWord);on('#wordHint',wordHint);
 for(const el of root.querySelectorAll('[data-letter]'))el.onclick=()=>putLetter(+el.dataset.letter);
 for(const el of root.querySelectorAll('[data-slot]'))el.onclick=()=>{
  const i=+el.dataset.slot;
  if(row!==spelling||row.won||task.put[i]==null||task.fixed[i])return;
  task.put[i]=null;tone(330,.1,.05);paintWord();row.change();
 };
 paintWord();hint('Toca las letras en orden.');
}
function paintWord(){
 const {task}=spelling,next=task.put.indexOf(null);
 root.querySelectorAll('[data-slot]').forEach((el,i)=>{
  const c=task.put[i]==null?'':task.tiles[task.put[i]];
  el.textContent=c;el.classList.toggle('sure',task.fixed[i]);el.classList.toggle('chosen',i===next);
  el.setAttribute('aria-label','Letra '+(i+1)+': '+(c||'vacía'));
 });
 root.querySelectorAll('[data-letter]').forEach((el,k)=>{el.disabled=task.put.includes(k)});
}
function putLetter(k){
 const row=spelling;if(!row||row.won)return;
 const {task}=row,at=task.put.indexOf(null);
 if(at<0||task.put.includes(k))return;
 task.put[at]=k;tone(392*2**(at/12*2),.16,.06,0,'triangle');paintWord();
 if(!task.put.includes(null))return checkWord();
 hint('Toca una letra puesta para quitarla.');row.change();
}
function checkWord(){
 const row=spelling,{task}=row,right=task.put.map((k,i)=>task.tiles[k]===task.word[i]);
 if(!right.every(Boolean)){
  // Lo que ya está en su sitio se queda y ayuda al siguiente intento.
  task.fixed=right;task.put=task.put.map((k,i)=>right[i]?k:null);
  const n=right.filter(Boolean).length;
  tone(206,.26,.05,0,'triangle',152);paintWord();
  hint(n?'Casi. '+(n===1?'La letra verde está':'Las '+n+' letras verdes están')+' en su sitio.':'Esa no es. Prueba otro orden.');
  row.change();return;
 }
 row.won=true;task.fixed=right;paintWord();
 S.words=[...(S.words||[]),task.word].slice(-60);
 const {message,action,next}=row.reward();
 row.next=next;hint('¡Eso es!');
 const {real}=wordList[task.level].find(w=>w.word===task.word);
 (async()=>{
  await sleep(250);chord();
  if(motion())root.querySelectorAll('[data-slot]').forEach((el,i)=>el.animate([{translate:'0 0'},{translate:'0 -14px'},{translate:'0 0'}],{duration:340,delay:i*55,easing:'ease-out'}));
  sparks(Q('.slotsRow'),['#ffdb85','#fff9ec','#8ff3d0'],30,1.6);
  await sleep(950);
  if(spelling===row)outcome({won:true,title:'¡'+real[0].toUpperCase()+real.slice(1)+'!',text:message,action,go:()=>{spelling=null;next()}});
 })();
}
// La pista coloca la primera letra que falta o que está mal.
function wordHint(){
 const row=spelling;if(!row||row.won)return;
 const {task}=row,at=[...task.word].findIndex((c,i)=>!task.fixed[i]);
 if(at<0)return;
 let k=task.put[at];
 if(k==null||task.tiles[k]!==task.word[at]){
  k=task.tiles.findIndex((c,j)=>c===task.word[at]&&!task.put.some((v,i)=>v===j&&task.fixed[i]));
  const old=task.put.indexOf(k);if(old>=0)task.put[old]=null;
  task.put[at]=k;
 }
 task.fixed[at]=true;tone(587,.2,.06);paintWord();
 if(!task.put.includes(null))return checkWord();
 hint('Esa letra va ahí.');row.change();
}
function exitWord(){
 if(!spelling)return;
 const {won,back,next}=spelling;spelling=null;(won?next:back)();
}

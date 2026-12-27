// Mejoras de la 4.9.0. Cada una vive en su archivo y se consulta con
// mejora(id), así que se puede apagar o borrar sin arrastrar a las demás.
// La lista de interruptores solo aparece en el ensayo (?probar=noche o la
// copia de ensayo). En el juego publicado todas las que queden van encendidas.
const nightKey='mb-noche-v1';
const nightTrial=!!window.ENSAYO_NOCHE||new URLSearchParams(location.search).get('probar')==='noche';
const nightList=[];
let nightOff=[];
if(nightTrial)try{nightOff=JSON.parse(localStorage.getItem(nightKey))||[]}catch{}
// start prepara S en un momento donde se ve la mejora (?probar=<id>). Si
// devuelve una función, se abre esa pantalla en vez del valle.
let nightAfter=null;
function night(id,name,text,start){nightList.push({id,name,text,start})}
const mejora=id=>!nightOff.includes(id);
function switchNight(id){
 nightOff=mejora(id)?[...nightOff,id]:nightOff.filter(k=>k!==id);
 try{localStorage.setItem(nightKey,JSON.stringify(nightOff))}catch{}
}
const nightButton=()=>nightTrial?'<button type="button" class="round nightOpen" id="nightOpen" aria-label="Lista de mejoras">☾</button>':'';
let nightScroll=0;
function nightHome(){
 if(busy)return;
 game=null;resize.disconnect();
 show('plan',`<section class="nightList">
  <h1>Mejoras de la noche</h1>
  <p>Apaga las que no te gusten. «Ver» te lleva a un momento donde se nota.</p>
  <ol>${nightList.map((m,k)=>`<li><div><b>${k+1}. ${m.name}</b><span>${m.text}</span></div>
   <button type="button" class="nightSwitch" role="switch" data-switch="${m.id}" aria-checked="${mejora(m.id)}" aria-label="${m.name}"><i></i></button>
   ${m.start?`<button type="button" class="secondary" data-see="${m.id}" aria-label="Ver ${m.name}">Ver</button>`:''}</li>`).join('')}</ol>
  ${mainButton('nightPlay','Jugar desde el principio')}</section>`);
 const list=Q('.nightList ol');list.scrollTop=nightScroll;
 for(const el of root.querySelectorAll('[data-switch]'))el.onclick=()=>{
  switchNight(el.dataset.switch);el.setAttribute('aria-checked',String(mejora(el.dataset.switch)));tone(mejora(el.dataset.switch)?587:330,.14);
 };
 for(const el of root.querySelectorAll('[data-see]'))el.onclick=()=>{
  nightScroll=list.scrollTop;chapterPreview=el.dataset.see;boot();
 };
 on('#nightPlay',()=>{chapterPreview='principio';boot()});
}

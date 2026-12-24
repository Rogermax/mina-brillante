'use strict';
// El encargo de Tomás: reglas del pedido y recorrido real en un navegador.
// Compila el ensayo en una carpeta temporal y lo abre como archivo local.
const assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {execFileSync}=require('node:child_process');
const {pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'..');
const code=fs.readFileSync(path.join(root,'olvidado/encargo.js'),'utf8');
const ORDER=new Function(code+'\nreturn ORDER')();

// Todas las secuencias de 2, 3 y 4 pasos contra todas las respuestas posibles.
const all=n=>n?all(n-1).flatMap(s=>[0,1,2].map(k=>[...s,k])):[[]];
let pairs=0;
for(const n of [2,3,4])for(const seq of all(n))for(const answer of all(n)){
 const r=ORDER.create(seq);ORDER.hide(r);
 for(const k of answer)ORDER.place(r,k);
 assert.equal(r.won&&!r.errors,answer.join()===seq.join());pairs++;
}
assert.deepEqual(ORDER.examples.map(e=>e.seq.length),[2,3,4]);
{
 const r=ORDER.create([0,2,1,2]);
 assert.equal(ORDER.place(r,0),null);            // a la vista no se puede responder
 ORDER.hide(r);assert.equal(ORDER.place(r,0),'ok');
 assert.equal(ORDER.place(r,1),'miss');assert.equal(r.step,1);
 assert(ORDER.look(r));assert.deepEqual([r.step,r.miss],[1,null]);
 assert.equal(ORDER.place(r,2),null);
 ORDER.hide(r);
 assert.deepEqual([2,1,2].map(k=>ORDER.place(r,k)),['ok','ok','win']);
 assert.equal(ORDER.place(r,0),null);assert.equal(ORDER.look(r),false);
}
for(const n of [2,3,4])for(let i=0,prev=[];i<500;i++){
 const seq=ORDER.random(n,prev);
 assert.equal(seq.length,n);assert.notDeepEqual(seq,prev);
 assert(seq.every((k,j)=>k!==seq[j-1]));prev=seq;
}

(async()=>{
 const {chromium,webkit}=require('playwright');
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'encargo-')),page=path.join(dir,'encargo.html');
 execFileSync('python3',[path.join(root,'ensayos/encargo.py'),page]);
 // CHROMIUM=1 usa el navegador de Playwright si no hay Chrome instalado.
 const b=process.env.WEBKIT?await webkit.launch():await chromium.launch(process.env.CHROMIUM?{}:{channel:'chrome'});
 try{
  const p=await b.newPage({viewport:{width:390,height:844},locale:'es-ES',isMobile:true,hasTouch:true,reducedMotion:process.env.ANIMACION?'no-preference':'reduce'});
  const errors=[],requests=[];
  p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(8000);
  p.on('request',r=>{if(!/^(file|data):/.test(r.url()))requests.push(r.url())});
  const ev=(f,a)=>p.evaluate(f,a),tap=s=>p.locator(s).first().tap();
  const give=k=>tap('[data-tool="'+k+'"]'),title=()=>p.locator('h1').textContent();
  const open=()=>ev(()=>[...document.querySelectorAll('.slot')].map(e=>e.dataset.art).join(''));
  const shot=async name=>{if(process.env.CAPTURAS){await p.waitForTimeout(350);await p.screenshot({path:path.join(process.env.CAPTURAS,name+'.png')})}};
  // Sin desbordes, botones de 44 px y el botón principal siempre a la vista.
  const fits=async where=>assert.deepEqual(await ev(()=>{
   const bad=[];
   if(document.documentElement.scrollWidth>innerWidth)bad.push('ancho');
   const boxes=[...document.querySelectorAll('button,h1,#hint,.slots,.page p')].map(e=>[e.id||e.className||e.tagName,e.getBoundingClientRect(),e]);
   for(const [n,r,e] of boxes){
    if(r.top<-1||r.bottom>innerHeight+1||r.left<-1||r.right>innerWidth+1)bad.push('fuera '+n);
    if(e.tagName==='BUTTON'&&(r.height<43.5||r.width<43.5))bad.push('pequeño '+n);
    if(e.scrollWidth>e.clientWidth+1)bad.push('texto '+n);
   }
   for(const [i,[n,r]] of boxes.entries())for(const [m,q] of boxes.slice(i+1))
    if(r.left<q.right-1&&q.left<r.right-1&&r.top<q.bottom-1&&q.top<r.bottom-1)bad.push(n+' sobre '+m);
   return bad;
  }),[],where);
  await p.goto(pathToFileURL(page).href);await ev(()=>document.fonts.ready);
  await shot('1-inicio');await fits('inicio');
  await tap('#try0');
  for(const [i,{seq}] of ORDER.examples.entries()){
   assert.equal(await open(),seq.join(''));
   const top=await ev(()=>Q('#orderAction').getBoundingClientRect().top);
   await shot(`2-pedido-${seq.length}`);
   // Con el pedido a la vista las herramientas avisan y no responden.
   await p.locator('[data-tool="'+seq[0]+'"]').tap({force:true});assert.equal(await ev(()=>ordering.r.step),0);
   assert.equal(await p.locator('#hint').textContent(),'Primero oculta el pedido.');
   await tap('#orderAction');assert.equal(await open(),'?'.repeat(seq.length));
   await shot(`3-oculto-${seq.length}`);
   await give((seq[0]+1)%3);assert.equal(await ev(()=>ordering.r.errors),1);
   await shot(`4-error-${seq.length}`);
   await give(seq[0]);
   await ev(k=>Q('[data-tool="'+k+'"]').click(),seq[0]);   // doble toque sin querer
   assert.deepEqual(await ev(()=>[ordering.r.step,ordering.r.errors]),[1,1]);
   await tap('#orderAction');assert.equal(await open(),seq.join(''));
   await tap('#orderAction');assert.equal(await open(),seq[0]+'?'.repeat(seq.length-1));
   assert.equal(await ev(()=>Q('#orderAction').getBoundingClientRect().top),top);
   for(const k of seq.slice(1,-1))await give(k);
   // El último acierto se ve antes de la victoria y sigue visible después.
   const seen=await ev(async k=>{
    Q('[data-tool="'+k+'"]').click();
    const log=[],t=performance.now();
    while(!ordering.done){
     log.push([...document.querySelectorAll('.slot')].at(-1).dataset.art+Q('h1').textContent);
     await new Promise(r=>setTimeout(r,50));
    }
    return {wait:performance.now()-t,log:[...new Set(log)]};
   },seq.at(-1));
   assert.deepEqual(seen.log,[seq.at(-1)+'¿Qué necesito ahora?']);assert(seen.wait>=1200);
   assert.equal(await title(),'¡Pedido completo!');assert.equal(await open(),seq.join(''));
   await shot(`5-premio-${seq.length}`);
   await tap('#orderAction');
   assert.equal(await ev(()=>ordering.level),Math.min(2,i+1));
  }
  // Después de los ejemplos llega un pedido nuevo.
  assert.notEqual(await open(),ORDER.examples[2].seq.join(''));
  // Salir durante la espera de la victoria no abre el mensaje en otra pantalla.
  await tap('#orderAction');
  await ev(async()=>{for(const k of ordering.r.seq){Q('[data-tool="'+k+'"]').click()}exitOrder()});
  await p.waitForTimeout(1500);assert.equal(await title(),'El encargo de Tomás');
  for(const [width,height] of [[320,568],[360,640],[390,844],[568,320],[844,390],[1280,800]])for(const big of [false,true]){
   await p.setViewportSize({width,height});
   if(await ev(()=>large)!==big)await tap('#fontSize');
   const at=`${width}x${height}${big?' letra grande':''}`;
   await fits('inicio '+at);await tap('#try2');await fits('pedido '+at);
   await tap('#orderAction');await give(await ev(()=>(ordering.r.seq[0]+1)%3));await fits('error '+at);
   if(big)await shot('6-'+width);
   await p.keyboard.press('Escape');
  }
  assert.equal(await ev(()=>localStorage.length),0);
  assert.deepEqual(requests,[]);assert.deepEqual(errors,[]);
  console.log('OK ·',process.env.WEBKIT?'WebKit':'Chrome','·',pairs,'respuestas, 3 ejemplos, error, repaso, doble toque, último acierto, salida y 6 tamaños con letra grande.');
 }finally{await b.close();fs.rmSync(dir,{recursive:true})}
})().catch(err=>{console.error(err);process.exitCode=1});

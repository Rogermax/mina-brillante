// Actualiza las tres vistas previas con el nivel 1 real de la partida de muestra.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {join}=require('node:path');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1.5,serviceWorkers:'block',reducedMotion:'reduce'});
  let first;
  for(const style of ['cobre','mapa','cielo']){
   await p.goto(`http://127.0.0.1:${Number(process.argv[2])||8000}/index.html?prueba=libre&estilo=${style}&juego=mina`);
   await p.locator('#go').tap();
   await p.locator('#board').waitFor();
   const cells=await p.evaluate(()=>__ev('G.cells.map(c=>c?.c)'));
   if(!first)first=cells;
   assert.deepEqual(cells,first);
   assert.equal(await p.locator('#tiles button').count(),56);
   await p.locator('#frame').screenshot({animations:'disabled',path:join(__dirname,'..','web','tablero-'+style+'.png')});
  }
  console.log('OK · Comparación del mismo tablero en los tres estilos.');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});

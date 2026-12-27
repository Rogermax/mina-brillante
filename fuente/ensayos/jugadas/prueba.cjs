'use strict';
// Juega el ensayo con toques reales: node prueba.cjs archivo.html [carpeta de capturas]
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path');
(async()=>{
 const url='file://'+path.resolve(process.argv[2]),shots=process.argv[3];
 const browser=await chromium.launch(),errors=[];
 for(const [w,h] of [[390,780],[360,640],[1100,700]]){
  const touch=w<600,page=await browser.newPage({viewport:{width:w,height:h},hasTouch:touch});
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(url);
  const press=sel=>touch?page.tap(sel):page.click(sel);
  for(const way of ['suma','color','poder']){
   await press(`[data-way="${way}"][data-level="0"]`);
   // Las pistas ganan el primer tablero.
   for(let n=0;n<20&&!await page.evaluate(()=>game.over);n++){
    await press('#tip');await press('.cue');
    await page.waitForFunction(()=>!busy||dialog.open);
   }
   await page.waitForSelector('#go:enabled');
   assert.match(await page.textContent('#result'),/Has roto/);
   await press('#go');
   assert.equal(await page.evaluate(()=>level),1);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   assert.ok(await page.evaluate(()=>Q('#again').getBoundingClientRect().bottom<=innerHeight),way+' cabe en '+w+'×'+h);
   if(shots)await page.screenshot({path:`${shots}/${way}-${w}.png`});
   // Quedarse sin jugadas también termina en una ventana con su botón.
   await page.evaluate(()=>{game.moves=1;draw()});
   const i=await page.evaluate(()=>JUGADAS.candidates(game).find(g=>!JUGADAS.hits(game,g).length)[0]);
   await press(`[data-i="${i}"]`);
   await page.waitForSelector('#go:enabled');
   assert.match(await page.textContent('#result'),/sin jugadas/);
   if(shots&&way==='suma')await page.screenshot({path:`${shots}/fin-${w}.png`});
   await press('#other');
  }
  await page.close();
 }
 await browser.close();assert.deepEqual(errors,[]);
 console.log('Las tres reglas se juegan, se ganan y se pierden en los tres tamaños.');
})().catch(e=>{console.error(e);process.exit(1)});

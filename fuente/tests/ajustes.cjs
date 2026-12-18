const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const p=await browser.newPage({viewport:{width:360,height:740},isMobile:true,hasTouch:true,serviceWorkers:'block',reducedMotion:'no-preference'});
  const errors=[];p.on('pageerror',err=>errors.push(err.message));p.setDefaultTimeout(5000);
  const ev=s=>p.evaluate(s=>__ev(s),s);
  const tap=s=>p.locator(s).tap();
  const open=async()=>{await tap('[data-n=more]');await tap('#mOpts')};
  await p.goto(`http://127.0.0.1:${Number(process.argv[2])||8000}/mina.html?estilo=mapa`);
  await open();
  await tap('[data-s="3"]');await tap('#snd');assert(!await ev('S.sound'));
  await tap('#snd');assert(await ev('S.sound&&AC&&!!mix'));
  await ev('boom(.1);winS();popS(7)');
  await tap('#snd');assert.equal(await ev('mix.gain.value'),0);
  assert.equal(await p.locator('#still').count(),0);await tap('#hints');
  assert(await ev('!RM&&!S.hints'));
  await ev('S.still=true;save()');
  await tap('.startOver summary');await tap('#reset');await tap('#keepSave');
  await p.reload();assert.deepEqual(await ev('[S.sound,S.hints,RM,S.size,S.coins]'),[false,false,false,3,150]);
  await tap('#playCurrent');
  const i=await ev('Lessons.target(MINA,G,1)[0]');
  await p.locator(`.tile[data-i="${i}"]`).press('Space');
  await p.waitForFunction(()=>__ev('G.used===1&&!busy'));
  assert.equal(await ev('shownSc'),await ev('G.score'));
  assert.equal(await ev('AC'),null);
  await tap('#bQuit');await tap('#leave');
  await open();assert.equal(await ev('S.still'),undefined);assert.equal(await ev('RM'),false);
  await p.emulateMedia({reducedMotion:'reduce'});await p.waitForFunction(()=>__ev('RM'));
  await tap('#x');await open();assert.equal(await p.locator('#still').count(),0);
  assert.deepEqual(errors,[]);
  console.log('OK · Sonido, letra, pistas, movimiento reducido, cancelación del borrado y teclado.');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});

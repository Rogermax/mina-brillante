const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const page=await browser.newPage({viewport:{width:360,height:740},isMobile:true,hasTouch:true,serviceWorkers:'block',reducedMotion:'no-preference'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  const ev=s=>page.evaluate(s=>__ev(s),s);
  const tap=s=>page.locator(s).tap();
  const turn=async move=>{
   const [x,y]=await ev(`(()=>{const i=${move},b=$('#board').getBoundingClientRect();
   return [b.x+(i%G.W+.5)*cell,b.y+(Math.floor(i/G.W)+.5)*cell]})()`);
   await page.touchscreen.tap(x,y);
  };
  page.setDefaultTimeout(6400);
  await page.goto(`http://127.0.0.1:${Number(process.argv[2])||8000}/index.html`);
  await ev('S.lvl=10;S.bo.dyn=1;S.inv.pico=1;S.sound=false;save();drawMap();scrollCur()');
  await tap('[data-l="10"]');await tap('[data-b="dyn"]');await tap('#go');
  await turn('MINA.candidates(G).find(x=>x.grp).i');
  assert.equal(await ev('G.used'),1);
  const status='JSON.stringify([MINA.snapshot(G),cur.invIds,cur.tools,S.inv,S.bo,st(10).a])';
  let before=await ev(status);
  await page.reload();await tap('#resumeLevel');assert.equal(await ev(status),before);
  await tap('[data-tool=pico]');await turn('G.cells.findIndex(c=>c?.boss)');
  assert.equal(await ev('S.inv.pico'),0);
  before=await ev(status);await page.reload();await tap('#resumeLevel');
  assert.equal(await ev(status),before,'No se descuenta dos veces la mochila al recargar');
  assert.equal(await ev('st(10).a'),1);
  await tap('#bQuit');await tap('#leave');
  const remaining=await ev('[S.lives,S.bo.dyn]');
  assert.equal(remaining[0],4);
  await page.reload();assert.equal(await ev('G'),null);assert.deepEqual(await ev('[S.lives,S.bo.dyn]'),remaining);
  await ev('startLevel(10,[],false);G.moves=0;G.over=true;save()');await page.reload();await tap('#changeGame');await tap('#buy');
  await page.reload();await tap('#resumeLevel');assert.deepEqual(await ev('[G.moves,S.coins,cur.bought]'),[5,30,1]);
  await ev("G.over=G.win=true;G.moves=5;G.used=8;save();void endLevel()");
  await page.waitForSelector('#collectRush');await page.reload();await tap('#collectRush');await tap('#continueMap');
  before=await ev('[S.coins,S.pe,S.lvl,st(10).w]');assert.equal(before[2],11);assert.equal(before[3],1);
  await page.reload();assert.deepEqual(await ev('[S.coins,S.pe,S.lvl,st(10).w]'),before);
  assert.equal(await ev('G'),null);assert.deepEqual(errors,[]);
  console.log('OK · Turno, herramienta, salida, vidas y compra. Una victoria interrumpida cobra una sola vez.');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});

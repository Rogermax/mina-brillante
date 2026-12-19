const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce'});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(5200);
  const ev=s=>p.evaluate(s=>__ev(s),s);
  const tap=s=>p.locator(s).tap();
  const shot=async n=>{if(process.env.CAPTURAS)await p.screenshot({path:process.env.CAPTURAS+'/'+n+'.png'})};
  await p.goto(`http://127.0.0.1:${Number(process.argv[2])||8000}/index.html`);await ev('S.lvl=2;drawMap()');
  await tap('#homeMenu');await tap('[data-n=viaje]');assert.equal(await p.locator('[data-visit]:disabled').count(),8);
  await tap('#x');
  await ev("S.lvl=39;S.sound=false;S.rb=1;S.vd=0;S.pe=50;S.peTotal=90;S.records={'0-1':2,'0-2':20};S.stars=Object.fromEntries(Array.from({length:38},(_,k)=>[k+1,2]));useStyle('cielo');drawMap();scrollCur();save()");
  await tap('#homeMenu');await tap('[data-n=viaje]');await tap('#prevMine');
  await p.selectOption('#jumpMine','0');await shot('viaje');
  assert.equal(await p.locator('#replayGold').getAttribute('data-visit'),'2');
  await tap('#replayGold');await tap('#go');assert.equal(await ev('cur.k'),2);assert(await ev('G.echo')>3);
  assert.equal(await p.locator('.tile[aria-label]').count(),await ev('G.cells.filter(Boolean).length'));
  const first=p.locator('#tiles button').first();
  await first.focus();await p.keyboard.press('ArrowRight');
  assert.equal(await p.evaluate(()=>document.activeElement.dataset.i),'1');
  const i=await ev('MINA.candidates(G).find(c=>c.grp).i');
  await p.locator(`.tile[data-i="${i}"]`).press('Enter');
  assert.equal(await ev('G.used'),1);
  await p.waitForFunction(()=>__ev('!busy'));
  const before=await ev('JSON.stringify(MINA.snapshot(G))');
  for(const [w,h] of [[320,568],[740,360],[667,375],[844,390],[390,844]]){
   await p.setViewportSize({width:w,height:h});await p.waitForTimeout(190);
   assert.equal(await ev('JSON.stringify(MINA.snapshot(G))'),before);
   const fit=await ev(`[cell,document.documentElement.clientWidth,Math.round($('#frame').getBoundingClientRect().right),$('#tools').getBoundingClientRect().bottom]`);
   assert(fit[0]>=35&&fit[2]<=w&&fit[3]<=h+60,fit.join(', '));
  }
  await tap('#bQuit');await tap('#leave');await tap('#homeMenu');await tap('[data-n=viaje]');
  await p.selectOption('#jumpDepth','1');assert.equal(await ev('DEP()'),1);
  await p.selectOption('#jumpDepth','0');assert.equal(await ev('S.lvl'),39);
  await tap('#jumpMine');await p.keyboard.press('Escape');
  await tap('#x');await tap('#homeMenu');await tap('#mOpts');await tap('#mStyle');await tap('[data-style-for=mapa]');
  await tap('#homeMenu');await tap('[data-n=viaje]');await tap('#prevMine');await shot('viaje2');
  await tap('#x');await tap('#homeMenu');await tap('#mAltar');assert(await ev("$('#sheet').textContent.includes('Renacer')"));
  assert.deepEqual(errors,[]);
  console.log('OK · Viajar, repetir con mejoras, teclado, cambio de profundidad y cinco rotaciones sin modificar la partida.');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});

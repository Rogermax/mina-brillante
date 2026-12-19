const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const p=await browser.newPage({viewport:{width:360,height:740},isMobile:true,hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce'});
  const errors=[];p.on('pageerror',err=>errors.push(err.message));p.setDefaultTimeout(4500);
  const ev=s=>p.evaluate(s=>__ev(s),s);
  const tap=s=>p.locator(s).tap();
  await p.goto(`http://127.0.0.1:${Number(process.argv[2])||8000}/index.html`);
  await ev('S.lvl=4;S.sound=false;S.pe=S.peTotal=2;useStyle("mapa");save();drawMap()');
  await tap('#homeMenu');await tap('[data-n=tree]');await tap('#toTree');await tap('#atGuide');
  assert.equal(await p.locator('[data-aim]').count(),6);
  if(process.env.CAPTURAS)await p.screenshot({path:process.env.CAPTURAS+'/rutas.png'});
  await tap('[data-aim=margen]');
  assert.equal(await ev('S.pe'),2);
  assert.equal(await ev('S.aim'),'margen');
  await tap('#atStep');await tap('#atBuy');
  assert.equal(await ev('S.pe'),0);await tap('#atNext');
  await p.reload();await tap('#homeMenu');await tap('[data-n=tree]');await tap('#toTree');
  assert((await p.locator('#atInfo').innerText()).includes('Tu objetivo'));
  await p.selectOption('#atSchool','-2');await tap('#clearAim');
  assert.equal(await ev('S.aim'),undefined);assert.equal(await ev('S.talents.length'),1);
  await tap('#x');await ev('addPE(15);save()');
  await tap('#homeMenu');await tap('[data-n=tree]');await tap('#toTree');await tap('#atGuide');await tap('[data-aim=margen]');
  await tap('#atBuy');assert.equal(await ev('S.pe'),15);
  await tap('#atBuy');assert.equal(await ev('S.pe'),7);
  assert.equal(await ev('S.aim'),undefined);assert.equal(await ev('talents().margen'),1);
  await tap('#atReset');await tap('#atYes');assert.equal(await ev('S.pe'),17);
  assert.deepEqual(errors,[]);
  console.log('OK · Objetivos opcionales, ruta parcial, guardado, cancelación, confirmación y reembolso.');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});

// Con Playwright. Aísla la partida habitual y verifica todos los accesos del muestrario.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(5000);
  const local='http://127.0.0.1:'+(Number(process.argv[2])||8000)+'/';
  const real=JSON.stringify({lvl:19,stars:{1:3},name:'Prueba',pe:21,coins:42,seen:true});
  const ev=s=>page.evaluate(s=>window.__ev(s),s);
  const tap=async s=>{
   const el=page.locator(s),href=await el.evaluate(e=>e.href);
   if(href)await Promise.all([page.waitForURL(href),el.tap()]);
   else await el.tap();
  };
  const home=()=>page.goto(local+'comparar.html');
  await home();
  await page.evaluate(raw=>localStorage.setItem('mina-brillante-v1',raw),real);
  const baseline=async()=>{
   await ev('S.pe=5000;S.coins=0;save()');
   assert.equal(await page.evaluate(()=>localStorage.getItem('mina-brillante-v1')),real);
  };
  for(const [suffix,selector] of [
   ['estilo=cobre','[data-l="1"]'],['estilo=mapa','[data-l="1"]'],['estilo=cielo','[data-l="1"]'],
   ['juego=mosaico','#moStart'],['juego=agua','#roomBoard .canal'],['juego=astro','#roomBoard .tessera'],
   ['prueba=arbol','#atWorld'],['juego=mente','[data-game=parejas]']
  ]){
   await home();await tap(`a[href$="${suffix}"]`);
   await page.waitForSelector(selector,{state:'attached'});
   assert.notEqual(await ev('S.name'),'Prueba');
   if(suffix==='prueba=arbol'){
    assert.equal(await ev('S.pe'),95);await tap('#atAll');
    await page.waitForTimeout(320);await tap('#x');
   }else if(!suffix.startsWith('estilo='))await tap('#x');
   await baseline();
  }
  for(const k of [10,20,30]){
   await home();await page.selectOption('#jefe',String(k));await tap('a[href*="prueba=novato"]');
   assert.equal(await ev('trialLevel'),k);
   assert.equal(await ev('S.lvl'),k);
   const guardian=k/10-1;
   assert.equal(await ev('passOpts(trialLevel).guardian'),guardian);
   await tap('.sampleLink');
   assert.deepEqual(await ev('[sample,S.talents.length,S.peTotal,S.pe,S.lvl,DEP()]'),['regreso',33,63,0,50,0]);
   assert(await ev('passOpts(trialLevel).echo')>3);
   await tap('#go');await page.waitForTimeout(380);
   assert.equal(await ev('G.guardian'),guardian);
   assert.equal(await page.locator('.pc.boss.guard'+guardian).count(),1);
   assert.equal(await page.locator('.guardChip.guard'+guardian).count(),1);
   await baseline();await tap('.sampleBar a');
  }
  await tap('footer a');
  assert.deepEqual(await ev('[sample,S.name,S.pe,S.lvl,S.coins]'),['','Prueba',21,19,42]);
  await page.goto(pathToFileURL('comparar.html').href);
  await tap('[href$="juego=agua"]');await page.waitForSelector('#roomBoard');
  await tap('#x');await tap('.sampleBar a');
  assert(page.url().endsWith('comparar.html'));
  assert.deepEqual(errors,[]);
  console.log('OK · Comparativa en servidor y en archivo, los tres guardianes, 10 enlaces y partida real protegida.');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});

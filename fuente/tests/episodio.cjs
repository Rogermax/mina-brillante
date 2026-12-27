'use strict';
// Empezar de cero, jugar sin editar el estado y comprobar los enlaces
// temporales cuando ya hay una partida completa en el mismo navegador.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const wk=!!process.env.WEBKIT;
const url=process.env.PRUEBA_URL||'http://127.0.0.1:8842/prueba/';
(async()=>{
 const b=wk?await webkit.launch():await chromium.launch({channel:'chrome'});
 try{
  const p=await b.newPage({viewport:{width:390,height:844},serviceWorkers:'block',isMobile:true,hasTouch:true,locale:'es-ES',reducedMotion:process.env.ANIMACION?'no-preference':'reduce'});
 // Los cofres añaden una ventana tras cada cuarta victoria; tren-valle.cjs los recorre.
 await p.addInitScript(()=>setInterval(()=>{try{if(!nightOff.includes('cofres'))nightOff.push('cofres')}catch{}},1));
  const err=[];p.on('pageerror',e=>err.push(e.message));p.setDefaultTimeout(14000);
  const tap=s=>p.locator(s).first().tap(),ev=fn=>p.evaluate(fn);
  const ready=()=>p.waitForFunction(()=>!busy);
  const photo=async name=>{
   if(!process.env.CAPTURAS)return;
   await ev(async()=>{
    const el=Q('.landscape');
    if(!el)return;
    const bg=getComputedStyle(el).backgroundImage;
    if(bg.startsWith('url(')){
     const img=new Image();img.src=bg.slice(4,-1).replace(/^['"]|['"]$/g,'');await img.decode();
    }
   });
   await p.waitForTimeout(335);
   await p.screenshot({path:path.join(process.env.CAPTURAS,name+'.png')});
  };
  const save=()=>ev(()=>localStorage.getItem('mb-olvidado-v1'));
  const complete=async(direct=false)=>{
   for(let j=0;j<28&&await ev(()=>!!game&&!game.over);j++){
    const i=await p.evaluate(d=>game.L.first&&!game.used?0:
     game.L.rocket!=null&&!game.used?game.L.rocket:
     d?(MINA.candidates(game).find(c=>c.grp)?.i??ORE.suggest(game)[0]):ORE.suggest(game)[0],direct);
    await tap('[data-tile="'+i+'"]');await ready();
   }
   await p.waitForSelector('#continue');await tap('#continue');
  };
  await p.goto(url,{timeout:35000});await ev(()=>document.fonts.ready);
  await photo('01-valle');await tap('#start');await photo('02-rubies');
  for(let i=0;i<6;i++){
   assert.equal(await ev(()=>game.index),i);
   await complete();
  }
  await photo('03-taller');await tap('#start');await ready();await photo('04-ines');await tap('#start');
  await photo('05-pico');await tap('#start');await complete();
  await photo('06-clase');await tap('#start');
  await p.waitForFunction(()=>lesson.phase==='repeat');await photo('07-memoria');
  for(const k of await ev(()=>lesson.seq))await tap('[data-note="'+k+'"]');
  await tap('.verdict~#continue');
  await photo('08-hacha');await tap('#start');
  for(let i=0;i<6;i++){
   assert.equal(await ev(()=>forest.index),i);
   if(i===5)await photo('09-madera');
   while(await ev(()=>!!forest)){
    const k=await ev(()=>nextCut(forest));assert(k>=0);
    await tap('[data-log="'+k+'"]');await ready();
   }
   await tap('#continue');
  }
  await photo('10-puente');await tap('#start');await ready();await photo('11-paso');await tap('#start');
  await tap('[data-tile="2"]');await ready();await photo('12-cohete');await complete();
  await photo('13-guardian');await tap('#more');await photo('14-hierro');await tap('#start');
  const deck=await ev(()=>S.deck);
  for(let k=0;k<4;k++){
   await tap('[data-card="'+deck.indexOf(k)+'"]');
   await tap('[data-card="'+deck.lastIndexOf(k)+'"]');
   if(k<3)await p.waitForFunction(()=>!pairs?.locked);
   if(k===1)await photo('15-parejas');
  }
  await tap('.verdict~#continue');await tap('#start');await photo('16-coraza');await complete(true);
  await photo('17-cupula');await tap('#start');await ready();await photo('18-fin');
  await tap('#start');assert(await ev(()=>Q('#hint').textContent.includes('hierro')));await complete(true);
  assert.deepEqual(await ev(()=>[S.done,S.grove,S.tier,S.bridge,S.stars,S.coins,S.stone,S.wood]),[9,6,2,true,true,0,0,0]);
  const final=await save();
  assert.ok(final);
  for(const [sample,expected]of Object.entries({taller:[6,0,16,24,false],clase:[7,1,0,12,false],arboleda:[7,1,0,0,true],guardian:[8,1,3,10,true]})){
   await p.goto(url+'?probar='+sample);
   assert.deepEqual(await ev(()=>[S.done,S.tier,S.stone,S.coins,S.axe]),expected);
   await tap('#sound');await tap('#fontSize');await tap('#start');
   if(sample==='guardian'){await tap('[data-tile="0"]');await ready()}
   if(sample==='arboleda'){await tap('[data-log="1"]');await ready()}
   assert.equal(await save(),final);
  }
  await p.goto(url);assert.equal(await save(),final);
  assert(await ev(()=>S.stars&&S.tier===2&&!chapterPreview));
  assert.deepEqual(err,[]);
  console.log('OK ·',wk?'WebKit':'Chrome','· partida nueva a observatorio, vuelta al río y cuatro ensayos sin guardar.',await ev(()=>S.records));
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});

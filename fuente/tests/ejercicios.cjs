'use strict';
// Emula los doce ejercicios con la letra grande y ambos sentidos del teléfono.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const root=process.env.VALLE_URL||'http://127.0.0.1:'+(Number(process.argv[2])||8000)+'/';
(async()=>{
 const b=process.env.WEBKIT?await webkit.launch():await chromium.launch({channel:'chrome'});
 try{
  const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,locale:'es-ES',reducedMotion:'reduce',serviceWorkers:'block'});
  const errors=[];
  p.on('pageerror',err=>errors.push(err.message));
  p.setDefaultTimeout(7500);
  await p.addInitScript(()=>{
   let seed=38127;
   Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  });
  const ev=s=>p.evaluate(s=>window.__ev(s),s);
  await p.goto(root+'?ensayo=1',{timeout:45000});await p.waitForSelector('#playCurrent');await p.evaluate(()=>document.fonts.ready);
  assert.equal(await ev('GKEYS.length'),12);
  for(const [width,height,size] of [[320,568,3],[360,640,1],[390,844,3],[568,320,3],[844,390,3]]){
   await p.setViewportSize({width,height});
   const problems=await ev(`(()=>{
    S.sound=false;S.size=${size};applySize();
    const bad=[];
    for(const id of GKEYS)for(const d of [1,3,7,11,15,28]){
     S.ex[id].d=d;exercise('un pico',()=>{},null,false,id);nextRound();
     const stage=$('#stage');
     if(!stage.childElementCount||/undefined|NaN/.test(stage.textContent))bad.push([id,d,'pregunta']);
     if($('#ov').scrollWidth>innerWidth+1)bad.push([id,d,'ancho']);
     for(const el of stage.querySelectorAll('button,.q,.vis,.rule,.word,.opts')){
      const r=el.getBoundingClientRect();
      if(!r.width)continue;
      if(r.left< -1||r.right>innerWidth+1||r.top< -1||r.bottom>innerHeight+1||el.scrollWidth>el.clientWidth+3)
       bad.push([id,d,el.className,Math.round(r.bottom-innerHeight)]);
     }
     if(id==='calc'&&d===11&&(!/\\d,50 €/.test(stage.textContent)||!stage.querySelectorAll('.opt').length))bad.push([id,d,'euros']);
    }
    run=null;closeSheet();return bad;
   })()`);
   assert.deepEqual(problems,[],width+'×'+height+' '+JSON.stringify(problems.slice(0,4)));
  }
  // Cuatro compras completas con decimales, respuesta visible y premio real.
  await p.setViewportSize({width:390,height:844});
  await ev("S.ex.calc.d=11;exercise('un pico',()=>giveItem('pico',1),null,false,'calc');nextRound()");
  for(let i=0;i<4;i++){
   await p.waitForFunction(i=>window.__ev('run.i')===i&&document.querySelector('#stage:not([data-answered]) .opt'),i);
   const text=await p.locator('#stage .q').innerText();
   const match=text.match(/(\d+) barras de pan a (\d+,50)/);
   assert(match,text+' · '+await ev('run.d'));
   const [,n,price]=match;
   const result=Number(n)*Number(price.replace(',','.'));
   await p.locator('.opt[data-v="'+result+'"]').tap();
   await p.waitForSelector('#fb.ok');
  }
  await p.waitForSelector('#ok');assert.equal(await ev('S.inv.pico'),1);
  assert.deepEqual(errors,[]);
  console.log('OK · 360 rondas en cinco pantallas y un ejercicio completo con céntimos.');
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
